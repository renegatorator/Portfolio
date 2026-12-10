import assert from 'node:assert/strict';
import { describe, test } from 'node:test';

import {
  readContactAbuseConfig,
  resolveContactAbuseEnvironment,
} from '@/server/contact/contactAbuseConfig';
import { ContactAbuseTiming } from '@/server/contact/contactAbuseLimits';
import { contactAbuseKeys } from '@/server/contact/contactAbuseScript';
import {
  createContactFingerprints,
  hashContactIp,
  normalizeContactEmail,
} from '@/server/contact/contactIdentity';
import { hasContactEmailTransport } from '@/utils/contactDelivery';

import {
  contactBody,
  contactSubmission,
  createSecurityContext,
  postContact,
} from './support/harness';
import { syntheticEnv } from './support/scripts';

const SECRET = 'synthetic-hash-secret-0123456789abcdef';
const OTHER_SECRET = 'another-synthetic-secret-0123456789abcd';

describe('privacy and environment isolation', () => {
  test('the test process does not inherit abuse or email configuration', () => {
    if (readContactAbuseConfig(process.env)) {
      throw new Error('inherited abuse configuration must be absent');
    }
    assert.equal(hasContactEmailTransport(process.env), false);
  });

  test('production, preview, and development use distinct key namespaces', () => {
    const production = contactAbuseKeys('production').globalVolume;
    const preview = contactAbuseKeys('preview').globalVolume;
    const development = contactAbuseKeys('development').globalVolume;
    assert.equal(production.startsWith('contact:{production}'), true);
    assert.equal(preview.startsWith('contact:{preview}'), true);
    assert.equal(development.startsWith('contact:{development}'), true);
    assert.equal(new Set([production, preview, development]).size, 3);
    assert.equal(
      resolveContactAbuseEnvironment(syntheticEnv({ VERCEL_ENV: undefined })),
      'development',
    );
    assert.equal(
      resolveContactAbuseEnvironment(syntheticEnv({ VERCEL_ENV: 'preview' })),
      'preview',
    );
    assert.equal(resolveContactAbuseEnvironment(syntheticEnv({ VERCEL_ENV: 'staging' })), null);
    assert.equal(readContactAbuseConfig(syntheticEnv({ VERCEL_ENV: 'staging' })), null);
  });

  test('stored identifiers are hashes and temporary records expire', async () => {
    const context = createSecurityContext({
      env: syntheticEnv({ VERCEL_ENV: 'production' }),
    });
    const email = 'Private.Person@Example.TEST';
    const ip = '203.0.113.77';
    const response = await postContact(
      context,
      contactBody({ email, message: 'private message text', name: 'Private Person' }),
      { 'x-real-ip': ip },
    );
    assert.equal(response.statusCode, 200);
    const dump = JSON.stringify(context.redis.dump());
    assert.equal(dump.includes(email), false);
    assert.equal(dump.includes('private.person@example.test'), false);
    assert.equal(dump.includes(ip), false);
    assert.equal(dump.includes('private message text'), false);
    assert.equal(dump.includes('contact:{production}'), true);
    assert.equal(dump.includes('contact:{development}'), false);

    const normalized = normalizeContactEmail(email);
    assert.equal(normalized, 'Private.Person@example.test');
    const fingerprints = createContactFingerprints(
      SECRET,
      'production',
      contactSubmission({ email, message: 'private message text', name: 'Private Person' }),
    );
    const other = createContactFingerprints(
      OTHER_SECRET,
      'production',
      contactSubmission({ email, message: 'private message text', name: 'Private Person' }),
    );
    assert.ok(fingerprints && other);
    assert.equal(
      fingerprints.recipientHash,
      createContactFingerprints(
        SECRET,
        'production',
        contactSubmission({
          email,
          message: 'private message text',
          name: 'Private Person',
        }),
      )?.recipientHash,
    );
    assert.notEqual(fingerprints.recipientHash, other.recipientHash);
    assert.equal(dump.includes(fingerprints.recipientHash), true);
    assert.equal(
      hashContactIp(SECRET, 'production', ip) === hashContactIp(SECRET, 'development', ip),
      false,
    );

    const submission = Object.values(context.redis.dump().strings)[0];
    assert.ok(submission?.expiresAt);
    assert.ok(
      (submission?.expiresAt ?? 0) - context.clock.now() <= ContactAbuseTiming.RECORD_TTL_MS,
    );
    context.clock.advance(ContactAbuseTiming.RECORD_TTL_MS);
    assert.equal(Object.keys(context.redis.dump().strings).length, 0);
  });

  test('provider details and submitted content stay out of the client response', async () => {
    const context = createSecurityContext({
      captcha: { ok: false, reason: 'captcha-provider' },
    });
    const response = await postContact(
      context,
      contactBody({ message: 'secret message body', email: 'hidden@example.test' }),
    );
    const text = JSON.stringify(response.body);
    assert.equal(text.includes('secret message body'), false);
    assert.equal(text.includes('hidden@example.test'), false);
    assert.equal(text.includes('captcha-provider'), false);
    assert.equal(text.includes('synthetic-recaptcha-secret'), false);
    assert.equal(
      context.logs.some((entry) => entry.reason === 'captcha-provider'),
      true,
    );
    assert.equal(JSON.stringify(context.logs).includes('hidden@example.test'), false);
  });
});
