import { createContactHandler } from '@/pages/api/contact/send';
import type { ContactAbuseControl, ContactSendPermit } from '@/server/contact/contactAbuse';
import { createContactAbuseControl } from '@/server/contact/contactAbuse';
import {
  ContactConfirmationStates,
  ContactInquiryStates,
} from '@/server/contact/contactAbuseScript';
import type { ContactHeaders } from '@/server/contact/contactIdentity';
import type { ContactDeliveryReport, ContactEmailClient } from '@/utils/contactDelivery';
import {
  ContactDeliveryStatuses,
  deliverContactEmails,
  hasContactEmailTransport,
} from '@/utils/contactDelivery';
import type { ValidatedContactSubmission } from '@/utils/contactRequest';
import type { RecaptchaVerificationResult } from '@/utils/recaptchaVerify';

import { createMemoryRedis, type MemoryRedis } from './memoryRedis';
import { ORIGIN_MS, SYNTHETIC_CAPTCHA_TOKEN, syntheticEnv } from './scripts';

export type Clock = {
  now: () => number;
  set: (value: number) => void;
  advance: (ms: number) => void;
};

export type CapturedResponse = {
  statusCode: number;
  body: unknown;
  headers: Record<string, string>;
};

export type DeliveryCall = {
  submission: ValidatedContactSubmission;
  options: {
    confirmationKey: string;
    inquiryKey: string;
    sendConfirmation: boolean;
    sendInquiry: boolean;
  };
};

export const createClock = (start = ORIGIN_MS): Clock => {
  let current = start;
  return {
    advance: (ms) => {
      current += ms;
    },
    now: () => current,
    set: (value) => {
      current = value;
    },
  };
};

export const createIds = (prefix = 'id') => {
  let count = 0;
  return () => `${prefix}-${String(++count).padStart(4, '0')}`;
};

export const contactSubmission = (
  overrides: Partial<ValidatedContactSubmission> = {},
): ValidatedContactSubmission => ({
  email: 'ada@example.test',
  locale: 'en',
  message: 'Hello from the security suite.',
  name: 'Ada Lovelace',
  ...overrides,
});

export const contactBody = (overrides: Record<string, unknown> = {}): Record<string, unknown> => ({
  captchaToken: SYNTHETIC_CAPTCHA_TOKEN,
  email: 'ada@example.test',
  locale: 'en',
  message: 'Hello from the security suite.',
  name: 'Ada Lovelace',
  ...overrides,
});

export const createResponse = () => {
  const headers: Record<string, string> = {};
  let statusCode = 0;
  let body: unknown;
  return {
    read: (): CapturedResponse => ({ body, headers, statusCode }),
    res: {
      setHeader: (name: string, value: string) => {
        headers[name] = value;
      },
      status: (code: number) => ({
        json: (payload: unknown) => {
          statusCode = code;
          body = payload;
        },
      }),
    },
  };
};

export type SecurityContext = {
  abuse: ContactAbuseControl;
  captchaCalls: string[];
  clock: Clock;
  deliveries: DeliveryCall[];
  env: NodeJS.ProcessEnv;
  handler: ReturnType<typeof createContactHandler>;
  logs: Array<{ reason: string; ref?: string }>;
  order: string[];
  redis: MemoryRedis;
};

const skippedDelivery = (
  options: DeliveryCall['options'],
  inquiry: ContactDeliveryReport['inquiry'],
): ContactDeliveryReport => ({
  confirmation: options.sendConfirmation
    ? ContactDeliveryStatuses.SENT
    : ContactDeliveryStatuses.SKIPPED,
  inquiry: options.sendInquiry ? inquiry : ContactDeliveryStatuses.SKIPPED,
});

export const createSecurityContext = (
  options: {
    captcha?: RecaptchaVerificationResult;
    clock?: Clock;
    env?: NodeJS.ProcessEnv;
    hasEmailTransport?: () => boolean;
    redis?: MemoryRedis;
    useRealDelivery?: boolean;
    emailClient?: ContactEmailClient;
    emailTimeoutMs?: number;
    deliveryResult?: (call: DeliveryCall) => ContactDeliveryReport;
    verifyCaptcha?: (token: string) => Promise<RecaptchaVerificationResult>;
  } = {},
): SecurityContext => {
  const clock = options.clock ?? createClock();
  const redis = options.redis ?? createMemoryRedis(clock);
  const env = options.env ?? syntheticEnv();
  const deliveries: DeliveryCall[] = [];
  const captchaCalls: string[] = [];
  const logs: SecurityContext['logs'] = [];
  const order: string[] = [];
  const inner = createContactAbuseControl({
    createId: createIds(),
    env,
    now: clock.now,
    redis,
  });
  const abuse: ContactAbuseControl = {
    authorizeEmail: async (submission) => {
      order.push('authorize');
      return inner.authorizeEmail(submission);
    },
    recordDelivery: async (input) => {
      order.push('record');
      await inner.recordDelivery(input);
    },
    reserveRequest: async (headers) => {
      order.push('reserve');
      return inner.reserveRequest(headers);
    },
  };

  const handler = createContactHandler({
    abuse,
    deliverContact: async (submission, deliveryOptions) => {
      order.push('deliver');
      const call = { options: deliveryOptions, submission };
      deliveries.push(call);
      if (options.useRealDelivery) {
        return deliverContactEmails(submission, {
          ...deliveryOptions,
          client: options.emailClient,
          env,
          timeoutMs: options.emailTimeoutMs,
        });
      }

      if (options.deliveryResult) {
        return options.deliveryResult(call);
      }

      return skippedDelivery(deliveryOptions, ContactDeliveryStatuses.SENT);
    },
    hasEmailTransport: () => {
      order.push('transport');
      return options.hasEmailTransport
        ? options.hasEmailTransport()
        : hasContactEmailTransport(env);
    },
    logFailure: (reason, ref) => {
      logs.push({ reason, ref });
    },
    verifyCaptcha: async (token) => {
      order.push('captcha');
      captchaCalls.push(token);
      if (options.verifyCaptcha) {
        return options.verifyCaptcha(token);
      }
      return options.captcha ?? { ok: true };
    },
  });

  return { abuse, captchaCalls, clock, deliveries, env, handler, logs, order, redis };
};

export const invokeContact = async (
  context: SecurityContext,
  request: {
    body?: unknown;
    headers?: ContactHeaders;
    method?: string;
  },
): Promise<CapturedResponse> => {
  const response = createResponse();
  await context.handler(
    {
      body: request.body,
      headers: {
        'content-type': 'application/json',
        'x-real-ip': '203.0.113.10',
        ...request.headers,
      },
      method: request.method ?? 'POST',
    },
    response.res,
  );
  return response.read();
};

export const postContact = async (
  context: SecurityContext,
  body: Record<string, unknown>,
  headers: ContactHeaders = {},
  method = 'POST',
): Promise<CapturedResponse> => {
  const response = createResponse();
  await context.handler(
    {
      body,
      headers: {
        'content-type': 'application/json',
        'x-real-ip': '203.0.113.10',
        ...headers,
      },
      method,
    },
    response.res,
  );
  return response.read();
};

export const responseText = (response: CapturedResponse): string => JSON.stringify(response.body);

export const assertNoPersonalData = (response: CapturedResponse, values: string[]) => {
  const text = responseText(response);
  for (const value of values) {
    if (value && text.includes(value)) {
      throw new Error('client response included submitted or provider data');
    }
  }
};

export const readBody = (
  response: CapturedResponse,
): { success: boolean; message?: string; code?: string; keys: string[] } => {
  if (typeof response.body !== 'object' || response.body === null || Array.isArray(response.body)) {
    throw new Error('response body was not an object');
  }

  const entries = Object.entries(response.body);
  const success = entries.find(([key]) => key === 'success')?.[1];
  const message = entries.find(([key]) => key === 'message')?.[1];
  const code = entries.find(([key]) => key === 'code')?.[1];
  if (typeof success !== 'boolean') {
    throw new Error('response body did not match the client contract');
  }

  if (message !== undefined && typeof message !== 'string') {
    throw new Error('response message was not a string');
  }

  if (code !== undefined && typeof code !== 'string') {
    throw new Error('response code was not a string');
  }

  return {
    code,
    keys: entries.map(([key]) => key),
    message,
    success,
  };
};

export const isSendPermit = (
  value: Awaited<ReturnType<ContactAbuseControl['authorizeEmail']>>,
): value is { ok: true; outcome: 'send'; permit: ContactSendPermit } =>
  value.ok && value.outcome === 'send';

export const storedSubmission = (redis: MemoryRedis, key: string): string | undefined =>
  redis.dump().strings[key]?.value;

export const memberCount = (redis: MemoryRedis, key: string): number =>
  redis.dump().zsets[key]?.members.length ?? 0;

export { ContactConfirmationStates, ContactInquiryStates };
