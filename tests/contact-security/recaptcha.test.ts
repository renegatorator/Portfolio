import assert from 'node:assert/strict';
import { describe, test } from 'node:test';

import { RecaptchaActions } from '@/constants/recaptcha';
import { GENERIC_CONTACT_FAILURE_MESSAGE } from '@/pages/api/contact/send';
import type { RecaptchaFetch } from '@/utils/recaptchaVerify';
import {
  DEFAULT_RECAPTCHA_MIN_SCORE,
  RecaptchaFailureReasons,
  verifyRecaptchaToken,
} from '@/utils/recaptchaVerify';

import {
  assertNoPersonalData,
  contactBody,
  createSecurityContext,
  postContact,
  readBody,
} from './support/harness';
import { SYNTHETIC_CAPTCHA_TOKEN, syntheticEnv } from './support/scripts';

const successPayload = {
  action: RecaptchaActions.CONTACT_FORM_SUBMIT,
  hostname: 'example.test',
  score: 0.9,
  success: true,
};

const createFetch = (input: { body?: unknown; error?: Error; ok?: boolean; text?: string }) => {
  const requests: Array<{ body: string; url: string }> = [];
  const fetchImpl: RecaptchaFetch = async (url, init) => {
    requests.push({ body: init.body, url });
    if (input.error) {
      throw input.error;
    }
    return {
      ok: input.ok ?? true,
      text: async () => input.text ?? JSON.stringify(input.body ?? successPayload),
    };
  };
  return { fetchImpl, requests };
};

const verify = (
  token: string,
  fetch: ReturnType<typeof createFetch>,
  env: NodeJS.ProcessEnv = syntheticEnv(),
) => verifyRecaptchaToken(token, { env, fetchImpl: fetch.fetchImpl });

describe('server-side reCAPTCHA', () => {
  test('accepts a token at the score boundary for an allowed hostname', async () => {
    const fetch = createFetch({ body: { ...successPayload, score: DEFAULT_RECAPTCHA_MIN_SCORE } });
    const result = await verify(SYNTHETIC_CAPTCHA_TOKEN, fetch);
    assert.deepEqual(result, { ok: true });
    assert.equal(fetch.requests.length, 1);
    const params = new URLSearchParams(fetch.requests[0]?.body);
    assert.equal(params.get('response'), SYNTHETIC_CAPTCHA_TOKEN);
    assert.equal(params.get('secret'), 'synthetic-recaptcha-secret');
    assert.equal(fetch.requests[0]?.url, 'https://www.google.com/recaptcha/api/siteverify');
  });

  test('rejects missing, provider, action, hostname, and score failures', async () => {
    const cases: Array<{
      env?: NodeJS.ProcessEnv;
      error?: Error;
      ok?: boolean;
      payload?: unknown;
      reason: string;
      text?: string;
      token?: string;
    }> = [
      { reason: RecaptchaFailureReasons.MALFORMED, token: 'short' },
      {
        payload: { success: false, 'error-codes': ['timeout-or-duplicate'] },
        reason: RecaptchaFailureReasons.REJECTED,
      },
      { payload: { ...successPayload, action: 'other' }, reason: RecaptchaFailureReasons.ACTION },
      {
        payload: { ...successPayload, hostname: 'evil.example' },
        reason: RecaptchaFailureReasons.HOSTNAME,
      },
      { payload: { ...successPayload, score: 0.49 }, reason: RecaptchaFailureReasons.SCORE },
      { payload: { ...successPayload, score: 1 }, reason: 'ok' },
      {
        payload: { ...successPayload, score: 0 },
        env: syntheticEnv({ RECAPTCHA_MIN_SCORE: '0' }),
        reason: 'ok',
      },
      { payload: { ...successPayload, score: 1.1 }, reason: RecaptchaFailureReasons.SCORE },
      { payload: { ...successPayload, score: -0.01 }, reason: RecaptchaFailureReasons.SCORE },
      { payload: { ...successPayload, score: '0.9' }, reason: RecaptchaFailureReasons.SCORE },
      { payload: { ...successPayload, score: null }, reason: RecaptchaFailureReasons.SCORE },
      { ok: false, reason: RecaptchaFailureReasons.PROVIDER },
      { text: '{', reason: RecaptchaFailureReasons.PROVIDER },
      {
        error: Object.assign(new Error('timed out'), { name: 'TimeoutError' }),
        reason: RecaptchaFailureReasons.TIMEOUT,
      },
      {
        error: Object.assign(new Error('aborted'), { name: 'AbortError' }),
        reason: RecaptchaFailureReasons.TIMEOUT,
      },
      { error: new Error('network down'), reason: RecaptchaFailureReasons.PROVIDER },
      {
        env: syntheticEnv({ RECAPTCHA_SECRET_KEY: '' }),
        reason: RecaptchaFailureReasons.NOT_CONFIGURED,
      },
      {
        env: syntheticEnv({ RECAPTCHA_ALLOWED_HOSTNAMES: '' }),
        reason: RecaptchaFailureReasons.ALLOWLIST_EMPTY,
      },
      {
        env: syntheticEnv({ RECAPTCHA_ALLOWED_HOSTNAMES: '*.vercel.app' }),
        reason: RecaptchaFailureReasons.ALLOWLIST_EMPTY,
      },
      {
        env: syntheticEnv({
          RECAPTCHA_ALLOWED_HOSTNAMES: '',
          VERCEL_ENV: 'preview',
          VERCEL_URL: 'portfolio-git-test.vercel.app',
        }),
        payload: { ...successPayload, hostname: 'portfolio-git-test.vercel.app' },
        reason: 'ok',
      },
      {
        env: syntheticEnv({
          RECAPTCHA_ALLOWED_HOSTNAMES: '',
          VERCEL_ENV: 'preview',
          VERCEL_URL: 'portfolio-git-test.vercel.app',
        }),
        payload: { ...successPayload, hostname: 'other.vercel.app' },
        reason: RecaptchaFailureReasons.HOSTNAME,
      },
      {
        env: syntheticEnv({
          RECAPTCHA_ALLOWED_HOSTNAMES: 'renekrajnc.com',
          VERCEL_ENV: 'production',
          VERCEL_URL: 'portfolio.vercel.app',
        }),
        payload: { ...successPayload, hostname: 'portfolio.vercel.app' },
        reason: RecaptchaFailureReasons.HOSTNAME,
      },
      {
        env: syntheticEnv({ RECAPTCHA_ALLOWED_HOSTNAMES: '', VERCEL_ENV: 'development' }),
        reason: RecaptchaFailureReasons.ALLOWLIST_EMPTY,
      },
    ];

    for (const item of cases) {
      const fetch = createFetch({
        body: item.payload,
        error: item.error,
        ok: item.ok,
        text: item.text,
      });
      const result = await verify(item.token ?? SYNTHETIC_CAPTCHA_TOKEN, fetch, item.env);
      if (item.reason === 'ok') {
        assert.deepEqual(result, { ok: true });
      } else {
        assert.deepEqual(result, { ok: false, reason: item.reason });
      }
      const expectsFetch =
        item.reason !== RecaptchaFailureReasons.MALFORMED &&
        item.reason !== RecaptchaFailureReasons.NOT_CONFIGURED &&
        item.reason !== RecaptchaFailureReasons.ALLOWLIST_EMPTY;
      assert.equal(fetch.requests.length, expectsFetch ? 1 : 0);
    }
  });

  test('the send route checks CAPTCHA once and does not deliver when it fails', async () => {
    const reasons = [
      RecaptchaFailureReasons.REJECTED,
      RecaptchaFailureReasons.ACTION,
      RecaptchaFailureReasons.HOSTNAME,
      RecaptchaFailureReasons.SCORE,
      RecaptchaFailureReasons.PROVIDER,
      RecaptchaFailureReasons.TIMEOUT,
      RecaptchaFailureReasons.NOT_CONFIGURED,
    ] as const;
    for (const reason of reasons) {
      const context = createSecurityContext({ captcha: { ok: false, reason } });
      const response = await postContact(
        context,
        contactBody({ action: 'bypass', captchaScore: 1, hostname: 'evil.example' }),
      );
      assert.equal(context.captchaCalls.length, 1);
      assert.equal(context.deliveries.length, 0);
      assert.equal(context.order.includes('authorize'), false);
      const providerFailure =
        reason === RecaptchaFailureReasons.NOT_CONFIGURED ||
        reason === RecaptchaFailureReasons.PROVIDER ||
        reason === RecaptchaFailureReasons.TIMEOUT;
      assert.equal(response.statusCode, providerFailure ? 503 : 403);
      assert.equal(readBody(response).message, GENERIC_CONTACT_FAILURE_MESSAGE);
      assertNoPersonalData(response, [
        'bypass',
        'evil.example',
        'timeout-or-duplicate',
        SYNTHETIC_CAPTCHA_TOKEN,
        'ada@example.test',
      ]);
    }
  });
});
