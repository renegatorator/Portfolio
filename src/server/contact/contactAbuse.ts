import { Redis } from '@upstash/redis';

import type { Locale } from '@/constants/locales';
import {
  type ContactAbuseConfig,
  readContactAbuseConfig,
} from '@/server/contact/contactAbuseConfig';
import { ContactAbuseTiming } from '@/server/contact/contactAbuseLimits';
import {
  contactAbuseKeys,
  type ContactConfirmationState,
  ContactConfirmationStates,
  ContactEmailScriptKinds,
  type ContactInquiryState,
  ContactInquiryStates,
  type ContactReservationState,
  DELIVERY_RECORD_SCRIPT,
  EMAIL_AUTHORIZATION_SCRIPT,
  emailAuthorizationArgs,
  parseEmailScriptResult,
  REQUEST_ATTEMPT_SCRIPT,
  requestAttemptArgs,
} from '@/server/contact/contactAbuseScript';
import {
  type ContactHeaders,
  createAbuseId,
  createContactFingerprints,
  hashContactIp,
  resolveContactSource,
} from '@/server/contact/contactIdentity';
import type { ValidatedContactSubmission } from '@/utils/contactRequest';

export const ContactAbuseFailureReasons = {
  NOT_CONFIGURED: 'abuse-not-configured',
  SOURCE_MISSING: 'abuse-source-missing',
  UNAVAILABLE: 'abuse-unavailable',
  RATE_LIMITED: 'abuse-rate-limited',
  BUSY: 'abuse-busy',
  IDEMPOTENCY_EXPIRED: 'abuse-idempotency-expired',
} as const;

export type ContactAbuseFailureReason =
  (typeof ContactAbuseFailureReasons)[keyof typeof ContactAbuseFailureReasons];

export type ContactSendPermit = {
  submissionHash: string;
  claimToken: string;
  locale: Locale;
  inquiryKey: string;
  confirmationKey: string;
  sendInquiry: boolean;
  sendConfirmation: boolean;
  inquiry: ContactInquiryState;
  confirmation: ContactConfirmationState;
};

export type ContactRequestReservation =
  | { ok: true }
  | { ok: false; reason: ContactAbuseFailureReason };

export type ContactEmailAuthorization =
  | { ok: true; outcome: 'complete' }
  | { ok: true; outcome: 'send'; permit: ContactSendPermit }
  | { ok: false; reason: ContactAbuseFailureReason };

export type AbuseRedis = {
  eval: (script: string, keys: string[], args: string[]) => Promise<unknown>;
};

type AbuseRedisFailure = 'timeout' | 'quota' | 'invalid' | 'network';

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === 'object' && value !== null;

const errorText = (error: unknown): string => {
  if (error instanceof Error) {
    return error.message;
  }

  return '';
};

const classifyRedisFailure = (error: unknown): AbuseRedisFailure => {
  if (isRecord(error) && (error.name === 'TimeoutError' || error.name === 'AbortError')) {
    return 'timeout';
  }

  const message = errorText(error);
  if (/max requests limit|quota exceeded|daily request limit/i.test(message)) {
    return 'quota';
  }

  if (/^ERR\b|WRONGTYPE|NOSCRIPT|unexpected/i.test(message)) {
    return 'invalid';
  }

  return 'network';
};

const withTimeout = async <T>(operation: Promise<T>, timeoutMs: number): Promise<T> => {
  let timer: ReturnType<typeof setTimeout> | undefined;
  const timeout = new Promise<never>((_, reject) => {
    timer = setTimeout(() => {
      const error = new Error('abuse-store-timeout');
      error.name = 'TimeoutError';
      reject(error);
    }, timeoutMs);
  });

  try {
    return await Promise.race([operation, timeout]);
  } finally {
    if (timer) {
      clearTimeout(timer);
    }
  }
};

const createUpstashRedis = (config: ContactAbuseConfig): AbuseRedis => {
  const redis = new Redis({
    url: config.url,
    token: config.token,
    retry: false,
    automaticDeserialization: false,
    readYourWrites: true,
  });

  return {
    eval: (script, keys, args) => redis.eval<string[], unknown>(script, keys, args),
  };
};

const readScriptString = (value: unknown): string | null =>
  typeof value === 'string' && value.length > 0 ? value : null;

const shouldRetry = (failure: AbuseRedisFailure): boolean =>
  failure === 'timeout' || failure === 'network';

const runScript = async (
  redis: AbuseRedis,
  script: string,
  keys: string[],
  args: string[],
): Promise<{ ok: true; value: string } | { ok: false; failure: AbuseRedisFailure }> => {
  const attempt = async () => {
    try {
      const value = readScriptString(
        await withTimeout(redis.eval(script, keys, args), ContactAbuseTiming.REDIS_TIMEOUT_MS),
      );
      return value ? ({ ok: true, value } as const) : ({ ok: false, failure: 'invalid' } as const);
    } catch (error) {
      return { ok: false, failure: classifyRedisFailure(error) } as const;
    }
  };

  const first = await attempt();
  if (first.ok || !shouldRetry(first.failure)) {
    return first;
  }

  return attempt();
};

const permitFromState = (
  state: ContactReservationState,
  fingerprints: NonNullable<ReturnType<typeof createContactFingerprints>>,
  claimToken: string,
): ContactSendPermit | null => {
  const terminal =
    state.inquiry === ContactInquiryStates.SENT &&
    (state.confirmation === ContactConfirmationStates.SENT ||
      state.confirmation === ContactConfirmationStates.SUPPRESSED);

  if (terminal) {
    return null;
  }

  const sendInquiry = state.inquiry !== ContactInquiryStates.SENT;
  const sendConfirmation =
    state.confirmation === ContactConfirmationStates.PENDING ||
    state.confirmation === ContactConfirmationStates.UNCERTAIN ||
    state.confirmation === ContactConfirmationStates.FAILED;

  return {
    submissionHash: fingerprints.contentHash,
    claimToken,
    locale: state.locale,
    inquiryKey: fingerprints.inquiryKey,
    confirmationKey: fingerprints.confirmationKey(state.locale),
    sendInquiry,
    sendConfirmation,
    inquiry: state.inquiry,
    confirmation: state.confirmation,
  };
};

export type ContactAbuseControl = {
  reserveRequest: (headers: ContactHeaders) => Promise<ContactRequestReservation>;
  authorizeEmail: (submission: ValidatedContactSubmission) => Promise<ContactEmailAuthorization>;
  recordDelivery: (input: {
    submissionHash: string;
    claimToken: string;
    inquiry: ContactInquiryState;
    confirmation: ContactConfirmationState;
  }) => Promise<void>;
};

export const createContactAbuseControl = (options?: {
  env?: NodeJS.ProcessEnv;
  redis?: AbuseRedis;
  now?: () => number;
  createId?: () => string;
}): ContactAbuseControl => {
  const env = options?.env ?? process.env;
  const now = options?.now ?? Date.now;
  const createId = options?.createId ?? createAbuseId;
  let created: AbuseRedis | undefined;

  const open = (): { config: ContactAbuseConfig; redis: AbuseRedis } | null => {
    const config = readContactAbuseConfig(env);
    if (!config) {
      return null;
    }

    if (options?.redis) {
      return { config, redis: options.redis };
    }

    created ??= createUpstashRedis(config);
    return { config, redis: created };
  };

  const reserveRequest = async (headers: ContactHeaders): Promise<ContactRequestReservation> => {
    const opened = open();
    if (!opened) {
      return { ok: false, reason: ContactAbuseFailureReasons.NOT_CONFIGURED };
    }

    const source = resolveContactSource(headers, opened.config.environment);
    if (!source) {
      return { ok: false, reason: ContactAbuseFailureReasons.SOURCE_MISSING };
    }

    const keys = contactAbuseKeys(opened.config.environment);
    const ipHash = hashContactIp(opened.config.secret, opened.config.environment, source);
    const eventId = createId();
    const result = await runScript(
      opened.redis,
      REQUEST_ATTEMPT_SCRIPT,
      [keys.ip10(ipHash), keys.ip24(ipHash)],
      requestAttemptArgs(now(), eventId),
    );

    if (!result.ok) {
      return { ok: false, reason: ContactAbuseFailureReasons.UNAVAILABLE };
    }

    if (result.value === 'rejected') {
      return { ok: false, reason: ContactAbuseFailureReasons.RATE_LIMITED };
    }

    if (result.value !== 'allowed') {
      return { ok: false, reason: ContactAbuseFailureReasons.UNAVAILABLE };
    }

    return { ok: true };
  };

  const authorizeEmail = async (
    submission: ValidatedContactSubmission,
  ): Promise<ContactEmailAuthorization> => {
    const opened = open();
    if (!opened) {
      return { ok: false, reason: ContactAbuseFailureReasons.NOT_CONFIGURED };
    }

    const fingerprints = createContactFingerprints(
      opened.config.secret,
      opened.config.environment,
      submission,
    );
    if (!fingerprints) {
      return { ok: false, reason: ContactAbuseFailureReasons.UNAVAILABLE };
    }

    const keys = contactAbuseKeys(opened.config.environment);
    const claimToken = createId();
    const eventId = createId();
    const result = await runScript(
      opened.redis,
      EMAIL_AUTHORIZATION_SCRIPT,
      [
        keys.submission(fingerprints.contentHash),
        keys.recipientDay(fingerprints.recipientHash),
        keys.recipientWeek(fingerprints.recipientHash),
        keys.globalConfirmations,
        keys.globalInquiriesDay,
        keys.globalInquiriesWeek,
        keys.globalVolume,
      ],
      emailAuthorizationArgs(
        now(),
        claimToken,
        eventId,
        submission.locale,
        ContactAbuseTiming.CLAIM_HOLD_MS,
        ContactAbuseTiming.RECORD_TTL_MS,
      ),
    );

    if (!result.ok) {
      return { ok: false, reason: ContactAbuseFailureReasons.UNAVAILABLE };
    }

    const parsed = parseEmailScriptResult(result.value);
    if (!parsed || parsed.kind === ContactEmailScriptKinds.ERROR) {
      return { ok: false, reason: ContactAbuseFailureReasons.UNAVAILABLE };
    }

    if (parsed.kind === ContactEmailScriptKinds.EXPIRED) {
      return { ok: false, reason: ContactAbuseFailureReasons.IDEMPOTENCY_EXPIRED };
    }

    if (parsed.kind === ContactEmailScriptKinds.REJECTED) {
      return { ok: false, reason: ContactAbuseFailureReasons.RATE_LIMITED };
    }

    if (parsed.kind === ContactEmailScriptKinds.BUSY) {
      return { ok: false, reason: ContactAbuseFailureReasons.BUSY };
    }

    if (parsed.kind === ContactEmailScriptKinds.COMPLETE) {
      return { ok: true, outcome: 'complete' };
    }

    const permit = permitFromState(parsed.state, fingerprints, claimToken);
    if (!permit) {
      return { ok: true, outcome: 'complete' };
    }

    return { ok: true, outcome: 'send', permit };
  };

  const recordDelivery: ContactAbuseControl['recordDelivery'] = async (input) => {
    const opened = open();
    if (!opened) {
      return;
    }

    const keys = contactAbuseKeys(opened.config.environment);
    await runScript(
      opened.redis,
      DELIVERY_RECORD_SCRIPT,
      [keys.submission(input.submissionHash)],
      [
        String(now()),
        input.claimToken,
        input.inquiry,
        input.confirmation,
        String(ContactAbuseTiming.RECORD_TTL_MS),
      ],
    );
  };

  return { reserveRequest, authorizeEmail, recordDelivery };
};
