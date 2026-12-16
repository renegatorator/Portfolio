import assert from 'node:assert/strict';
import { describe, test } from 'node:test';

import { InquiryTopics } from '@/constants/inquiryTopics';
import { createContactFingerprints } from '@/server/contact/contactIdentity';
import { buildContactEmailPayloads } from '@/utils/contactDelivery';
import { validateContactRequest } from '@/utils/contactRequest';

const captchaToken = 'synthetic-captcha-token-value';

const body = (overrides: Record<string, unknown> = {}) => ({
  captchaToken,
  email: 'ada@example.test',
  locale: 'en',
  message: 'The checkout is hard to use.',
  name: 'Ada Lovelace',
  ...overrides,
});

const validate = (overrides: Record<string, unknown> = {}) =>
  validateContactRequest({
    body: body(overrides),
    contentType: 'application/json',
  });

describe('contact inquiry topic and website', () => {
  test('accepts an older submission that has no topic or website', () => {
    const result = validate();
    assert.equal(result.ok, true);
    if (!result.ok) {
      return;
    }

    assert.deepEqual(result.submission, {
      email: 'ada@example.test',
      locale: 'en',
      message: 'The checkout is hard to use.',
      name: 'Ada Lovelace',
    });
  });

  test('keeps an allowlisted topic and a public https address', () => {
    const result = validate({
      topic: InquiryTopics.ACCESSIBILITY,
      website: 'https://example.com/checkout',
    });
    assert.equal(result.ok, true);
    if (!result.ok) {
      return;
    }

    assert.equal(result.submission.topic, 'accessibility');
    assert.equal(result.submission.website, 'https://example.com/checkout');
  });

  test('rejects an unknown topic and does not echo it', () => {
    const result = validate({ topic: 'please-wire-funds' });
    assert.equal(result.ok, false);
    if (result.ok) {
      return;
    }

    assert.equal(result.problem, 'topic');
  });

  test('drops a website when the selected topic does not ask for one', () => {
    const result = validate({
      topic: InquiryTopics.TEAM,
      website: 'https://private.example',
    });
    assert.equal(result.ok, true);
    if (!result.ok) {
      return;
    }

    assert.equal(result.submission.topic, 'team');
    assert.equal(result.submission.website, undefined);
  });

  test('rejects a website that could carry credentials', () => {
    const result = validate({
      topic: InquiryTopics.HEALTH_CHECK,
      website: 'https://user:secret@example.com',
    });
    assert.equal(result.ok, false);
    if (result.ok) {
      return;
    }

    assert.equal(result.problem, 'website');
  });

  test('uses a fixed subject and leaves the content hash unchanged when there is no topic', async () => {
    const plain = validate();
    const topical = validate({ topic: InquiryTopics.TEAM });
    assert.equal(plain.ok, true);
    assert.equal(topical.ok, true);
    if (!plain.ok || !topical.ok) {
      return;
    }

    const plainPrint = createContactFingerprints(
      'synthetic-secret',
      'development',
      plain.submission,
    );
    const again = createContactFingerprints('synthetic-secret', 'development', plain.submission);
    const topicalPrint = createContactFingerprints(
      'synthetic-secret',
      'development',
      topical.submission,
    );
    assert.equal(plainPrint?.contentHash, again?.contentHash);
    assert.notEqual(plainPrint?.contentHash, topicalPrint?.contentHash);

    const payloads = await buildContactEmailPayloads(topical.submission, {
      NODE_ENV: 'test',
      RESEND_FROM_EMAIL: 'qa@example.test',
    });
    assert.equal(payloads.inquiry.subject, 'New inquiry — Long-term collaboration');
    assert.equal(payloads.inquiry.subject.includes('Ada'), false);
  });
});
