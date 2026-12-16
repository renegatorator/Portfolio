import type { ReactElement } from 'react';
import { Resend } from 'resend';

import { inquirySubjectLabels } from '@/constants/inquiryTopics';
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

export type ContactEmailSendOptions = {
  idempotencyKey: string;
};

export type ContactEmailClient = {
  send: (
    payload: ContactEmailPayload,
    options: ContactEmailSendOptions,
  ) => Promise<{ data?: unknown; error: unknown }>;
};

export const ContactDeliveryStatuses = {
  SENT: 'sent',
  FAILED: 'failed',
  UNCERTAIN: 'uncertain',
  SKIPPED: 'skipped',
} as const;

export type ContactDeliveryStatus =
  (typeof ContactDeliveryStatuses)[keyof typeof ContactDeliveryStatuses];

export type ContactDeliveryReport = {
  inquiry: ContactDeliveryStatus;
  confirmation: ContactDeliveryStatus;
};

export const hasContactEmailTransport = (env: NodeJS.ProcessEnv = process.env): boolean =>
  Boolean(env.RESEND_API_KEY?.trim());

export const buildContactEmailPayloads = async (
  submission: ValidatedContactSubmission,
  env: NodeJS.ProcessEnv = process.env,
): Promise<{ inquiry: ContactEmailPayload; confirmation: ContactEmailPayload }> => {
  const copy = await getEmailConfirmationCopy(submission.locale);
  const from = getFromAddress(env);
  const logoUrl = `${getEmailAssetBaseUrl(env)}/images/logo/logo-full-email.png`;
  const confirmationSubject = sanitizeEmailSubjectValue(copy.subject) || copy.subject;
  const inquirySubject = submission.topic
    ? `New inquiry — ${inquirySubjectLabels[submission.topic]}`
    : `New contact form message from ${sanitizeEmailSubjectValue(submission.name)}`;

  return {
    inquiry: {
      from,
      to: [EmailAddresses.INFO],
      subject: inquirySubject,
      replyTo: submission.email,
      react: ContactInquiryEmail({
        logoUrl,
        name: submission.name,
        email: submission.email,
        message: submission.message,
        topicLabel: submission.topic ? inquirySubjectLabels[submission.topic] : undefined,
        website: submission.website,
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
    send: (payload, options) =>
      resend.emails.send(
        {
          from: payload.from,
          to: [...payload.to],
          subject: payload.subject,
          replyTo: payload.replyTo,
          react: payload.react,
        },
        { idempotencyKey: options.idempotencyKey },
      ),
  };
};

const providerStatus = (error: unknown): ContactDeliveryStatus => {
  if (!isRecord(error) || typeof error.name !== 'string') {
    return ContactDeliveryStatuses.FAILED;
  }

  if (
    error.name === 'concurrent_idempotent_requests' ||
    error.name === 'invalid_idempotent_request'
  ) {
    return ContactDeliveryStatuses.UNCERTAIN;
  }

  return ContactDeliveryStatuses.FAILED;
};

const sendPayload = async (
  client: ContactEmailClient,
  payload: ContactEmailPayload,
  idempotencyKey: string,
  timeoutMs: number,
): Promise<ContactDeliveryStatus> => {
  if (!idempotencyKey) {
    return ContactDeliveryStatuses.FAILED;
  }

  let timer: ReturnType<typeof setTimeout> | undefined;
  const operation = client
    .send(
      {
        from: payload.from,
        to: payload.to,
        subject: payload.subject,
        replyTo: payload.replyTo,
        react: payload.react,
      },
      { idempotencyKey },
    )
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
      return ContactDeliveryStatuses.UNCERTAIN;
    }

    if (result.error != null || !isRecord(result.data)) {
      return providerStatus(result.error);
    }

    return ContactDeliveryStatuses.SENT;
  } finally {
    if (timer) {
      clearTimeout(timer);
    }
  }
};

export const deliverContactEmails = async (
  submission: ValidatedContactSubmission,
  options: {
    inquiryKey: string;
    confirmationKey: string;
    sendInquiry: boolean;
    sendConfirmation: boolean;
    env?: NodeJS.ProcessEnv;
    client?: ContactEmailClient;
    timeoutMs?: number;
  },
): Promise<ContactDeliveryReport> => {
  const env = options.env ?? process.env;
  const timeoutMs = options.timeoutMs ?? CONTACT_EMAIL_TIMEOUT_MS;
  let client = options.client;

  if (!client) {
    const apiKey = env.RESEND_API_KEY?.trim();
    if (!apiKey) {
      return {
        inquiry: options.sendInquiry
          ? ContactDeliveryStatuses.FAILED
          : ContactDeliveryStatuses.SKIPPED,
        confirmation: options.sendConfirmation
          ? ContactDeliveryStatuses.FAILED
          : ContactDeliveryStatuses.SKIPPED,
      };
    }

    client = createResendClient(apiKey);
  }

  const payloads = await buildContactEmailPayloads(submission, env);
  const inquiry = options.sendInquiry
    ? await sendPayload(client, payloads.inquiry, options.inquiryKey, timeoutMs)
    : ContactDeliveryStatuses.SKIPPED;

  if (options.sendInquiry && inquiry !== ContactDeliveryStatuses.SENT) {
    return { inquiry, confirmation: ContactDeliveryStatuses.SKIPPED };
  }

  if (!options.sendConfirmation) {
    return { inquiry: ContactDeliveryStatuses.SENT, confirmation: ContactDeliveryStatuses.SKIPPED };
  }

  const confirmation = await sendPayload(
    client,
    payloads.confirmation,
    options.confirmationKey,
    timeoutMs,
  );
  return {
    inquiry: options.sendInquiry ? inquiry : ContactDeliveryStatuses.SENT,
    confirmation,
  };
};
