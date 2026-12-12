import assert from 'node:assert/strict';
import { describe, test } from 'node:test';

import { ContactAbuseFailureReasons } from '@/server/contact/contactAbuse';
import { contactAbuseKeys } from '@/server/contact/contactAbuseScript';

import {
  contactSubmission,
  createClock,
  createSecurityContext,
  isSendPermit,
  memberCount,
} from './support/harness';
import { createMemoryRedis } from './support/memoryRedis';
import { evalEmailScript, evalRequestScript, looseEmailLimits, ORIGIN_MS } from './support/scripts';

describe('concurrency and atomic reservation', () => {
  test('separate counter reads can both pass while one email script admits only one', async () => {
    const redis = createMemoryRedis(createClock());
    const key = 'demo:unlocked';
    const observed = [redis.raw('ZCARD', [key]), redis.raw('ZCARD', [key])];
    assert.deepEqual(observed, [0, 0]);
    redis.raw('ZADD', [key, ORIGIN_MS, 'a']);
    redis.raw('ZADD', [key, ORIGIN_MS, 'b']);
    assert.equal(redis.raw('ZCARD', [key]), 2);

    const limits = looseEmailLimits({ inquiriesDay: 1 });
    const [first, second] = await Promise.all([
      evalEmailScript(redis, {
        claimToken: 'c1',
        contentHash: 'left',
        eventId: 'left',
        limits,
        now: ORIGIN_MS,
      }),
      evalEmailScript(redis, {
        claimToken: 'c2',
        contentHash: 'right',
        eventId: 'right',
        limits,
        now: ORIGIN_MS,
      }),
    ]);
    const kinds = [first.parsed?.kind, second.parsed?.kind].sort();
    assert.deepEqual(kinds, ['authorized', 'rejected']);
    assert.equal(memberCount(redis, contactAbuseKeys('development').globalInquiriesDay), 1);
  });

  test('concurrent identical submissions acquire one claim and do not reserve twice', async () => {
    const context = createSecurityContext();
    const submission = contactSubmission();
    const [first, second] = await Promise.all([
      context.abuse.authorizeEmail(submission),
      context.abuse.authorizeEmail(submission),
    ]);
    assert.equal(isSendPermit(first), true);
    assert.deepEqual(second, { ok: false, reason: ContactAbuseFailureReasons.BUSY });
    assert.equal(memberCount(context.redis, contactAbuseKeys('development').globalInquiriesDay), 1);
  });

  test('concurrent different submissions and shared limits keep a single counter', async () => {
    const context = createSecurityContext();
    const results = await Promise.all([
      context.abuse.authorizeEmail(contactSubmission({ message: 'alpha' })),
      context.abuse.authorizeEmail(contactSubmission({ message: 'beta' })),
    ]);
    assert.equal(results.every(isSendPermit), true);

    const limited = createSecurityContext();
    const redis = limited.redis;
    const limits = looseEmailLimits({ recipientDay: 1, volume: 4 });
    const [left, right] = await Promise.all([
      evalEmailScript(redis, {
        claimToken: 'c1',
        contentHash: 'alpha',
        eventId: 'alpha',
        limits,
        now: ORIGIN_MS,
        recipientHash: 'same-recipient',
      }),
      evalEmailScript(redis, {
        claimToken: 'c2',
        contentHash: 'beta',
        eventId: 'beta',
        limits,
        now: ORIGIN_MS,
        recipientHash: 'same-recipient',
      }),
    ]);
    const confirmations = [left, right].map((result) =>
      result.parsed?.kind === 'authorized' ? result.parsed.state.confirmation : result.parsed?.kind,
    );
    assert.deepEqual(confirmations.sort(), ['pending', 'suppressed']);
    assert.equal(
      memberCount(redis, contactAbuseKeys('development').recipientDay('same-recipient')),
      1,
    );

    const volume = createMemoryRedis(createClock());
    const [volumeA, volumeB] = await Promise.all([
      evalEmailScript(volume, {
        claimToken: 'v1',
        contentHash: 'v-a',
        eventId: 'v-a',
        limits: looseEmailLimits({ volume: 2 }),
        now: ORIGIN_MS,
      }),
      evalEmailScript(volume, {
        claimToken: 'v2',
        contentHash: 'v-b',
        eventId: 'v-b',
        limits: looseEmailLimits({ volume: 2 }),
        now: ORIGIN_MS,
      }),
    ]);
    assert.deepEqual([volumeA.parsed?.kind, volumeB.parsed?.kind].sort(), [
      'authorized',
      'rejected',
    ]);
    assert.equal(memberCount(volume, contactAbuseKeys('development').globalVolume), 2);
  });

  test('concurrent IP requests stop at the approved limit', async () => {
    const context = createSecurityContext();
    const headers = { 'x-real-ip': '203.0.113.40' };
    const results = await Promise.all(
      Array.from({ length: 9 }, () => context.abuse.reserveRequest(headers)),
    );
    assert.equal(results.filter((result) => result.ok).length, 8);
    assert.equal(results.filter((result) => !result.ok).length, 1);
    const keys = contactAbuseKeys('development');
    const ipKey = Object.keys(context.redis.dump().zsets).find((key) => key.includes(':ip10:'));
    assert.equal(ipKey ? memberCount(context.redis, ipKey) : 0, 8);
    assert.equal(keys.ip10('unused') === ipKey, false);
  });

  test('an uncertain IP reservation retries the same event without a second slot', async () => {
    const inner = createMemoryRedis(createClock());
    let attempts = 0;
    const redis = {
      ...inner,
      eval: async (script: string, keys: string[], args: string[]) => {
        attempts += 1;
        const value = await inner.eval(script, keys, args);
        if (attempts === 1) {
          const error = new Error('synthetic timeout after the write');
          error.name = 'TimeoutError';
          throw error;
        }
        return value;
      },
      get evalCount() {
        return inner.evalCount;
      },
    };
    const context = createSecurityContext({ redis });
    assert.deepEqual(await context.abuse.reserveRequest({ 'x-real-ip': '203.0.113.41' }), {
      ok: true,
    });
    assert.equal(attempts, 2);
    const ipKey = Object.keys(context.redis.dump().zsets).find((key) => key.includes(':ip10:'));
    assert.equal(ipKey ? memberCount(context.redis, ipKey) : 0, 1);
  });

  test('direct request scripts at a limit of one admit only the first concurrent call', async () => {
    const redis = createMemoryRedis(createClock());
    const limits = { limit10: 1, limit24: 1 };
    const [first, second] = await Promise.all([
      evalRequestScript(redis, { eventId: 'a', ipHash: 'shared', limits, now: ORIGIN_MS }),
      evalRequestScript(redis, { eventId: 'b', ipHash: 'shared', limits, now: ORIGIN_MS }),
    ]);
    assert.deepEqual([first, second].sort(), ['allowed', 'rejected']);
  });
});
