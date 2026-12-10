import assert from 'node:assert/strict';
import { describe, test } from 'node:test';

import { ContactAbuseTiming } from '@/server/contact/contactAbuseLimits';
import {
  contactAbuseKeys,
  ContactConfirmationStates,
  ContactInquiryStates,
} from '@/server/contact/contactAbuseScript';
import { ContactDeliveryStatuses } from '@/utils/contactDelivery';

import {
  contactBody,
  createClock,
  createSecurityContext,
  memberCount,
  postContact,
  readBody,
} from './support/harness';
import { createMemoryRedis } from './support/memoryRedis';
import { evalEmailScript, looseEmailLimits, ORIGIN_MS } from './support/scripts';

describe('confirmation suppression and volume accounting', () => {
  test('confirmation limits suppress mail and still authorize the owner inquiry', async () => {
    const redis = createMemoryRedis(createClock());
    const limits = looseEmailLimits({ globalConfirmations: 0, recipientDay: 0, recipientWeek: 0 });
    const result = await evalEmailScript(redis, {
      claimToken: 'claim',
      eventId: 'event',
      limits,
      now: ORIGIN_MS,
    });
    assert.equal(result.parsed?.kind, 'authorized');
    if (result.parsed?.kind !== 'authorized') {
      return;
    }
    assert.equal(result.parsed.state.confirmation, 'suppressed');
    assert.equal(result.parsed.state.volume, 1);
    assert.equal(memberCount(redis, result.keys.recipientDay(result.recipientHash)), 0);
    assert.equal(memberCount(redis, result.keys.globalConfirmations), 0);
    assert.equal(memberCount(redis, result.keys.globalInquiriesDay), 1);
    assert.equal(memberCount(redis, result.keys.globalVolume), 1);
  });

  test('an inquiry that cannot fit the volume cap authorizes neither email', async () => {
    const redis = createMemoryRedis(createClock());
    const blocked = await evalEmailScript(redis, {
      claimToken: 'claim',
      eventId: 'event',
      limits: looseEmailLimits({ volume: 0 }),
      now: ORIGIN_MS,
    });
    assert.equal(blocked.parsed?.kind, 'rejected');
    assert.equal(memberCount(redis, contactAbuseKeys('development').globalVolume), 0);
  });

  test('one remaining volume slot sends the inquiry and suppresses the confirmation', async () => {
    const redis = createMemoryRedis(createClock());
    const limits = looseEmailLimits({ volume: 1 });
    const first = await evalEmailScript(redis, {
      claimToken: 'c1',
      contentHash: 'one',
      eventId: 'e1',
      limits,
      now: ORIGIN_MS,
    });
    const second = await evalEmailScript(redis, {
      claimToken: 'c2',
      contentHash: 'two',
      eventId: 'e2',
      limits,
      now: ORIGIN_MS,
    });
    assert.equal(first.parsed?.kind, 'authorized');
    assert.equal(second.parsed?.kind, 'rejected');
    if (first.parsed?.kind === 'authorized') {
      assert.equal(first.parsed.state.confirmation, 'suppressed');
      assert.equal(first.parsed.state.volume, 1);
    }
    assert.equal(memberCount(redis, contactAbuseKeys('development').globalVolume), 1);
  });

  test('owner-inquiry limits still reject when confirmation is already suppressed', async () => {
    const redis = createMemoryRedis(createClock());
    const limits = looseEmailLimits({ inquiriesDay: 1, recipientDay: 0 });
    const first = await evalEmailScript(redis, {
      claimToken: 'c1',
      contentHash: 'one',
      eventId: 'e1',
      limits,
      now: ORIGIN_MS,
    });
    const second = await evalEmailScript(redis, {
      claimToken: 'c2',
      contentHash: 'two',
      eventId: 'e2',
      limits,
      now: ORIGIN_MS,
    });
    assert.equal(first.parsed?.kind, 'authorized');
    assert.equal(second.parsed?.kind, 'rejected');
    assert.equal(memberCount(redis, contactAbuseKeys('development').globalInquiriesDay), 1);
  });

  test('a suppressed confirmation stays terminal and is not sent on retry', async () => {
    const context = createSecurityContext();
    for (let index = 0; index < 3; index += 1) {
      const response = await postContact(
        context,
        contactBody({ message: `confirmation-${index}` }),
      );
      assert.equal(response.statusCode, 200);
    }
    const suppressed = await postContact(
      context,
      contactBody({ message: 'confirmation-suppressed' }),
    );
    assert.equal(suppressed.statusCode, 200);
    assert.equal(readBody(suppressed).success, true);
    assert.equal(context.deliveries.at(-1)?.options.sendConfirmation, false);
    assert.equal(context.deliveries.at(-1)?.options.sendInquiry, true);
    const delivered = context.deliveries.length;

    context.clock.advance(ContactAbuseTiming.CLAIM_HOLD_MS);
    const retry = await postContact(context, contactBody({ message: 'confirmation-suppressed' }));
    assert.equal(retry.statusCode, 200);
    assert.equal(context.deliveries.length, delivered);
    const keys = contactAbuseKeys('development');
    const record = Object.values(context.redis.dump().strings).find((entry) =>
      entry.value.includes(`|${ContactConfirmationStates.SUPPRESSED}|`),
    );
    assert.ok(record);
    assert.equal(record.value.split('|')[0], ContactInquiryStates.SENT);
    const recipientKey = Object.keys(context.redis.dump().zsets).find((key) =>
      key.includes(':rcpt24:'),
    );
    assert.equal(recipientKey ? memberCount(context.redis, recipientKey) : 0, 3);
    assert.equal(memberCount(context.redis, keys.globalConfirmations), 3);
  });

  test('provider failure does not refund a reserved email', async () => {
    const context = createSecurityContext({
      deliveryResult: () => ({
        confirmation: ContactDeliveryStatuses.SKIPPED,
        inquiry: ContactDeliveryStatuses.FAILED,
      }),
    });
    const response = await postContact(context, contactBody());
    assert.equal(response.statusCode, 502);
    const before = memberCount(context.redis, contactAbuseKeys('development').globalVolume);
    assert.equal(before, 2);
    context.clock.advance(ContactAbuseTiming.CLAIM_HOLD_MS);
    await postContact(context, contactBody());
    assert.equal(memberCount(context.redis, contactAbuseKeys('development').globalVolume), before);
    assert.deepEqual(
      context.deliveries[1]?.options.inquiryKey,
      context.deliveries[0]?.options.inquiryKey,
    );
  });

  test('several exhausted limits reject the submission before any quota write', async () => {
    const redis = createMemoryRedis(createClock());
    const result = await evalEmailScript(redis, {
      claimToken: 'claim',
      eventId: 'event',
      limits: looseEmailLimits({ inquiriesDay: 0, recipientDay: 0, volume: 0 }),
      now: ORIGIN_MS,
    });
    assert.equal(result.parsed?.kind, 'rejected');
    assert.equal(Object.keys(redis.dump().zsets).length, 0);
    assert.equal(Object.keys(redis.dump().strings).length, 0);
  });
});
