import assert from 'node:assert/strict';
import { describe, test } from 'node:test';

import { ContactAbuseFailureReasons } from '@/server/contact/contactAbuse';
import { ContactAbuseLimits, ContactAbuseWindows } from '@/server/contact/contactAbuseLimits';
import {
  approvedEmailAuthorizationLimits,
  contactAbuseKeys,
  emailAuthorizationArgs,
  requestAttemptArgs,
} from '@/server/contact/contactAbuseScript';
import { hashContactIp, normalizeContactIp } from '@/server/contact/contactIdentity';

import {
  contactSubmission,
  createClock,
  createSecurityContext,
  isSendPermit,
  memberCount,
} from './support/harness';
import { createMemoryRedis } from './support/memoryRedis';
import {
  evalEmailScript,
  evalRequestScript,
  looseEmailLimits,
  ORIGIN_MS,
  SYNTHETIC_ENV,
} from './support/scripts';

const productionLimits = approvedEmailAuthorizationLimits();

describe('distributed rate limits', () => {
  test('production arguments carry the eight approved limits', () => {
    assert.deepEqual(ContactAbuseLimits, {
      GLOBAL_CONFIRMATIONS_24_HOURS: 15,
      GLOBAL_EMAILS_24_HOURS: 30,
      GLOBAL_INQUIRIES_24_HOURS: 10,
      GLOBAL_INQUIRIES_7_DAYS: 25,
      IP_REQUESTS_10_MINUTES: 8,
      IP_REQUESTS_24_HOURS: 20,
      RECIPIENT_CONFIRMATIONS_24_HOURS: 3,
      RECIPIENT_CONFIRMATIONS_7_DAYS: 5,
    });
    const request = requestAttemptArgs(ORIGIN_MS, 'event-1');
    assert.deepEqual(request.slice(2), [
      '8',
      String(ContactAbuseWindows.TEN_MINUTES_MS),
      '20',
      String(ContactAbuseWindows.DAY_MS),
    ]);
    const email = emailAuthorizationArgs(
      ORIGIN_MS,
      'claim',
      'event',
      'en',
      20_000,
      ContactAbuseWindows.DAY_MS,
    );
    assert.equal(email[6], '3');
    assert.equal(email[8], '5');
    assert.equal(email[10], '15');
    assert.equal(email[12], '10');
    assert.equal(email[14], '25');
    assert.equal(email[16], '30');
  });

  test('canonicalizes IPv4, IPv6, and IPv4-mapped addresses', () => {
    assert.equal(normalizeContactIp('203.0.113.010'), '203.0.113.10');
    assert.equal(normalizeContactIp('::ffff:203.0.113.10'), '203.0.113.10');
    assert.equal(normalizeContactIp('0:0:0:0:0:ffff:203.0.113.10'), '203.0.113.10');
    assert.equal(normalizeContactIp('2001:db8::1'), '2001:0db8:0000:0000:0000:0000:0000:0001');
    assert.equal(
      normalizeContactIp('2001:0DB8:0:0:0:0:0:1'),
      '2001:0db8:0000:0000:0000:0000:0000:0001',
    );
    assert.equal(normalizeContactIp('999.1.1.1'), null);
    assert.equal(normalizeContactIp(':::1'), null);
  });

  test('enforces each IP window independently, including the exact boundary', async () => {
    const clock = createClock();
    const redis = createMemoryRedis(clock);
    const below = await evalRequestScript(redis, {
      clock,
      eventId: 'below',
      limits: { limit10: 2, limit24: 100, window10: 10_000 },
      now: ORIGIN_MS,
    });
    const atLimit = await evalRequestScript(redis, {
      clock,
      eventId: 'at-limit',
      limits: { limit10: 2, limit24: 100, window10: 10_000 },
      now: ORIGIN_MS,
    });
    const over = await evalRequestScript(redis, {
      clock,
      eventId: 'over',
      limits: { limit10: 2, limit24: 100, window10: 10_000 },
      now: ORIGIN_MS + 9_999,
    });
    const rolled = await evalRequestScript(redis, {
      clock,
      eventId: 'rolled',
      limits: { limit10: 2, limit24: 100, window10: 10_000 },
      now: ORIGIN_MS + 10_000,
    });
    assert.deepEqual([below, atLimit, over, rolled], ['allowed', 'allowed', 'rejected', 'allowed']);

    const day = createMemoryRedis(createClock());
    for (let index = 0; index < 2; index += 1) {
      assert.equal(
        await evalRequestScript(day, {
          eventId: `day-${index}`,
          limits: { limit10: 100, limit24: 2, window24: 50_000 },
          now: ORIGIN_MS,
        }),
        'allowed',
      );
    }
    assert.equal(
      await evalRequestScript(day, {
        eventId: 'day-over',
        limits: { limit10: 100, limit24: 2, window24: 50_000 },
        now: ORIGIN_MS + 49_999,
      }),
      'rejected',
    );
    assert.equal(
      await evalRequestScript(day, {
        eventId: 'day-rolled',
        limits: { limit10: 100, limit24: 2, window24: 50_000 },
        now: ORIGIN_MS + 50_000,
      }),
      'allowed',
    );
  });

  test('a repeated request id does not consume a second IP slot', async () => {
    const redis = createMemoryRedis(createClock());
    const limits = { limit10: 1, limit24: 1, window10: 10_000, window24: 20_000 };
    assert.equal(
      await evalRequestScript(redis, { eventId: 'same', limits, now: ORIGIN_MS }),
      'allowed',
    );
    assert.equal(
      await evalRequestScript(redis, { eventId: 'same', limits, now: ORIGIN_MS + 1 }),
      'allowed',
    );
    const keys = contactAbuseKeys('development');
    assert.equal(memberCount(redis, keys.ip10('ip-hash')), 1);
    assert.equal(memberCount(redis, keys.ip24('ip-hash')), 1);
    assert.equal(
      await evalRequestScript(redis, { eventId: 'other', limits, now: ORIGIN_MS + 1 }),
      'rejected',
    );
  });

  test('production IP limits allow eight requests per ten minutes and twenty per day', async () => {
    const context = createSecurityContext();
    const headers = { 'x-real-ip': '203.0.113.10' };
    for (let index = 0; index < 8; index += 1) {
      assert.deepEqual(await context.abuse.reserveRequest(headers), { ok: true });
    }
    assert.deepEqual(await context.abuse.reserveRequest(headers), {
      ok: false,
      reason: ContactAbuseFailureReasons.RATE_LIMITED,
    });
    context.clock.advance(ContactAbuseWindows.TEN_MINUTES_MS - 1);
    assert.equal((await context.abuse.reserveRequest(headers)).ok, false);
    context.clock.advance(1);
    assert.equal((await context.abuse.reserveRequest(headers)).ok, true);

    const daily = createSecurityContext();
    const source = { 'x-real-ip': '203.0.113.20' };
    for (let batch = 0; batch < 2; batch += 1) {
      for (let index = 0; index < 8; index += 1) {
        assert.equal((await daily.abuse.reserveRequest(source)).ok, true);
      }
      daily.clock.advance(ContactAbuseWindows.TEN_MINUTES_MS);
    }
    for (let index = 0; index < 4; index += 1) {
      assert.equal((await daily.abuse.reserveRequest(source)).ok, true);
    }
    assert.equal((await daily.abuse.reserveRequest(source)).ok, false);
    daily.clock.set(ORIGIN_MS + ContactAbuseWindows.DAY_MS);
    assert.equal((await daily.abuse.reserveRequest(source)).ok, true);
    assert.equal((await daily.abuse.reserveRequest({ 'x-real-ip': '2001:db8::2' })).ok, true);
  });

  test('enforces recipient, global confirmation, inquiry, and volume limits independently', async () => {
    const cases = [
      {
        expect: 'suppressed',
        field: 'recipientDay' as const,
        sameRecipient: true,
        window: 'recipientDayWindow' as const,
      },
      {
        expect: 'suppressed',
        field: 'recipientWeek' as const,
        sameRecipient: true,
        window: 'recipientWeekWindow' as const,
      },
      {
        expect: 'suppressed',
        field: 'globalConfirmations' as const,
        sameRecipient: false,
        window: 'globalConfirmationsWindow' as const,
      },
      {
        expect: 'rejected',
        field: 'inquiriesDay' as const,
        sameRecipient: false,
        window: 'inquiriesDayWindow' as const,
      },
      {
        expect: 'rejected',
        field: 'inquiriesWeek' as const,
        sameRecipient: false,
        window: 'inquiriesWeekWindow' as const,
      },
    ];

    for (const item of cases) {
      const clock = createClock();
      const redis = createMemoryRedis(clock);
      const limits = looseEmailLimits({ [item.field]: 2, [item.window]: 5_000 });
      const results = [];
      for (let index = 0; index < 3; index += 1) {
        results.push(
          await evalEmailScript(redis, {
            claimToken: `claim-${item.field}-${index}`,
            clock,
            contentHash: `content-${item.field}-${index}`,
            eventId: `event-${item.field}-${index}`,
            limits,
            now: ORIGIN_MS + index,
            recipientHash: item.sameRecipient ? 'recipient-a' : `recipient-${index}`,
          }),
        );
      }
      assert.equal(results[0]?.parsed?.kind, 'authorized', item.field);
      assert.equal(results[1]?.parsed?.kind, 'authorized', item.field);
      const third = results[2]?.parsed;
      if (item.expect === 'rejected') {
        assert.equal(third?.kind, 'rejected', item.field);
      } else {
        assert.equal(third?.kind, 'authorized', item.field);
        assert.equal(
          third?.kind === 'authorized' && third.state.confirmation,
          'suppressed',
          item.field,
        );
      }
      const expired = await evalEmailScript(redis, {
        claimToken: `claim-${item.field}-next`,
        clock,
        contentHash: `content-${item.field}-next`,
        eventId: `event-${item.field}-next`,
        limits,
        now: ORIGIN_MS + 5_000,
        recipientHash: item.sameRecipient ? 'recipient-a' : 'recipient-next',
      });
      assert.equal(expired.parsed?.kind, 'authorized', item.field);
    }
  });

  test('volume reservations consume one or two emails and roll off the window', async () => {
    const clock = createClock();
    const redis = createMemoryRedis(clock);
    const limits = looseEmailLimits({ volume: 3, volumeWindow: 8_000 });
    const first = await evalEmailScript(redis, {
      claimToken: 'c1',
      clock,
      contentHash: 'content-1',
      eventId: 'e1',
      limits,
      now: ORIGIN_MS,
    });
    const second = await evalEmailScript(redis, {
      claimToken: 'c2',
      clock,
      contentHash: 'content-2',
      eventId: 'e2',
      limits,
      now: ORIGIN_MS + 1,
    });
    const third = await evalEmailScript(redis, {
      claimToken: 'c3',
      clock,
      contentHash: 'content-3',
      eventId: 'e3',
      limits,
      now: ORIGIN_MS + 2,
    });
    assert.equal(first.parsed?.kind, 'authorized');
    assert.equal(second.parsed?.kind, 'authorized');
    assert.equal(third.parsed?.kind, 'rejected');
    if (first.parsed?.kind === 'authorized' && second.parsed?.kind === 'authorized') {
      assert.equal(first.parsed.state.volume, 2);
      assert.equal(second.parsed.state.volume, 1);
      assert.equal(second.parsed.state.confirmation, 'suppressed');
    }
    const rolled = await evalEmailScript(redis, {
      claimToken: 'c4',
      clock,
      contentHash: 'content-4',
      eventId: 'e4',
      limits,
      now: ORIGIN_MS + 8_001,
    });
    assert.equal(rolled.parsed?.kind, 'authorized');
    if (rolled.parsed?.kind === 'authorized') {
      assert.equal(rolled.parsed.state.volume, 2);
    }
    assert.equal(memberCount(redis, contactAbuseKeys('development').globalVolume), 2);
  });

  test('production email caps are reachable without another cap masking them', async () => {
    const context = createSecurityContext();
    for (let index = 0; index < 3; index += 1) {
      const result = await context.abuse.authorizeEmail(
        contactSubmission({ message: `day-${index}` }),
      );
      assert.equal(isSendPermit(result) && result.permit.sendConfirmation, true);
    }
    const suppressed = await context.abuse.authorizeEmail(contactSubmission({ message: 'day-3' }));
    assert.equal(isSendPermit(suppressed) && suppressed.permit.sendConfirmation, false);
    assert.equal(isSendPermit(suppressed) && suppressed.permit.confirmation, 'suppressed');

    context.clock.advance(ContactAbuseWindows.DAY_MS + 1);
    for (let index = 0; index < 2; index += 1) {
      const result = await context.abuse.authorizeEmail(
        contactSubmission({ message: `week-${index}` }),
      );
      assert.equal(isSendPermit(result) && result.permit.sendConfirmation, true);
    }
    const week = await context.abuse.authorizeEmail(contactSubmission({ message: 'week-over' }));
    assert.equal(isSendPermit(week) && week.permit.sendConfirmation, false);

    const inquiries = createSecurityContext();
    for (let index = 0; index < ContactAbuseLimits.GLOBAL_INQUIRIES_24_HOURS; index += 1) {
      assert.equal(
        (await inquiries.abuse.authorizeEmail(contactSubmission({ message: `inq-${index}` }))).ok,
        true,
      );
    }
    const overDay = await inquiries.abuse.authorizeEmail(
      contactSubmission({ message: 'inq-over' }),
    );
    assert.deepEqual(overDay, { ok: false, reason: ContactAbuseFailureReasons.RATE_LIMITED });

    inquiries.clock.advance(ContactAbuseWindows.DAY_MS + 1);
    for (let index = 0; index < ContactAbuseLimits.GLOBAL_INQUIRIES_24_HOURS; index += 1) {
      assert.equal(
        (await inquiries.abuse.authorizeEmail(contactSubmission({ message: `week-inq-${index}` })))
          .ok,
        true,
      );
    }
    inquiries.clock.advance(ContactAbuseWindows.DAY_MS + 1);
    for (let index = 0; index < 5; index += 1) {
      assert.equal(
        (await inquiries.abuse.authorizeEmail(contactSubmission({ message: `last-${index}` }))).ok,
        true,
      );
    }
    assert.deepEqual(
      await inquiries.abuse.authorizeEmail(contactSubmission({ message: 'week-cap' })),
      { ok: false, reason: ContactAbuseFailureReasons.RATE_LIMITED },
    );

    const seeded = createSecurityContext();
    const keys = contactAbuseKeys('development');
    seeded.redis.seedZSet(
      keys.globalConfirmations,
      Array.from({ length: productionLimits.globalConfirmations }, (_, index) => ({
        member: `seed-confirmation-${index}`,
        score: seeded.clock.now(),
      })),
      seeded.clock.now() + ContactAbuseWindows.DAY_MS,
    );
    const confirmationCap = await seeded.abuse.authorizeEmail(contactSubmission());
    assert.equal(isSendPermit(confirmationCap) && confirmationCap.permit.sendConfirmation, false);
    assert.equal(memberCount(seeded.redis, keys.globalConfirmations), 15);

    const volume = createSecurityContext();
    volume.redis.seedZSet(
      keys.globalVolume,
      Array.from({ length: productionLimits.volume }, (_, index) => ({
        member: `seed-volume-${index}`,
        score: volume.clock.now(),
      })),
      volume.clock.now() + ContactAbuseWindows.DAY_MS,
    );
    assert.deepEqual(await volume.abuse.authorizeEmail(contactSubmission()), {
      ok: false,
      reason: ContactAbuseFailureReasons.RATE_LIMITED,
    });
    assert.equal(memberCount(volume.redis, keys.globalVolume), 30);

    const almost = createSecurityContext();
    almost.redis.seedZSet(
      keys.globalVolume,
      Array.from({ length: productionLimits.volume - 1 }, (_, index) => ({
        member: `seed-almost-${index}`,
        score: almost.clock.now(),
      })),
      almost.clock.now() + ContactAbuseWindows.DAY_MS,
    );
    const onlyInquiry = await almost.abuse.authorizeEmail(contactSubmission());
    assert.equal(isSendPermit(onlyInquiry) && onlyInquiry.permit.sendInquiry, true);
    assert.equal(isSendPermit(onlyInquiry) && onlyInquiry.permit.sendConfirmation, false);
    assert.equal(memberCount(almost.redis, keys.globalVolume), 30);
  });

  test('separate addresses share global quotas and keep distinct IP buckets', async () => {
    const redis = createMemoryRedis(createClock());
    const limits = looseEmailLimits({ inquiriesDay: 1 });
    const first = await evalEmailScript(redis, {
      claimToken: 'a',
      contentHash: 'one',
      eventId: 'one',
      limits,
      now: ORIGIN_MS,
      recipientHash: 'recipient-a',
    });
    const second = await evalEmailScript(redis, {
      claimToken: 'b',
      contentHash: 'two',
      eventId: 'two',
      limits,
      now: ORIGIN_MS,
      recipientHash: 'recipient-b',
    });
    assert.equal(first.parsed?.kind, 'authorized');
    assert.equal(second.parsed?.kind, 'rejected');

    const secret = SYNTHETIC_ENV.CONTACT_ABUSE_HASH_SECRET ?? '';
    const mapped = hashContactIp(
      secret,
      'development',
      normalizeContactIp('::ffff:203.0.113.8') ?? '',
    );
    const plain = hashContactIp(secret, 'development', '203.0.113.8');
    assert.equal(mapped, plain);
    const context = createSecurityContext();
    assert.equal(
      (await context.abuse.reserveRequest({ 'x-real-ip': '::ffff:203.0.113.8' })).ok,
      true,
    );
    assert.equal((await context.abuse.reserveRequest({ 'x-real-ip': '203.0.113.8' })).ok, true);
    assert.equal((await context.abuse.reserveRequest({ 'x-real-ip': '203.0.113.9' })).ok, true);
  });
});
