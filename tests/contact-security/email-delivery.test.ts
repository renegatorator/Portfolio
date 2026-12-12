import assert from 'node:assert/strict';
import { describe, test } from 'node:test';

import { renderToStaticMarkup } from 'react-dom/server';

import { EmailAddresses } from '@/constants/rene';
import { ContactAbuseTiming } from '@/server/contact/contactAbuseLimits';
import type { ContactEmailClient, ContactEmailPayload } from '@/utils/contactDelivery';

import { contactBody, createSecurityContext, postContact, readBody } from './support/harness';

const MARKER = 'zq-sentinel-message-7f3a';
const NAME = 'zq-sentinel-name';
const ADDRESS = 'zq.sender@example.test';

const createClient = (
  send: ContactEmailClient['send'],
): {
  calls: Array<{ options: { idempotencyKey: string }; payload: ContactEmailPayload }>;
  client: ContactEmailClient;
} => {
  const calls: Array<{ options: { idempotencyKey: string }; payload: ContactEmailPayload }> = [];
  return {
    calls,
    client: {
      send: async (payload, options) => {
        calls.push({ options, payload });
        return send(payload, options);
      },
    },
  };
};

const html = (payload: ContactEmailPayload): string => renderToStaticMarkup(payload.react);

describe('email delivery and partial failure', () => {
  test('sends a fixed confirmation and an escaped inquiry, then retries only the failed confirmation', async () => {
    let confirmationAttempts = 0;
    const sent = createClient(async (payload) => {
      if (payload.to[0] === ADDRESS) {
        confirmationAttempts += 1;
        if (confirmationAttempts === 1) {
          return { error: { message: 'provider-secret-marker', name: 'validation_error' } };
        }
      }
      return { data: { id: 'synthetic-email' }, error: null };
    });
    const context = createSecurityContext({
      emailClient: sent.client,
      useRealDelivery: true,
    });
    const body = contactBody({
      email: ADDRESS,
      message: `${MARKER} <script>alert(1)</script>`,
      name: `${NAME}\r\nBcc:evil@example.test`,
    });
    const first = await postContact(context, body);
    assert.equal(first.statusCode, 200);
    assert.deepEqual(readBody(first).keys, ['success']);
    assert.equal(sent.calls.length, 2);
    assert.equal(sent.calls[0]?.payload.to[0], EmailAddresses.INFO);
    assert.equal(sent.calls[1]?.payload.to.length, 1);
    assert.equal(sent.calls[1]?.payload.to[0], ADDRESS);
    assert.equal(sent.calls[0]?.payload.replyTo, ADDRESS);
    assert.equal(sent.calls[1]?.payload.replyTo, EmailAddresses.INFO);
    assert.equal(sent.calls[0]?.payload.from.includes(ADDRESS), false);
    assert.equal(sent.calls[0]?.payload.subject.includes('\n'), false);
    assert.equal(sent.calls[0]?.payload.subject.includes('\r'), false);
    assert.equal(sent.calls[0]?.payload.subject.includes(NAME), true);
    assert.notEqual(sent.calls[0]?.options.idempotencyKey, sent.calls[1]?.options.idempotencyKey);
    const inquiryHtml = html(sent.calls[0].payload);
    const confirmationHtml = html(sent.calls[1].payload);
    assert.equal(inquiryHtml.includes('<script>'), false);
    assert.equal(inquiryHtml.includes(MARKER), true);
    assert.equal(confirmationHtml.includes(MARKER), false);
    assert.equal(confirmationHtml.includes(NAME), false);
    assert.equal(confirmationHtml.includes(ADDRESS), false);
    assert.equal(JSON.stringify(first.body).includes('provider-secret-marker'), false);

    context.clock.advance(ContactAbuseTiming.CLAIM_HOLD_MS);
    const retry = await postContact(context, body);
    assert.equal(retry.statusCode, 200);
    assert.equal(sent.calls.length, 3);
    assert.equal(sent.calls[2]?.payload.to[0], ADDRESS);
    assert.equal(sent.calls[2]?.options.idempotencyKey, sent.calls[1]?.options.idempotencyKey);
    assert.equal(sent.calls.filter((call) => call.payload.to[0] === EmailAddresses.INFO).length, 1);
  });

  test('does not send a confirmation when the inquiry is uncertain, rejected, or rate limited', async () => {
    const uncertain = createClient(async () => ({
      error: { name: 'concurrent_idempotent_requests' },
    }));
    const uncertainContext = createSecurityContext({
      emailClient: uncertain.client,
      useRealDelivery: true,
    });
    assert.equal((await postContact(uncertainContext, contactBody())).statusCode, 502);
    assert.equal(uncertain.calls.length, 1);

    const rejected = createClient(async () => ({ error: { name: 'validation_error' } }));
    const rejectedContext = createSecurityContext({
      emailClient: rejected.client,
      useRealDelivery: true,
    });
    assert.equal(
      (await postContact(rejectedContext, contactBody({ message: 'rejected' }))).statusCode,
      502,
    );
    assert.equal(rejected.calls.length, 1);

    const limited = createClient(async () => ({
      error: { message: 'daily quota marker', name: 'daily_quota_exceeded' },
    }));
    const limitedContext = createSecurityContext({
      emailClient: limited.client,
      useRealDelivery: true,
    });
    const response = await postContact(limitedContext, contactBody({ message: 'limited' }));
    assert.equal(response.statusCode, 502);
    assert.equal(JSON.stringify(response.body).includes('daily quota marker'), false);
    assert.equal(limited.calls.length, 1);
  });

  test('an inquiry timeout does not send the confirmation and a later retry reuses the inquiry key', async () => {
    const hanging = createClient(() => new Promise(() => undefined));
    const context = createSecurityContext({
      emailClient: hanging.client,
      emailTimeoutMs: 20,
      useRealDelivery: true,
    });
    const first = await postContact(context, contactBody({ message: 'timeout-path' }));
    assert.equal(first.statusCode, 502);
    assert.equal(hanging.calls.length, 1);
    context.clock.advance(ContactAbuseTiming.CLAIM_HOLD_MS);
    const resolved = createClient(async () => ({ data: { id: 'retried' }, error: null }));
    const retryContext = createSecurityContext({
      clock: context.clock,
      emailClient: resolved.client,
      redis: context.redis,
      useRealDelivery: true,
    });
    const retry = await postContact(retryContext, contactBody({ message: 'timeout-path' }));
    assert.equal(retry.statusCode, 200);
    assert.equal(
      resolved.calls[0]?.options.idempotencyKey,
      hanging.calls[0]?.options.idempotencyKey,
    );
    assert.equal(resolved.calls[0]?.payload.to[0], EmailAddresses.INFO);
    assert.equal(resolved.calls[1]?.payload.to[0], 'ada@example.test');
  });

  test('a suppressed confirmation is not sent', async () => {
    const sent = createClient(async () => ({ data: { id: 'one' }, error: null }));
    const context = createSecurityContext({ emailClient: sent.client, useRealDelivery: true });
    for (let index = 0; index < 3; index += 1) {
      await postContact(context, contactBody({ message: `kept-${index}` }));
    }
    const before = sent.calls.length;
    await postContact(context, contactBody({ message: 'suppressed-confirmation' }));
    assert.equal(sent.calls.length, before + 1);
    assert.equal(sent.calls.at(-1)?.payload.to[0], EmailAddresses.INFO);
  });

  test('accepted addresses send exactly one confirmation recipient', async () => {
    const sent = createClient(async () => ({ data: { id: 'one' }, error: null }));
    const accepted = [
      'ada@example.test',
      'ada+portfolio@example.test',
      'ada.lovelace@example.test',
      'ada_lovelace@example.test',
      'ada-lovelace@sub.example.test',
      'ada@example.co.uk',
    ];
    for (const email of accepted) {
      const before = sent.calls.length;
      const context = createSecurityContext({ emailClient: sent.client, useRealDelivery: true });
      const response = await postContact(context, contactBody({ email, message: `ok-${email}` }));
      assert.equal(response.statusCode, 200, email);
      assert.deepEqual(sent.calls[before]?.payload.to, [EmailAddresses.INFO]);
      assert.equal(sent.calls[before]?.payload.replyTo, email);
      assert.deepEqual(sent.calls[before + 1]?.payload.to, [email]);
      assert.equal(sent.calls.length, before + 2);
    }
  });
});
