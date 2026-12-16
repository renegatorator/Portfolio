import assert from 'node:assert/strict';
import { describe, test } from 'node:test';

import { isSingleContactEmail } from '@/constants/formRules';
import { normalizeContactEmail } from '@/server/contact/contactIdentity';
import {
  ContactFieldLimits,
  ContactRequestProblems,
  validateContactRequest,
} from '@/utils/contactRequest';

import {
  assertNoPersonalData,
  contactBody,
  createSecurityContext,
  invokeContact,
  readBody,
} from './support/harness';

const messages = {
  [ContactRequestProblems.BODY]: { message: 'Invalid request body.', status: 400 },
  [ContactRequestProblems.CONTENT_TYPE]: {
    message: 'Content-Type must be application/json.',
    status: 415,
  },
  [ContactRequestProblems.EMAIL]: { message: 'Invalid email format.', status: 400 },
  [ContactRequestProblems.FIELDS]: { message: 'Missing required fields.', status: 400 },
  [ContactRequestProblems.LENGTH]: {
    message: 'One or more fields exceed the allowed length.',
    status: 400,
  },
  [ContactRequestProblems.LOCALE]: { message: 'Invalid locale.', status: 400 },
  [ContactRequestProblems.TOPIC]: { message: 'Invalid inquiry topic.', status: 400 },
  [ContactRequestProblems.WEBSITE]: { message: 'Invalid website URL.', status: 400 },
  [ContactRequestProblems.TOKEN_MALFORMED]: { message: 'Invalid CAPTCHA token.', status: 400 },
  [ContactRequestProblems.TOKEN_MISSING]: { message: 'Missing CAPTCHA token.', status: 400 },
} as const;

describe('contact request validation', () => {
  test('accepts a complete submission and ignores unexpected fields', () => {
    const result = validateContactRequest({
      body: contactBody({ admin: true, hostname: 'evil.example', score: 1 }),
      contentType: 'application/json; charset=utf-8',
    });
    assert.equal(result.ok, true);
    if (!result.ok) {
      return;
    }
    assert.deepEqual(result.submission, {
      email: 'ada@example.test',
      locale: 'en',
      message: 'Hello from the security suite.',
      name: 'Ada Lovelace',
    });
  });

  test('rejects unsupported methods before Redis or email delivery', async () => {
    for (const method of ['GET', 'PUT', 'PATCH', 'DELETE']) {
      const context = createSecurityContext();
      const response = await invokeContact(context, { body: contactBody(), method });
      assert.equal(response.statusCode, 405);
      assert.equal(response.headers.Allow, 'POST');
      assert.equal(readBody(response).message, 'Method not allowed.');
      assert.equal(context.redis.evalCount, 0);
      assert.equal(context.deliveries.length, 0);
    }
  });

  test('rejects malformed, empty, mistyped, and oversized requests without delivery', async () => {
    const cases: Array<{
      body: unknown;
      contentType?: string;
      problem: keyof typeof messages;
      secret: string;
    }> = [
      { body: null, problem: ContactRequestProblems.BODY, secret: 'null-body' },
      {
        body: ['ada@example.test'],
        problem: ContactRequestProblems.BODY,
        secret: 'ada@example.test',
      },
      {
        body: 'ada@example.test',
        problem: ContactRequestProblems.BODY,
        secret: 'ada@example.test',
      },
      {
        body: contactBody(),
        contentType: 'text/plain',
        problem: ContactRequestProblems.CONTENT_TYPE,
        secret: 'ada@example.test',
      },
      {
        body: contactBody({ name: '   ' }),
        problem: ContactRequestProblems.FIELDS,
        secret: 'Hello from the security suite.',
      },
      {
        body: contactBody({ email: ' \t ' }),
        problem: ContactRequestProblems.FIELDS,
        secret: 'Ada Lovelace',
      },
      {
        body: contactBody({ message: '\n' }),
        problem: ContactRequestProblems.FIELDS,
        secret: 'ada@example.test',
      },
      {
        body: contactBody({ email: { address: 'ada@example.test' }, message: ['x'], name: 4 }),
        problem: ContactRequestProblems.FIELDS,
        secret: 'ada@example.test',
      },
      {
        body: contactBody({ email: 'not-an-email' }),
        problem: ContactRequestProblems.EMAIL,
        secret: 'not-an-email',
      },
      {
        body: contactBody({ email: 'ada@example' }),
        problem: ContactRequestProblems.EMAIL,
        secret: 'ada@example',
      },
      {
        body: contactBody({ email: 'ada@example.test\r\nBcc:evil@example.test' }),
        problem: ContactRequestProblems.EMAIL,
        secret: 'evil@example.test',
      },
      {
        body: contactBody({ email: 'ada@example.test\nBcc:bob@example.test' }),
        problem: ContactRequestProblems.EMAIL,
        secret: 'bob@example.test',
      },
      {
        body: contactBody({ email: 'ada@example.test\rBcc:bob@example.test' }),
        problem: ContactRequestProblems.EMAIL,
        secret: 'bob@example.test',
      },
      {
        body: contactBody({ email: 'ada@example.test,bob@example.test' }),
        problem: ContactRequestProblems.EMAIL,
        secret: 'bob@example.test',
      },
      {
        body: contactBody({ email: 'ada@example.test, bob@example.test' }),
        problem: ContactRequestProblems.EMAIL,
        secret: 'bob@example.test',
      },
      {
        body: contactBody({ email: 'ada@example.test;bob@example.test' }),
        problem: ContactRequestProblems.EMAIL,
        secret: 'bob@example.test',
      },
      {
        body: contactBody({ email: 'ada@example.test; bob@example.test' }),
        problem: ContactRequestProblems.EMAIL,
        secret: 'bob@example.test',
      },
      {
        body: contactBody({ email: 'ada@' }),
        problem: ContactRequestProblems.EMAIL,
        secret: 'ada@',
      },
      {
        body: contactBody({ email: '@example.test' }),
        problem: ContactRequestProblems.EMAIL,
        secret: '@example.test',
      },
      {
        body: contactBody({ email: 'ada@example.' }),
        problem: ContactRequestProblems.EMAIL,
        secret: 'ada@example.',
      },
      {
        body: contactBody({ email: 'ada@example.test,other.example.test' }),
        problem: ContactRequestProblems.EMAIL,
        secret: 'other.example.test',
      },
      {
        body: contactBody({ email: 'ada@example.test;other.example.test' }),
        problem: ContactRequestProblems.EMAIL,
        secret: 'other.example.test',
      },
      {
        body: contactBody({ email: 'Friends:ada@example.test;' }),
        problem: ContactRequestProblems.EMAIL,
        secret: 'Friends:ada@example.test;',
      },
      {
        body: contactBody({ email: 'ada@example..test' }),
        problem: ContactRequestProblems.EMAIL,
        secret: 'ada@example..test',
      },
      {
        body: contactBody({ email: 'ada@.example.test' }),
        problem: ContactRequestProblems.EMAIL,
        secret: 'ada@.example.test',
      },
      {
        body: contactBody({ email: 'Ada Lovelace <ada@example.test>' }),
        problem: ContactRequestProblems.EMAIL,
        secret: 'ada@example.test',
      },
      {
        body: contactBody({ email: '<ada@example.test>' }),
        problem: ContactRequestProblems.EMAIL,
        secret: 'ada@example.test',
      },
      {
        body: contactBody({ email: '"Ada" <ada@example.test>' }),
        problem: ContactRequestProblems.EMAIL,
        secret: 'ada@example.test',
      },
      {
        body: contactBody({ name: 'A'.repeat(ContactFieldLimits.NAME + 1) }),
        problem: ContactRequestProblems.LENGTH,
        secret: 'A'.repeat(24),
      },
      {
        body: contactBody({ email: `${'a'.repeat(60)}@${'example.'.repeat(30)}test` }),
        problem: ContactRequestProblems.LENGTH,
        secret: 'example.',
      },
      {
        body: contactBody({ message: 'm'.repeat(ContactFieldLimits.MESSAGE + 1) }),
        problem: ContactRequestProblems.LENGTH,
        secret: 'mmmmm',
      },
      { body: contactBody({ locale: 'fr' }), problem: ContactRequestProblems.LOCALE, secret: 'fr' },
      {
        body: contactBody({ locale: 'en-US' }),
        problem: ContactRequestProblems.LOCALE,
        secret: 'en-US',
      },
      {
        body: contactBody({ captchaToken: undefined }),
        problem: ContactRequestProblems.TOKEN_MISSING,
        secret: 'undefined-token',
      },
      {
        body: contactBody({ captchaToken: 'short token' }),
        problem: ContactRequestProblems.TOKEN_MALFORMED,
        secret: 'short token',
      },
      {
        body: contactBody({ captchaToken: 12345678901234567890 }),
        problem: ContactRequestProblems.TOKEN_MALFORMED,
        secret: '12345678901234567890',
      },
    ];

    for (const item of cases) {
      const context = createSecurityContext();
      const response = await invokeContact(context, {
        body: item.body,
        headers: { 'content-type': item.contentType ?? 'application/json' },
      });
      const expected = messages[item.problem];
      assert.equal(response.statusCode, expected.status, item.problem);
      assert.equal(readBody(response).message, expected.message);
      assert.deepEqual(readBody(response).keys.sort(), ['message', 'success']);
      assert.equal(context.deliveries.length, 0);
      assert.equal(context.redis.evalCount, 0);
      assert.equal(context.captchaCalls.length, 0);
      assertNoPersonalData(response, [item.secret, 'evil@example.test']);
    }
  });

  test('validation and normalization agree on one mailbox', () => {
    const accepted = [
      'ada@example.test',
      'ada+portfolio@example.test',
      'ada.lovelace@example.test',
      'ada_lovelace@example.test',
      'ada-lovelace@sub.example.test',
      'ada@example.co.uk',
      'jörg@exämple.test',
    ];
    for (const email of accepted) {
      assert.equal(isSingleContactEmail(email), true, email);
      assert.equal(normalizeContactEmail(email), email, email);
      const result = validateContactRequest({
        body: contactBody({ email }),
        contentType: 'application/json',
      });
      assert.equal(result.ok, true, email);
    }

    assert.equal(normalizeContactEmail('  Ada@Example.TEST  '), 'Ada@example.test');
    assert.equal(isSingleContactEmail('Ada@Example.TEST'), true);

    const rejected = [
      'ada@example.test,other.example.test',
      'ada@example.test;other.example.test',
      'Friends:ada@example.test;',
      'ada@example..test',
      'ada@.example.test',
      'ada@example.test.',
      'ada@example.test,bob@example.test',
      'ada@example.test\r\nBcc:bob@example.test',
      'Ada Lovelace <ada@example.test>',
      '<ada@example.test>',
    ];
    for (const email of rejected) {
      assert.equal(isSingleContactEmail(email), false, email);
      assert.equal(normalizeContactEmail(email), null, email);
      const result = validateContactRequest({
        body: contactBody({ email }),
        contentType: 'application/json',
      });
      assert.equal(result.ok, false, email);
      if (!result.ok) {
        assert.equal(result.problem, ContactRequestProblems.EMAIL, email);
      }
    }
  });
});
