import assert from 'node:assert/strict';
import { describe, test } from 'node:test';

import { InquiryTopics } from '@/constants/inquiryTopics';
import {
  applyExplicitContactTopic,
  buildContactFieldErrorAlert,
  emptyContactForm,
  restoreContactForm,
} from '@/utils/contactFormState';

describe('contact form intent and alerts', () => {
  test('lets a valid query topic win over a restored draft without dropping typed fields', () => {
    const draft = {
      name: 'Ada Lovelace',
      email: 'ada@example.test',
      topic: InquiryTopics.TEAM,
      website: '',
      message: 'We need help shipping the checkout.',
    };

    const restored = restoreContactForm(draft, InquiryTopics.HEALTH_CHECK);

    assert.equal(restored.topic, InquiryTopics.HEALTH_CHECK);
    assert.equal(restored.name, draft.name);
    assert.equal(restored.email, draft.email);
    assert.equal(restored.message, draft.message);
    assert.equal(restored.website, '');
  });

  test('keeps a compatible website when the winning topic still asks for one', () => {
    const draft = {
      ...emptyContactForm(),
      name: 'Ada Lovelace',
      topic: InquiryTopics.HEALTH_CHECK,
      website: 'https://example.com',
      message: 'Please review the booking flow.',
    };

    const restored = restoreContactForm(draft, InquiryTopics.ACCESSIBILITY);

    assert.equal(restored.topic, InquiryTopics.ACCESSIBILITY);
    assert.equal(restored.website, 'https://example.com');
    assert.equal(restored.message, draft.message);
  });

  test('restores a plain draft when the query has no valid topic', () => {
    const draft = {
      ...emptyContactForm(),
      name: 'Ada Lovelace',
      topic: InquiryTopics.TEAM,
      message: 'Keep this draft.',
    };

    assert.deepEqual(restoreContactForm(draft, undefined), draft);
    assert.deepEqual(restoreContactForm(draft, 'not-a-topic'), draft);
    assert.deepEqual(restoreContactForm(null, undefined), emptyContactForm());
  });

  test('applies a later explicit topic without clearing the current message', () => {
    const current = {
      ...emptyContactForm(),
      name: 'Ada Lovelace',
      topic: InquiryTopics.TEAM,
      message: 'Still typing.',
    };

    const next = applyExplicitContactTopic(current, InquiryTopics.HEALTH_CHECK);
    assert.equal(next.topic, InquiryTopics.HEALTH_CHECK);
    assert.equal(next.name, 'Ada Lovelace');
    assert.equal(next.message, 'Still typing.');
  });

  test('joins field errors once without adding extra punctuation', () => {
    const alert = buildContactFieldErrorAlert([
      'Enter your full name.',
      'Enter your email address.',
      'Briefly describe how I can help.',
    ]);

    assert.equal(
      alert,
      'Enter your full name. Enter your email address. Briefly describe how I can help.',
    );
    assert.equal(alert.includes('..'), false);
  });
});
