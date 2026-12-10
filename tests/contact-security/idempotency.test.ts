import assert from 'node:assert/strict';
import { describe, test } from 'node:test';

import { ContactAbuseFailureReasons } from '@/server/contact/contactAbuse';
import { ContactAbuseTiming, ContactAbuseWindows } from '@/server/contact/contactAbuseLimits';
import {
  contactAbuseKeys,
  ContactConfirmationStates,
  ContactInquiryStates,
  parseReservationState,
} from '@/server/contact/contactAbuseScript';
import { createContactFingerprints, normalizeContactEmail } from '@/server/contact/contactIdentity';
import { ContactDeliveryStatuses } from '@/utils/contactDelivery';

import {
  contactBody,
  contactSubmission,
  createClock,
  createSecurityContext,
  isSendPermit,
  memberCount,
  postContact,
  storedSubmission,
} from './support/harness';
import { createMemoryRedis } from './support/memoryRedis';
import {
  evalDeliveryScript,
  evalEmailScript,
  looseEmailLimits,
  ORIGIN_MS,
  SYNTHETIC_ENV,
} from './support/scripts';

describe('idempotency and retries', () => {
  test('identical content reuses keys and distinct content is a new submission', () => {
    const secret = SYNTHETIC_ENV.CONTACT_ABUSE_HASH_SECRET ?? '';
    const first = createContactFingerprints(secret, 'development', contactSubmission());
    const again = createContactFingerprints(secret, 'development', contactSubmission());
    const changed = createContactFingerprints(
      secret,
      'development',
      contactSubmission({ message: 'A different message.' }),
    );
    assert.ok(first && again && changed);
    assert.equal(first.contentHash, again.contentHash);
    assert.notEqual(first.contentHash, changed.contentHash);
    assert.notEqual(first.inquiryKey, first.confirmationKey('en'));
    assert.notEqual(first.confirmationKey('en'), first.confirmationKey('de'));
    assert.equal(first.inquiryKey, again.inquiryKey);
    assert.equal(normalizeContactEmail('Ada@Example.TEST'), 'Ada@example.test');
    assert.notEqual(
      normalizeContactEmail('a.b+tag@example.test'),
      normalizeContactEmail('ab@example.test'),
    );
  });

  test('a fresh duplicate is busy and a later retry reuses the inquiry key', async () => {
    const context = createSecurityContext();
    const first = await context.abuse.authorizeEmail(contactSubmission());
    assert.equal(isSendPermit(first), true);
    if (!isSendPermit(first)) {
      return;
    }
    context.clock.advance(ContactAbuseTiming.CLAIM_HOLD_MS - 1);
    assert.deepEqual(await context.abuse.authorizeEmail(contactSubmission()), {
      ok: false,
      reason: ContactAbuseFailureReasons.BUSY,
    });
    context.clock.advance(1);
    const retry = await context.abuse.authorizeEmail(contactSubmission());
    assert.equal(isSendPermit(retry), true);
    if (!isSendPermit(retry)) {
      return;
    }
    assert.equal(retry.permit.inquiryKey, first.permit.inquiryKey);
    assert.equal(retry.permit.confirmationKey, first.permit.confirmationKey);
    assert.notEqual(retry.permit.claimToken, first.permit.claimToken);
    assert.equal(memberCount(context.redis, contactAbuseKeys('development').globalInquiriesDay), 1);
  });

  test('delivery updates do not extend the original 24 hour deadline', async () => {
    const clock = createClock();
    const redis = createMemoryRedis(clock);
    const opened = await evalEmailScript(redis, {
      claimToken: 'claim-1',
      clock,
      eventId: 'event-1',
      limits: looseEmailLimits(),
      now: ORIGIN_MS,
    });
    const key = opened.keys.submission(opened.contentHash);
    assert.equal(redis.dump().strings[key]?.expiresAt, ORIGIN_MS + ContactAbuseWindows.DAY_MS);
    const later = ORIGIN_MS + 23 * 60 * 60 * 1000;
    const resume = await evalEmailScript(redis, {
      claimToken: 'claim-2',
      clock,
      contentHash: opened.contentHash,
      eventId: 'event-2',
      limits: looseEmailLimits(),
      now: later,
    });
    assert.equal(resume.parsed?.kind, 'resume');
    assert.equal(redis.dump().strings[key]?.expiresAt, ORIGIN_MS + ContactAbuseWindows.DAY_MS);
    const beforeDeadline = ORIGIN_MS + ContactAbuseWindows.DAY_MS - 1;
    const stillOpen = await evalEmailScript(redis, {
      claimToken: 'claim-3',
      clock,
      contentHash: opened.contentHash,
      eventId: 'event-3',
      limits: looseEmailLimits(),
      now: beforeDeadline,
    });
    assert.equal(stillOpen.parsed?.kind, 'resume');
    assert.equal(redis.dump().strings[key]?.expiresAt, ORIGIN_MS + ContactAbuseWindows.DAY_MS);
  });

  test('a record past its original deadline expires without reserving more quota', async () => {
    const clock = createClock();
    const redis = createMemoryRedis(clock);
    const keys = contactAbuseKeys('development');
    const contentHash = 'aged-content';
    const state = `pending|pending|2|${ORIGIN_MS}|old-claim|en|${ORIGIN_MS}`;
    redis.seedString(
      keys.submission(contentHash),
      state,
      ORIGIN_MS + ContactAbuseWindows.DAY_MS * 2,
    );
    const expired = await evalEmailScript(redis, {
      claimToken: 'new-claim',
      clock,
      contentHash,
      eventId: 'new-event',
      limits: looseEmailLimits(),
      now: ORIGIN_MS + ContactAbuseWindows.DAY_MS,
    });
    assert.equal(expired.raw, 'expired');
    assert.equal(memberCount(redis, keys.globalInquiriesDay), 0);
    redis.raw('DEL', [keys.submission(contentHash)]);
    const fresh = await evalEmailScript(redis, {
      claimToken: 'fresh',
      clock,
      contentHash,
      eventId: 'fresh-event',
      limits: looseEmailLimits(),
      now: ORIGIN_MS + ContactAbuseWindows.DAY_MS + 1,
    });
    assert.equal(fresh.parsed?.kind, 'authorized');
    assert.equal(memberCount(redis, keys.globalInquiriesDay), 1);
  });

  test('a stale claim cannot overwrite a newer delivery state', async () => {
    const clock = createClock();
    const redis = createMemoryRedis(clock);
    const opened = await evalEmailScript(redis, {
      claimToken: 'older',
      clock,
      eventId: 'event',
      limits: looseEmailLimits(),
      now: ORIGIN_MS,
    });
    const reclaimed = await evalEmailScript(redis, {
      claimToken: 'newer',
      clock,
      contentHash: opened.contentHash,
      eventId: 'event-2',
      limits: looseEmailLimits(),
      now: ORIGIN_MS + ContactAbuseTiming.CLAIM_HOLD_MS,
    });
    assert.equal(reclaimed.parsed?.kind, 'resume');
    const conflict = await evalDeliveryScript(redis, {
      claimToken: 'older',
      clock,
      confirmation: ContactConfirmationStates.SENT,
      contentHash: opened.contentHash,
      inquiry: ContactInquiryStates.SENT,
      now: ORIGIN_MS + ContactAbuseTiming.CLAIM_HOLD_MS,
    });
    assert.equal(conflict, 'conflict');
    const stored = storedSubmission(redis, opened.keys.submission(opened.contentHash));
    assert.equal(parseReservationState(stored ?? '')?.claimToken, 'newer');
    const applied = await evalDeliveryScript(redis, {
      claimToken: 'newer',
      clock,
      confirmation: ContactConfirmationStates.SENT,
      contentHash: opened.contentHash,
      inquiry: ContactInquiryStates.SENT,
      now: ORIGIN_MS + ContactAbuseTiming.CLAIM_HOLD_MS,
    });
    assert.equal(applied, 'ok');
    assert.equal(
      parseReservationState(
        storedSubmission(redis, opened.keys.submission(opened.contentHash)) ?? '',
      )?.inquiry,
      ContactInquiryStates.SENT,
    );
  });

  test('an uncertain inquiry retries with the same key and does not send the confirmation first', async () => {
    const context = createSecurityContext({
      deliveryResult: (call) => ({
        confirmation: ContactDeliveryStatuses.SKIPPED,
        inquiry: call.options.sendInquiry
          ? ContactDeliveryStatuses.UNCERTAIN
          : ContactDeliveryStatuses.SKIPPED,
      }),
    });
    const first = await postContact(context, contactBody());
    assert.equal(first.statusCode, 502);
    assert.equal(context.deliveries[0]?.options.sendInquiry, true);
    context.clock.advance(ContactAbuseTiming.CLAIM_HOLD_MS);
    await postContact(context, contactBody());
    assert.equal(
      context.deliveries[1]?.options.inquiryKey,
      context.deliveries[0]?.options.inquiryKey,
    );
    assert.equal(context.deliveries[1]?.options.sendConfirmation, true);
    assert.equal(memberCount(context.redis, contactAbuseKeys('development').globalInquiriesDay), 1);
  });

  test('a failed delivery write leaves the reservation in place for a keyed retry', async () => {
    const inner = createMemoryRedis(createClock());
    const redis = {
      ...inner,
      eval: async (script: string, keys: string[], args: string[]) => {
        if (script.includes('local nextInquiry = ARGV[3]')) {
          throw new Error('ERR delivery write failed');
        }
        return inner.eval(script, keys, args);
      },
      get evalCount() {
        return inner.evalCount;
      },
    };
    const context = createSecurityContext({ redis });
    const response = await postContact(context, contactBody());
    assert.equal(response.statusCode, 200);
    assert.equal(context.deliveries.length, 1);
    const record = Object.values(context.redis.dump().strings)[0]?.value ?? '';
    assert.equal(record.startsWith(`${ContactInquiryStates.PENDING}|`), true);
    context.clock.advance(ContactAbuseTiming.CLAIM_HOLD_MS);
    await postContact(context, contactBody());
    assert.equal(
      context.deliveries[1]?.options.inquiryKey,
      context.deliveries[0]?.options.inquiryKey,
    );
    assert.equal(memberCount(context.redis, contactAbuseKeys('development').globalVolume), 2);
  });
});
