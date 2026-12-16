import type { NextApiRequest, NextApiResponse } from 'next';

import {
  type ContactAbuseControl,
  type ContactAbuseFailureReason,
  ContactAbuseFailureReasons,
  createContactAbuseControl,
} from '@/server/contact/contactAbuse';
import type {
  ContactConfirmationState,
  ContactInquiryState,
} from '@/server/contact/contactAbuseScript';
import {
  ContactConfirmationStates,
  ContactInquiryStates,
} from '@/server/contact/contactAbuseScript';
import { ApiResult } from '@/types/api';
import {
  type ContactDeliveryReport,
  type ContactDeliveryStatus,
  ContactDeliveryStatuses,
  deliverContactEmails,
  hasContactEmailTransport,
} from '@/utils/contactDelivery';
import {
  ContactRequestProblem,
  ContactRequestProblems,
  validateContactRequest,
} from '@/utils/contactRequest';
import type { RecaptchaVerificationResult } from '@/utils/recaptchaVerify';
import { verifyRecaptchaToken } from '@/utils/recaptchaVerify';

export const GENERIC_CONTACT_FAILURE_MESSAGE =
  'Unable to send your message right now. Please try again.';

export const RATE_LIMIT_MESSAGE = 'Too many requests. Please try again later.';

export const ContactClientCodes = {
  RATE_LIMITED: 'rate-limited',
} as const;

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
  [ContactRequestProblems.TOPIC]: { status: 400, message: 'Invalid inquiry topic.' },
  [ContactRequestProblems.WEBSITE]: { status: 400, message: 'Invalid website URL.' },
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
  | ContactAbuseFailureReason
  | 'email-inquiry-timeout'
  | 'email-inquiry-provider'
  | 'email-inquiry-uncertain'
  | 'email-confirmation-timeout'
  | 'email-confirmation-provider'
  | 'email-confirmation-uncertain';

export type ContactSendDependencies = {
  verifyCaptcha: (token: string) => Promise<RecaptchaVerificationResult>;
  deliverContact: (
    submission: Parameters<typeof deliverContactEmails>[0],
    options: Parameters<typeof deliverContactEmails>[1],
  ) => Promise<ContactDeliveryReport>;
  abuse: ContactAbuseControl;
  hasEmailTransport: () => boolean;
  logFailure: (reason: ContactLogReason, ref?: string) => void;
};

type ContactResponse = {
  setHeader: (name: string, value: string) => void;
  status: (statusCode: number) => { json: (body: ApiResult & { code?: string }) => void };
};

const defaultLogFailure = (reason: ContactLogReason, ref?: string) => {
  if (ref) {
    console.error('contact_send_failed', reason, ref);
    return;
  }

  console.error('contact_send_failed', reason);
};

const sendFailure = (
  res: ContactResponse,
  status: number,
  message: string,
  reason: ContactLogReason,
  logFailure: ContactSendDependencies['logFailure'],
  ref?: string,
  code?: string,
) => {
  logFailure(reason, ref);
  res.status(status).json(code ? { success: false, message, code } : { success: false, message });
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

const abuseStatus = (
  reason: ContactAbuseFailureReason,
): { status: number; message: string; code?: string } => {
  if (reason === ContactAbuseFailureReasons.RATE_LIMITED) {
    return { status: 429, message: RATE_LIMIT_MESSAGE, code: ContactClientCodes.RATE_LIMITED };
  }

  return { status: 503, message: GENERIC_CONTACT_FAILURE_MESSAGE };
};

const inquiryDeliveryState = (status: ContactDeliveryStatus): ContactInquiryState => {
  if (status === ContactDeliveryStatuses.SENT) {
    return ContactInquiryStates.SENT;
  }

  if (status === ContactDeliveryStatuses.FAILED) {
    return ContactInquiryStates.FAILED;
  }

  if (status === ContactDeliveryStatuses.UNCERTAIN) {
    return ContactInquiryStates.UNCERTAIN;
  }

  return ContactInquiryStates.PENDING;
};

const confirmationDeliveryState = (status: ContactDeliveryStatus): ContactConfirmationState => {
  if (status === ContactDeliveryStatuses.SENT) {
    return ContactConfirmationStates.SENT;
  }

  if (status === ContactDeliveryStatuses.FAILED) {
    return ContactConfirmationStates.FAILED;
  }

  if (status === ContactDeliveryStatuses.UNCERTAIN) {
    return ContactConfirmationStates.UNCERTAIN;
  }

  return ContactConfirmationStates.PENDING;
};

const inquiryFailureReason = (status: ContactDeliveryStatus): ContactLogReason => {
  if (status === ContactDeliveryStatuses.UNCERTAIN) {
    return 'email-inquiry-uncertain';
  }

  if (status === ContactDeliveryStatuses.FAILED) {
    return 'email-inquiry-provider';
  }

  return 'email-inquiry-timeout';
};

const confirmationFailureReason = (status: ContactDeliveryStatus): ContactLogReason => {
  if (status === ContactDeliveryStatuses.UNCERTAIN) {
    return 'email-confirmation-uncertain';
  }

  return 'email-confirmation-provider';
};

export const createContactHandler = (dependencies?: Partial<ContactSendDependencies>) => {
  const verifyCaptcha = dependencies?.verifyCaptcha ?? verifyRecaptchaToken;
  const deliverContact = dependencies?.deliverContact ?? deliverContactEmails;
  const abuse = dependencies?.abuse ?? createContactAbuseControl();
  const hasEmailTransport = dependencies?.hasEmailTransport ?? (() => hasContactEmailTransport());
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

    if (!hasEmailTransport()) {
      sendFailure(res, 503, GENERIC_CONTACT_FAILURE_MESSAGE, 'email-not-configured', logFailure);
      return;
    }

    const reserved = await abuse.reserveRequest(req.headers);
    if (!reserved.ok) {
      const response = abuseStatus(reserved.reason);
      sendFailure(
        res,
        response.status,
        response.message,
        reserved.reason,
        logFailure,
        undefined,
        response.code,
      );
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

    const decision = await abuse.authorizeEmail(validation.submission);
    if (!decision.ok) {
      const response = abuseStatus(decision.reason);
      sendFailure(
        res,
        response.status,
        response.message,
        decision.reason,
        logFailure,
        undefined,
        response.code,
      );
      return;
    }

    if (decision.outcome === 'complete') {
      res.status(200).json({ success: true });
      return;
    }

    const { permit } = decision;
    const submission = { ...validation.submission, locale: permit.locale };
    let delivery: ContactDeliveryReport;
    try {
      delivery = await deliverContact(submission, {
        confirmationKey: permit.confirmationKey,
        inquiryKey: permit.inquiryKey,
        sendConfirmation: permit.sendConfirmation,
        sendInquiry: permit.sendInquiry,
      });
    } catch {
      delivery = {
        inquiry: permit.sendInquiry
          ? ContactDeliveryStatuses.UNCERTAIN
          : ContactDeliveryStatuses.SKIPPED,
        confirmation: ContactDeliveryStatuses.SKIPPED,
      };
    }

    const inquiryState = permit.sendInquiry
      ? inquiryDeliveryState(delivery.inquiry)
      : ContactInquiryStates.SENT;
    const confirmationState = permit.sendConfirmation
      ? confirmationDeliveryState(delivery.confirmation)
      : permit.confirmation;

    await abuse.recordDelivery({
      claimToken: permit.claimToken,
      confirmation: confirmationState,
      inquiry: inquiryState,
      submissionHash: permit.submissionHash,
    });

    if (inquiryState !== ContactInquiryStates.SENT) {
      sendFailure(
        res,
        502,
        GENERIC_CONTACT_FAILURE_MESSAGE,
        inquiryFailureReason(delivery.inquiry),
        logFailure,
        permit.submissionHash.slice(0, 12),
      );
      return;
    }

    if (
      permit.sendConfirmation &&
      confirmationState !== ContactConfirmationStates.SENT &&
      confirmationState !== ContactConfirmationStates.SUPPRESSED
    ) {
      logFailure(
        confirmationFailureReason(delivery.confirmation),
        permit.submissionHash.slice(0, 12),
      );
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
