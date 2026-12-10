import type { Locale } from '@/constants/locales';
import type { ContactAbuseEnvironment } from '@/server/contact/contactAbuseConfig';
import { ContactAbuseTiming } from '@/server/contact/contactAbuseLimits';
import {
  approvedEmailAuthorizationLimits,
  buildEmailAuthorizationArgs,
  contactAbuseKeys,
  DELIVERY_RECORD_SCRIPT,
  EMAIL_AUTHORIZATION_SCRIPT,
  type EmailAuthorizationLimits,
  parseEmailScriptResult,
  REQUEST_ATTEMPT_SCRIPT,
  requestAttemptArgs,
} from '@/server/contact/contactAbuseScript';

import type { Clock } from './harness';
import type { MemoryRedis } from './memoryRedis';

const HASH_SECRET_LENGTH = 32;

export const ORIGIN_MS = 1_700_000_000_000;

export const SYNTHETIC_CAPTCHA_TOKEN = 'synthetic-captcha-token-0001';

type EnvValues = Record<string, string | undefined>;

export const SYNTHETIC_ENV: EnvValues = {
  CONTACT_ABUSE_HASH_SECRET: 'synthetic-hash-secret-0123456789abcdef',
  EMAIL_ASSET_BASE_URL: 'https://assets.example.test',
  NEXT_PUBLIC_SITE_URL: 'https://example.test',
  RECAPTCHA_ALLOWED_HOSTNAMES: 'example.test',
  RECAPTCHA_MIN_SCORE: '0.5',
  RECAPTCHA_SECRET_KEY: 'synthetic-recaptcha-secret',
  RESEND_API_KEY: 'synthetic-resend-key',
  RESEND_FROM_EMAIL: 'Portfolio <noreply@example.test>',
  RESEND_FROM_NAME: 'Portfolio',
  UPSTASH_REDIS_REST_TOKEN: 'synthetic-token-value-0123456789',
  UPSTASH_REDIS_REST_URL: 'https://synthetic.example.test',
  VERCEL_ENV: 'development',
};

if ((SYNTHETIC_ENV.CONTACT_ABUSE_HASH_SECRET ?? '').length < HASH_SECRET_LENGTH) {
  throw new Error('synthetic hashing secret is shorter than the production minimum');
}

export const syntheticEnv = (overrides: EnvValues = {}): NodeJS.ProcessEnv => ({
  NODE_ENV: 'test',
  ...SYNTHETIC_ENV,
  ...overrides,
});

export const looseEmailLimits = (
  overrides: Partial<EmailAuthorizationLimits> = {},
): EmailAuthorizationLimits => ({
  globalConfirmations: 1_000_000,
  globalConfirmationsWindow: approvedEmailAuthorizationLimits().globalConfirmationsWindow,
  inquiriesDay: 1_000_000,
  inquiriesDayWindow: approvedEmailAuthorizationLimits().inquiriesDayWindow,
  inquiriesWeek: 1_000_000,
  inquiriesWeekWindow: approvedEmailAuthorizationLimits().inquiriesWeekWindow,
  recipientDay: 1_000_000,
  recipientDayWindow: approvedEmailAuthorizationLimits().recipientDayWindow,
  recipientWeek: 1_000_000,
  recipientWeekWindow: approvedEmailAuthorizationLimits().recipientWeekWindow,
  volume: 1_000_000,
  volumeWindow: approvedEmailAuthorizationLimits().volumeWindow,
  ...overrides,
});

export const withIpLimits = (
  now: number,
  eventId: string,
  limits: {
    limit10?: number;
    limit24?: number;
    window10?: number;
    window24?: number;
  } = {},
): string[] => {
  const args = requestAttemptArgs(now, eventId);
  if (limits.limit10 !== undefined) {
    args[2] = String(Math.trunc(limits.limit10));
  }
  if (limits.window10 !== undefined) {
    args[3] = String(Math.trunc(limits.window10));
  }
  if (limits.limit24 !== undefined) {
    args[4] = String(Math.trunc(limits.limit24));
  }
  if (limits.window24 !== undefined) {
    args[5] = String(Math.trunc(limits.window24));
  }
  return args;
};

export const evalRequestScript = async (
  redis: MemoryRedis,
  input: {
    now: number;
    eventId: string;
    ipHash?: string;
    environment?: ContactAbuseEnvironment;
    clock?: Clock;
    limits?: {
      limit10?: number;
      limit24?: number;
      window10?: number;
      window24?: number;
    };
  },
): Promise<string> => {
  input.clock?.set(input.now);
  const keys = contactAbuseKeys(input.environment ?? 'development');
  const ipHash = input.ipHash ?? 'ip-hash';
  const value = await redis.eval(
    REQUEST_ATTEMPT_SCRIPT,
    [keys.ip10(ipHash), keys.ip24(ipHash)],
    withIpLimits(input.now, input.eventId, input.limits),
  );
  if (typeof value !== 'string') {
    throw new Error('request script did not return a string');
  }
  return value;
};

export const evalEmailScript = async (
  redis: MemoryRedis,
  input: {
    now: number;
    claimToken: string;
    eventId: string;
    locale?: Locale;
    limits?: EmailAuthorizationLimits;
    recipientHash?: string;
    contentHash?: string;
    environment?: ContactAbuseEnvironment;
    claimHoldMs?: number;
    recordTtlMs?: number;
    clock?: Clock;
  },
) => {
  input.clock?.set(input.now);
  const environment = input.environment ?? 'development';
  const keys = contactAbuseKeys(environment);
  const recipientHash = input.recipientHash ?? 'recipient-hash';
  const contentHash = input.contentHash ?? 'content-hash';
  const value = await redis.eval(
    EMAIL_AUTHORIZATION_SCRIPT,
    [
      keys.submission(contentHash),
      keys.recipientDay(recipientHash),
      keys.recipientWeek(recipientHash),
      keys.globalConfirmations,
      keys.globalInquiriesDay,
      keys.globalInquiriesWeek,
      keys.globalVolume,
    ],
    buildEmailAuthorizationArgs(
      input.now,
      input.claimToken,
      input.eventId,
      input.locale ?? 'en',
      input.claimHoldMs ?? ContactAbuseTiming.CLAIM_HOLD_MS,
      input.recordTtlMs ?? ContactAbuseTiming.RECORD_TTL_MS,
      input.limits ?? approvedEmailAuthorizationLimits(),
    ),
  );
  if (typeof value !== 'string') {
    throw new Error('email script did not return a string');
  }

  return {
    contentHash,
    keys,
    parsed: parseEmailScriptResult(value),
    raw: value,
    recipientHash,
  };
};

export const evalDeliveryScript = async (
  redis: MemoryRedis,
  input: {
    now: number;
    claimToken: string;
    inquiry: string;
    confirmation: string;
    contentHash: string;
    environment?: ContactAbuseEnvironment;
    recordTtlMs?: number;
    clock?: Clock;
  },
): Promise<string> => {
  input.clock?.set(input.now);
  const keys = contactAbuseKeys(input.environment ?? 'development');
  const value = await redis.eval(
    DELIVERY_RECORD_SCRIPT,
    [keys.submission(input.contentHash)],
    [
      String(Math.trunc(input.now)),
      input.claimToken,
      input.inquiry,
      input.confirmation,
      String(Math.trunc(input.recordTtlMs ?? ContactAbuseTiming.RECORD_TTL_MS)),
    ],
  );
  if (typeof value !== 'string') {
    throw new Error('delivery script did not return a string');
  }
  return value;
};
