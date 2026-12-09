import type { ReactElement } from 'react';
import { Resend } from 'resend';

import { EmailAddresses } from '@/constants/rene';
import ContactConfirmationEmail from '@/emails/ContactConfirmationEmail';
import ContactInquiryEmail from '@/emails/ContactInquiryEmail';
import {
  getEmailAssetBaseUrl,
  getEmailConfirmationCopy,
  getFromAddress,
  sanitizeEmailSubjectValue,
} from '@/utils/contactEmail';
import type { ValidatedContactSubmission } from '@/utils/contactRequest';

export const CONTACT_EMAIL_TIMEOUT_MS = 8000;

const DELIVERY_TIMEOUT = Symbol('contact-delivery-timeout');

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === 'object' && value !== null && !Array.isArray(value);

export type ContactEmailPayload = {
  from: string;
  to: readonly [string];
  subject: string;
  replyTo: string;
  react: ReactElement;
};

export type ContactEmailClient = {
  send: (payload: ContactEmailPayload) => Promise<{ data?: unknown; error: unknown }>;
};

export type ContactDeliveryResult =
  | { ok: true }
  | {
      ok: false;
      stage: 'configuration' | 'inquiry' | 'confirmation';
      reason: 'not-configured' | 'timeout' | 'provider';
    };

export const buildContactEmailPayloads = async (
  submission: ValidatedContactSubmission,
  env: NodeJS.ProcessEnv = process.env,
): Promise<{ inquiry: ContactEmailPayload; confirmation: ContactEmailPayload }> => {
  const copy = await getEmailConfirmationCopy(submission.locale);
  const from = getFromAddress(env);
  const logoUrl = `${getEmailAssetBaseUrl(env)}/images/logo/logo-full-email.png`;
  const confirmationSubject = sanitizeEmailSubjectValue(copy.subject) || copy.subject;

  return {
    inquiry: {
      from,
      to: [EmailAddresses.INFO],
      subject: `New contact form message from ${sanitizeEmailSubjectValue(submission.name)}`,
      replyTo: submission.email,
      react: ContactInquiryEmail({
        logoUrl,
        name: submission.name,
        email: submission.email,
        message: submission.message,
      }),
    },
    confirmation: {
      from,
      to: [submission.email],
      subject: confirmationSubject,
      replyTo: EmailAddresses.INFO,
      react: ContactConfirmationEmail({
        body: copy.body,
        greeting: copy.greeting,
        heading: copy.heading,
        logoUrl,
        outro: copy.outro,
        preview: copy.preview,
        signature: copy.signature,
      }),
    },
  };
};

const createResendClient = (apiKey: string): ContactEmailClient => {
  const resend = new Resend(apiKey);

  return {
    send: (payload) =>
      resend.emails.send({
        from: payload.from,
        to: [...payload.to],
        subject: payload.subject,
        replyTo: payload.replyTo,
        react: payload.react,
      }),
  };
};

const sendPayload = async (
  client: ContactEmailClient,
  payload: ContactEmailPayload,
  timeoutMs: number,
): Promise<{ ok: true } | { ok: false; reason: 'timeout' | 'provider' }> => {
  let timer: ReturnType<typeof setTimeout> | undefined;
  const operation = client
    .send({
      from: payload.from,
      to: payload.to,
      subject: payload.subject,
      replyTo: payload.replyTo,
      react: payload.react,
    })
    .then(
      (result) => result,
      () => ({ error: true }),
    );

  const timeout = new Promise<{ error: typeof DELIVERY_TIMEOUT }>((resolve) => {
    timer = setTimeout(() => resolve({ error: DELIVERY_TIMEOUT }), timeoutMs);
  });

  try {
    const result = await Promise.race([operation, timeout]);
    if (result.error === DELIVERY_TIMEOUT) {
      return { ok: false, reason: 'timeout' };
    }

    if (result.error != null || !isRecord(result.data)) {
      return { ok: false, reason: 'provider' };
    }

    return { ok: true };
  } finally {
    if (timer) {
      clearTimeout(timer);
    }
  }
};

export const deliverContactEmails = async (
  submission: ValidatedContactSubmission,
  options?: {
    env?: NodeJS.ProcessEnv;
    client?: ContactEmailClient;
    timeoutMs?: number;
  },
): Promise<ContactDeliveryResult> => {
  const env = options?.env ?? process.env;
  const timeoutMs = options?.timeoutMs ?? CONTACT_EMAIL_TIMEOUT_MS;
  let client = options?.client;

  if (!client) {
    const apiKey = env.RESEND_API_KEY?.trim();
    if (!apiKey) {
      return { ok: false, stage: 'configuration', reason: 'not-configured' };
    }

    client = createResendClient(apiKey);
  }
  const payloads = await buildContactEmailPayloads(submission, env);

  const inquiry = await sendPayload(client, payloads.inquiry, timeoutMs);
  if (!inquiry.ok) {
    return { ok: false, stage: 'inquiry', reason: inquiry.reason };
  }

  const confirmation = await sendPayload(client, payloads.confirmation, timeoutMs);
  if (!confirmation.ok) {
    return { ok: false, stage: 'confirmation', reason: confirmation.reason };
  }

  return { ok: true };
};
