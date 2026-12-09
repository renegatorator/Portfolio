import type { NextApiRequest, NextApiResponse } from 'next';

import { ApiResult } from '@/types/api';
import type { ContactDeliveryResult } from '@/utils/contactDelivery';
import { deliverContactEmails } from '@/utils/contactDelivery';
import {
  ContactRequestProblem,
  ContactRequestProblems,
  validateContactRequest,
} from '@/utils/contactRequest';
import type { RecaptchaVerificationResult } from '@/utils/recaptchaVerify';
import { verifyRecaptchaToken } from '@/utils/recaptchaVerify';

export const GENERIC_CONTACT_FAILURE_MESSAGE =
  'Unable to send your message right now. Please try again.';

const validationResponses: Record<ContactRequestProblem, { status: number; message: string }> = {
  [ContactRequestProblems.CONTENT_TYPE]: {
    status: 415,
    message: 'Content-Type must be application/json.',
  },
  [ContactRequestProblems.BODY]: { status: 400, message: 'Invalid request body.' },
  [ContactRequestProblems.FIELDS]: { status: 400, message: 'Missing required fields.' },
  [ContactRequestProblems.LENGTH]: {
    status: 400,
    message: 'One or more fields exceed the allowed length.',
  },
  [ContactRequestProblems.EMAIL]: { status: 400, message: 'Invalid email format.' },
  [ContactRequestProblems.LOCALE]: { status: 400, message: 'Invalid locale.' },
  [ContactRequestProblems.TOKEN_MISSING]: { status: 400, message: 'Missing CAPTCHA token.' },
  [ContactRequestProblems.TOKEN_MALFORMED]: { status: 400, message: 'Invalid CAPTCHA token.' },
};

const captchaClientRejectionReasons = new Set<string>([
  'captcha-rejected',
  'captcha-action',
  'captcha-hostname',
  'captcha-score',
]);

export type ContactLogReason =
  | ContactRequestProblem
  | 'captcha-not-configured'
  | 'captcha-allowlist-empty'
  | 'captcha-token-malformed'
  | 'captcha-provider'
  | 'captcha-timeout'
  | 'captcha-rejected'
  | 'captcha-action'
  | 'captcha-hostname'
  | 'captcha-score'
  | 'email-not-configured'
  | 'email-inquiry-timeout'
  | 'email-inquiry-provider'
  | 'email-confirmation-timeout'
  | 'email-confirmation-provider';

export type ContactSendDependencies = {
  verifyCaptcha: (token: string) => Promise<RecaptchaVerificationResult>;
  deliverContact: (
    submission: Parameters<typeof deliverContactEmails>[0],
  ) => Promise<ContactDeliveryResult>;
  logFailure: (reason: ContactLogReason) => void;
};

type ContactResponse = {
  setHeader: (name: string, value: string) => void;
  status: (statusCode: number) => { json: (body: ApiResult) => void };
};

const defaultLogFailure = (reason: ContactLogReason) => {
  console.error('contact_send_failed', reason);
};

const sendFailure = (
  res: ContactResponse,
  status: number,
  message: string,
  reason: ContactLogReason,
  logFailure: (reason: ContactLogReason) => void,
) => {
  logFailure(reason);
  res.status(status).json({ success: false, message });
};

const deliveryLogReason = (
  result: Extract<ContactDeliveryResult, { ok: false }>,
): ContactLogReason => {
  if (result.reason === 'not-configured') {
    return 'email-not-configured';
  }

  if (result.stage === 'confirmation') {
    return result.reason === 'timeout'
      ? 'email-confirmation-timeout'
      : 'email-confirmation-provider';
  }

  return result.reason === 'timeout' ? 'email-inquiry-timeout' : 'email-inquiry-provider';
};

const captchaFailureStatus = (reason: ContactLogReason): number => {
  if (reason === 'captcha-token-malformed') {
    return 400;
  }

  if (captchaClientRejectionReasons.has(reason)) {
    return 403;
  }

  return 503;
};

export const createContactHandler = (dependencies?: Partial<ContactSendDependencies>) => {
  const verifyCaptcha = dependencies?.verifyCaptcha ?? verifyRecaptchaToken;
  const deliverContact = dependencies?.deliverContact ?? deliverContactEmails;
  const logFailure = dependencies?.logFailure ?? defaultLogFailure;

  return async (req: Pick<NextApiRequest, 'method' | 'headers' | 'body'>, res: ContactResponse) => {
    if (req.method !== 'POST') {
      res.setHeader('Allow', 'POST');
      res.status(405).json({ success: false, message: 'Method not allowed.' });
      return;
    }

    const validation = validateContactRequest({
      contentType: req.headers['content-type'],
      body: req.body,
    });

    if (!validation.ok) {
      const response = validationResponses[validation.problem];
      if (validation.problem === ContactRequestProblems.CONTENT_TYPE) {
        res.setHeader('Accept', 'application/json');
      }
      sendFailure(res, response.status, response.message, validation.problem, logFailure);
      return;
    }

    const captcha = await verifyCaptcha(validation.captchaToken);
    if (!captcha.ok) {
      const message =
        captcha.reason === 'captcha-token-malformed'
          ? validationResponses[ContactRequestProblems.TOKEN_MALFORMED].message
          : GENERIC_CONTACT_FAILURE_MESSAGE;
      sendFailure(res, captchaFailureStatus(captcha.reason), message, captcha.reason, logFailure);
      return;
    }

    // P1-04 applies durable limits and idempotency here, before either email is sent.
    const delivery = await deliverContact(validation.submission);
    if (!delivery.ok) {
      const status = delivery.reason === 'not-configured' ? 503 : 502;
      sendFailure(
        res,
        status,
        GENERIC_CONTACT_FAILURE_MESSAGE,
        deliveryLogReason(delivery),
        logFailure,
      );
      return;
    }

    res.status(200).json({ success: true });
  };
};

const contactHandler = createContactHandler();

const handler = (req: NextApiRequest, res: NextApiResponse<ApiResult>) => contactHandler(req, res);

export const config = {
  api: {
    bodyParser: {
      sizeLimit: '64kb',
    },
  },
};

export default handler;
