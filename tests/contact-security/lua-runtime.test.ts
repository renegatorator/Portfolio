import assert from 'node:assert/strict';
import { describe, test } from 'node:test';

import { contactAbuseKeys } from '@/server/contact/contactAbuseScript';

import { createClock } from './support/harness';
import { createMemoryRedis } from './support/memoryRedis';
import { evalEmailScript, evalRequestScript, looseEmailLimits, ORIGIN_MS } from './support/scripts';

describe('in-process Lua runtime', () => {
  test('executes the production request script and keeps writes made before an error', async () => {
    const clock = createClock();
    const redis = createMemoryRedis(clock);
    const first = await evalRequestScript(redis, {
      eventId: 'event-1',
      limits: { limit10: 1, limit24: 10, window10: 10_000 },
      now: ORIGIN_MS,
    });
    assert.equal(first, 'allowed');
    const second = await evalRequestScript(redis, {
      eventId: 'event-2',
      limits: { limit10: 1, limit24: 10, window10: 10_000 },
      now: ORIGIN_MS,
    });
    assert.equal(second, 'rejected');

    const keys = contactAbuseKeys('development');
    await assert.rejects(
      () =>
        redis.eval(
          `redis.call('ZADD', KEYS[1], 1, 'member')\nerror('boom')`,
          [keys.ip10('other')],
          [],
        ),
      /ERR Error running script/,
    );
    assert.deepEqual(redis.dump().zsets[keys.ip10('other')]?.members, [
      { member: 'member', score: 1 },
    ]);

    await assert.rejects(
      () => redis.eval('function', [keys.ip10('other')], []),
      /Error running script/,
    );
    assert.deepEqual(redis.dump().zsets[keys.ip10('other')]?.members, [
      { member: 'member', score: 1 },
    ]);
  });

  test('keeps an earlier Redis write when a later command fails', async () => {
    const redis = createMemoryRedis(createClock());
    await assert.rejects(
      () =>
        redis.eval(
          `redis.call('SET', KEYS[1], 'kept')\nredis.call('ZADD', KEYS[1], 1, 'member')`,
          ['string-key'],
          [],
        ),
      /WRONGTYPE/,
    );
    assert.equal(redis.dump().strings['string-key']?.value, 'kept');
    assert.equal(redis.dump().zsets['string-key'], undefined);
    assert.equal(await redis.eval(`return redis.call('GET', KEYS[1])`, ['string-key'], []), 'kept');
  });

  test('executes the production email script for one inquiry under a volume cap of one', async () => {
    const redis = createMemoryRedis(createClock());
    const result = await evalEmailScript(redis, {
      claimToken: 'claim-1',
      eventId: 'event-1',
      limits: looseEmailLimits({ volume: 1 }),
      now: ORIGIN_MS,
    });
    assert.equal(result.parsed?.kind, 'authorized');
    if (result.parsed?.kind !== 'authorized') {
      return;
    }
    assert.equal(result.parsed.state.confirmation, 'suppressed');
    assert.equal(result.parsed.state.volume, 1);
  });
});
