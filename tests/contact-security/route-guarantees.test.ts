import assert from 'node:assert/strict';
import { describe, test } from 'node:test';

import {
  config as contactRouteConfig,
  GENERIC_CONTACT_FAILURE_MESSAGE,
  RATE_LIMIT_MESSAGE,
} from '@/pages/api/contact/send';
import { ContactAbuseLimits } from '@/server/contact/contactAbuseLimits';
import { contactAbuseKeys } from '@/server/contact/contactAbuseScript';
import { RecaptchaFailureReasons } from '@/utils/recaptchaVerify';

import {
  assertNoPersonalData,
  contactBody,
  createSecurityContext,
  invokeContact,
  postContact,
  readBody,
} from './support/harness';
import { syntheticEnv } from './support/scripts';

describe('contact route guarantees', () => {
  test('a valid submission checks CAPTCHA once and sends inquiry before confirmation', async () => {
    const context = createSecurityContext();
    const response = await postContact(context, contactBody());
    assert.equal(response.statusCode, 200);
    assert.equal(readBody(response).success, true);
    assert.deepEqual(readBody(response).keys, ['success']);
    assert.deepEqual(context.order, [
      'transport',
      'reserve',
      'captcha',
      'authorize',
      'deliver',
      'record',
    ]);
    assert.equal(context.captchaCalls.length, 1);
    assert.equal(context.deliveries.length, 1);
    assert.equal(context.deliveries[0]?.options.sendInquiry, true);
    assert.equal(context.deliveries[0]?.options.sendConfirmation, true);
    assert.equal(contactRouteConfig.api.bodyParser.sizeLimit, '64kb');
  });

  test('rejected requests do not call the email provider', async () => {
    const cases: Array<{
      body: Record<string, unknown>;
      captcha?: {
        ok: false;
        reason: (typeof RecaptchaFailureReasons)[keyof typeof RecaptchaFailureReasons];
      };
      headers?: Record<string, string>;
      method?: string;
      status: number;
    }> = [
      { body: contactBody(), method: 'GET', status: 405 },
      { body: contactBody(), headers: { 'content-type': 'text/plain' }, status: 415 },
      { body: { ...contactBody(), name: '' }, status: 400 },
      { body: contactBody({ email: 'not-an-email' }), status: 400 },
      { body: contactBody({ locale: 'fr' }), status: 400 },
      { body: contactBody({ captchaToken: '' }), status: 400 },
      { body: contactBody({ captchaToken: 'bad token' }), status: 400 },
      {
        body: contactBody(),
        captcha: { ok: false, reason: RecaptchaFailureReasons.REJECTED },
        status: 403,
      },
      {
        body: contactBody(),
        captcha: { ok: false, reason: RecaptchaFailureReasons.ACTION },
        status: 403,
      },
      {
        body: contactBody(),
        captcha: { ok: false, reason: RecaptchaFailureReasons.HOSTNAME },
        status: 403,
      },
      {
        body: contactBody(),
        captcha: { ok: false, reason: RecaptchaFailureReasons.SCORE },
        status: 403,
      },
      {
        body: contactBody(),
        captcha: { ok: false, reason: RecaptchaFailureReasons.PROVIDER },
        status: 503,
      },
    ];

    for (const item of cases) {
      const context = createSecurityContext(item.captcha ? { captcha: item.captcha } : {});
      const response = await invokeContact(context, {
        body: item.body,
        headers: item.headers,
        method: item.method,
      });
      assert.equal(response.statusCode, item.status);
      assert.equal(context.deliveries.length, 0);
      assertNoPersonalData(response, [
        'not-an-email',
        'ada@example.test',
        'Hello from the security suite.',
      ]);
    }
  });

  test('an IP limit returns 429 and does not verify CAPTCHA or send mail', async () => {
    const context = createSecurityContext();
    for (let index = 0; index < ContactAbuseLimits.IP_REQUESTS_10_MINUTES; index += 1) {
      assert.equal(
        (await postContact(context, contactBody({ message: `ip-${index}` }))).statusCode,
        200,
      );
    }
    const limited = await postContact(context, contactBody({ message: 'ip-over' }));
    assert.equal(limited.statusCode, 429);
    assert.equal(readBody(limited).message, RATE_LIMIT_MESSAGE);
    assert.equal(readBody(limited).code, 'rate-limited');
    assert.equal(context.captchaCalls.length, ContactAbuseLimits.IP_REQUESTS_10_MINUTES);
    assert.equal(context.deliveries.length, ContactAbuseLimits.IP_REQUESTS_10_MINUTES);
  });

  test('missing email transport and a full inquiry cap send nothing', async () => {
    const missing = createSecurityContext({ env: syntheticEnv({ RESEND_API_KEY: ' ' }) });
    assert.equal((await postContact(missing, contactBody())).statusCode, 503);
    assert.equal(missing.redis.evalCount, 0);

    const capped = createSecurityContext();
    const keys = contactAbuseKeys('development');
    capped.redis.seedZSet(
      keys.globalInquiriesDay,
      Array.from({ length: ContactAbuseLimits.GLOBAL_INQUIRIES_24_HOURS }, (_, index) => ({
        member: `seed-${index}`,
        score: capped.clock.now(),
      })),
      capped.clock.now() + 60_000,
    );
    const response = await postContact(capped, contactBody({ message: 'over-cap' }));
    assert.equal(response.statusCode, 429);
    assert.equal(readBody(response).message, RATE_LIMIT_MESSAGE);
    assert.equal(capped.deliveries.length, 0);
    assert.equal(JSON.stringify(response.body).includes('abuse-'), false);
    assert.notEqual(readBody(response).message, GENERIC_CONTACT_FAILURE_MESSAGE);
  });

  test('client-supplied CAPTCHA fields cannot bypass a failed verification', async () => {
    const context = createSecurityContext({
      captcha: { ok: false, reason: RecaptchaFailureReasons.SCORE },
    });
    const response = await postContact(
      context,
      contactBody({ captchaOk: true, hostname: 'example.test', score: 1 }),
    );
    assert.equal(response.statusCode, 403);
    assert.equal(readBody(response).message, GENERIC_CONTACT_FAILURE_MESSAGE);
    assert.equal(context.deliveries.length, 0);
    assert.equal(context.captchaCalls.length, 1);
  });
});
