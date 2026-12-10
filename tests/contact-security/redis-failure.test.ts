import assert from 'node:assert/strict';
import { describe, test } from 'node:test';

import { GENERIC_CONTACT_FAILURE_MESSAGE } from '@/pages/api/contact/send';
import { ContactAbuseFailureReasons } from '@/server/contact/contactAbuse';
import { readContactAbuseConfig } from '@/server/contact/contactAbuseConfig';
import { contactAbuseKeys } from '@/server/contact/contactAbuseScript';
import { DELIVERY_RECORD_SCRIPT } from '@/server/contact/contactAbuseScript';

import {
  contactBody,
  contactSubmission,
  createClock,
  createSecurityContext,
  memberCount,
  postContact,
  readBody,
} from './support/harness';
import { createMemoryRedis } from './support/memoryRedis';
import { evalEmailScript, looseEmailLimits, ORIGIN_MS, syntheticEnv } from './support/scripts';

const failingRedis = (fail: (script: string) => Error | undefined) => {
  const inner = createMemoryRedis(createClock());
  let calls = 0;
  return {
    calls: () => calls,
    inner,
    redis: {
      ...inner,
      eval: async (script: string, keys: string[], args: string[]) => {
        calls += 1;
        const error = fail(script);
        if (error) {
          throw error;
        }
        return inner.eval(script, keys, args);
      },
      get evalCount() {
        return inner.evalCount;
      },
    },
  };
};

describe('Redis failure and fail-closed behavior', () => {
  test('missing or invalid configuration sends nothing', async () => {
    const environments = [
      syntheticEnv({ UPSTASH_REDIS_REST_URL: '' }),
      syntheticEnv({ UPSTASH_REDIS_REST_URL: 'http://synthetic.example.test' }),
      syntheticEnv({ UPSTASH_REDIS_REST_TOKEN: 'your_token_value_0123456789' }),
      syntheticEnv({ UPSTASH_REDIS_REST_TOKEN: 'short' }),
      syntheticEnv({ CONTACT_ABUSE_HASH_SECRET: 'short-secret' }),
      syntheticEnv({ CONTACT_ABUSE_HASH_SECRET: 'replace-with-a-random-32-byte-secret' }),
      syntheticEnv({ VERCEL_ENV: 'staging' }),
      syntheticEnv({ RESEND_API_KEY: '' }),
    ];
    for (const env of environments) {
      assert.equal(env.RESEND_API_KEY === '' || readContactAbuseConfig(env) === null, true);
      const context = createSecurityContext({ env });
      const response = await postContact(
        context,
        contactBody({ message: env.VERCEL_ENV ?? 'missing' }),
      );
      assert.equal(response.statusCode, 503);
      assert.equal(readBody(response).message, GENERIC_CONTACT_FAILURE_MESSAGE);
      assert.equal(context.deliveries.length, 0);
      assert.equal(context.captchaCalls.length, 0);
    }
  });

  test('connection, timeout, quota, and malformed Redis results send nothing', async () => {
    const quota = failingRedis(() => new Error('ERR max requests limit exceeded'));
    const quotaContext = createSecurityContext({ redis: quota.redis });
    assert.equal((await postContact(quotaContext, contactBody())).statusCode, 503);
    assert.equal(quota.calls(), 1);
    assert.equal(quotaContext.deliveries.length, 0);

    const timeout = failingRedis(() => Object.assign(new Error('slow'), { name: 'TimeoutError' }));
    const timeoutContext = createSecurityContext({ redis: timeout.redis });
    assert.equal((await postContact(timeoutContext, contactBody())).statusCode, 503);
    assert.equal(timeout.calls(), 2);
    assert.equal(timeoutContext.captchaCalls.length, 0);

    const network = failingRedis(() => new Error('connect ECONNREFUSED'));
    const networkContext = createSecurityContext({ redis: network.redis });
    assert.equal(
      (await postContact(networkContext, contactBody({ message: 'network' }))).statusCode,
      503,
    );
    assert.equal(network.calls(), 2);

    const unexpected = failingRedis(() => undefined);
    const wrapped = {
      ...unexpected.redis,
      eval: async () => 1,
    };
    const unexpectedContext = createSecurityContext({ redis: wrapped });
    assert.equal(
      (await postContact(unexpectedContext, contactBody({ message: 'bad-result' }))).statusCode,
      503,
    );
    assert.equal(unexpectedContext.deliveries.length, 0);

    const malformed = createSecurityContext({
      redis: {
        ...createMemoryRedis(createClock()),
        eval: async () => 'authorized|not-a-valid-record',
      },
    });
    const malformedResult = await malformed.abuse.authorizeEmail(contactSubmission());
    assert.deepEqual(malformedResult, {
      ok: false,
      reason: ContactAbuseFailureReasons.UNAVAILABLE,
    });
  });

  test('a wrong key type aborts before quota writes and sends no mail', async () => {
    const wrongType = failingRedis((script) =>
      script.includes('limit10')
        ? new Error('WRONGTYPE Operation against a key holding the wrong kind of value')
        : undefined,
    );
    const wrongContext = createSecurityContext({ redis: wrongType.redis });
    assert.equal(
      (await postContact(wrongContext, contactBody({ message: 'wrong-type' }))).statusCode,
      503,
    );
    assert.equal(wrongContext.deliveries.length, 0);
    assert.equal(wrongType.calls(), 1);

    const clock = createClock();
    const redis = createMemoryRedis(clock);
    redis.seedString(
      contactAbuseKeys('development').recipientDay('recipient-hash'),
      'string',
      null,
    );
    await assert.rejects(
      () =>
        evalEmailScript(redis, {
          claimToken: 'claim',
          clock,
          eventId: 'event',
          limits: looseEmailLimits(),
          now: ORIGIN_MS,
        }),
      /WRONGTYPE/,
    );
    assert.equal(memberCount(redis, contactAbuseKeys('development').globalInquiriesDay), 0);
    assert.equal(
      Object.keys(redis.dump().strings).includes(
        contactAbuseKeys('development').submission('content-hash'),
      ),
      false,
    );
  });

  test('a later command error keeps earlier writes and still sends no mail', async () => {
    const clock = createClock();
    const redis = createMemoryRedis(clock);
    const keys = contactAbuseKeys('development');
    redis.seedZSet(keys.globalInquiriesDay, [{ member: 'already', score: ORIGIN_MS }], null);
    redis.seedString(keys.globalVolume, 'not-a-zset', null);
    const context = createSecurityContext({ clock, redis });
    const response = await postContact(context, contactBody({ message: 'partial-script' }));
    assert.equal(response.statusCode, 503);
    assert.equal(readBody(response).message, GENERIC_CONTACT_FAILURE_MESSAGE);
    assert.equal(context.deliveries.length, 0);
    assert.equal(context.captchaCalls.length, 1);
    assert.equal(redis.evalCount, 2);

    const inquiries = redis.dump().zsets[keys.globalInquiriesDay];
    assert.deepEqual(
      inquiries?.members.map((member) => member.member),
      ['already'],
    );
    assert.equal(typeof inquiries?.expiresAt, 'number');
    assert.equal(redis.dump().strings[keys.globalVolume]?.value, 'not-a-zset');
    assert.equal(
      Object.keys(redis.dump().strings).some((key) => key.includes(':sub:')),
      false,
    );
  });

  test('a delivery-state write failure still does not authorize a second quota reservation', async () => {
    const store = failingRedis((script) =>
      script === DELIVERY_RECORD_SCRIPT ? new Error('ERR write failed') : undefined,
    );
    const context = createSecurityContext({ redis: store.redis });
    assert.equal((await postContact(context, contactBody({ message: 'persist' }))).statusCode, 200);
    assert.equal(memberCount(store.inner, contactAbuseKeys('development').globalVolume), 2);
    context.clock.advance(20_000);
    await postContact(context, contactBody({ message: 'persist' }));
    assert.equal(memberCount(store.inner, contactAbuseKeys('development').globalVolume), 2);
  });
});
