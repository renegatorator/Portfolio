import { isSingleContactEmail } from '@/constants/formRules';
import {
  type InquiryTopicId,
  inquiryTopicShowsWebsite,
  readInquiryTopic,
} from '@/constants/inquiryTopics';
import { DEFAULT_LOCALE, Locale, SUPPORTED_LOCALES } from '@/constants/locales';

export const ContactFieldLimits = {
  NAME: 100,
  EMAIL: 254,
  MESSAGE: 5000,
  WEBSITE: 300,
} as const;

export const CaptchaTokenLimits = {
  MIN: 20,
  MAX: 4096,
} as const;

export const ContactRequestProblems = {
  CONTENT_TYPE: 'content-type',
  BODY: 'body',
  FIELDS: 'fields',
  LENGTH: 'length',
  EMAIL: 'email',
  LOCALE: 'locale',
  TOPIC: 'topic',
  WEBSITE: 'website',
  TOKEN_MISSING: 'captcha-token-missing',
  TOKEN_MALFORMED: 'captcha-token-malformed',
} as const;

export type ContactRequestProblem =
  (typeof ContactRequestProblems)[keyof typeof ContactRequestProblems];

export type ValidatedContactSubmission = {
  name: string;
  email: string;
  message: string;
  locale: Locale;
  topic?: InquiryTopicId;
  website?: string;
};

export const isAllowedWebsiteUrl = (value: string): boolean => {
  if (value.length === 0 || value.length > ContactFieldLimits.WEBSITE) {
    return false;
  }

  let url: URL;
  try {
    url = new URL(value);
  } catch {
    return false;
  }

  if (url.username || url.password) {
    return false;
  }

  if (url.protocol !== 'https:' && url.protocol !== 'http:') {
    return false;
  }

  return url.hostname.length > 0 && !url.hostname.includes(' ');
};

export type ContactRequestValidation =
  | { ok: true; submission: ValidatedContactSubmission; captchaToken: string }
  | { ok: false; problem: ContactRequestProblem };

const TOKEN_WHITESPACE_OR_CONTROL = /[\u0000-\u001f\u007f\u2028\u2029\s]/;

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === 'object' && value !== null && !Array.isArray(value);

export const resolveContactLocale = (value: string | undefined): Locale => {
  const base = (value ?? DEFAULT_LOCALE).toLowerCase().split('-')[0] ?? DEFAULT_LOCALE;
  return SUPPORTED_LOCALES.find((locale) => locale === base) ?? DEFAULT_LOCALE;
};

const parseStrictLocale = (value: unknown): Locale | null => {
  if (typeof value !== 'string') {
    return null;
  }

  const normalized = value.trim().toLowerCase();
  return SUPPORTED_LOCALES.find((locale) => locale === normalized) ?? null;
};

export const classifyCaptchaToken = (token: unknown): 'missing' | 'malformed' | 'present' => {
  if (token === undefined || token === null || token === '') {
    return 'missing';
  }

  if (typeof token !== 'string') {
    return 'malformed';
  }

  if (
    token.trim() !== token ||
    token.length < CaptchaTokenLimits.MIN ||
    token.length > CaptchaTokenLimits.MAX ||
    TOKEN_WHITESPACE_OR_CONTROL.test(token)
  ) {
    return 'malformed';
  }

  return 'present';
};

const readMediaType = (contentType: string | string[] | undefined): string | null => {
  if (typeof contentType !== 'string') {
    return null;
  }

  const mediaType = contentType.split(';')[0]?.trim().toLowerCase();
  return mediaType || null;
};

export const validateContactRequest = (input: {
  contentType: string | string[] | undefined;
  body: unknown;
}): ContactRequestValidation => {
  if (readMediaType(input.contentType) !== 'application/json') {
    return { ok: false, problem: ContactRequestProblems.CONTENT_TYPE };
  }

  if (!isRecord(input.body)) {
    return { ok: false, problem: ContactRequestProblems.BODY };
  }

  const name =
    typeof input.body.name === 'string' ? input.body.name.trim().replace(/\u0000/g, '') : '';
  const email = typeof input.body.email === 'string' ? input.body.email.trim() : '';
  const message =
    typeof input.body.message === 'string' ? input.body.message.trim().replace(/\u0000/g, '') : '';
  const visibleName = name.replace(/[\u0000-\u001f\u007f\u2028\u2029]/g, '').trim();

  if (!visibleName || !email || !message) {
    return { ok: false, problem: ContactRequestProblems.FIELDS };
  }

  if (
    name.length > ContactFieldLimits.NAME ||
    email.length > ContactFieldLimits.EMAIL ||
    message.length > ContactFieldLimits.MESSAGE
  ) {
    return { ok: false, problem: ContactRequestProblems.LENGTH };
  }

  if (!isSingleContactEmail(email)) {
    return { ok: false, problem: ContactRequestProblems.EMAIL };
  }

  const locale = parseStrictLocale(input.body.locale);
  if (!locale) {
    return { ok: false, problem: ContactRequestProblems.LOCALE };
  }

  let topic: InquiryTopicId | undefined;
  if (input.body.topic !== undefined && input.body.topic !== null && input.body.topic !== '') {
    const parsedTopic = readInquiryTopic(input.body.topic);
    if (!parsedTopic) {
      return { ok: false, problem: ContactRequestProblems.TOPIC };
    }
    topic = parsedTopic;
  }

  let website: string | undefined;
  if (
    input.body.website !== undefined &&
    input.body.website !== null &&
    input.body.website !== ''
  ) {
    if (typeof input.body.website !== 'string') {
      return { ok: false, problem: ContactRequestProblems.WEBSITE };
    }

    const trimmedWebsite = input.body.website.trim();
    if (trimmedWebsite) {
      if (trimmedWebsite.length > ContactFieldLimits.WEBSITE) {
        return { ok: false, problem: ContactRequestProblems.LENGTH };
      }

      if (!isAllowedWebsiteUrl(trimmedWebsite)) {
        return { ok: false, problem: ContactRequestProblems.WEBSITE };
      }

      if (topic && inquiryTopicShowsWebsite(topic)) {
        website = trimmedWebsite;
      }
    }
  }

  const tokenState = classifyCaptchaToken(input.body.captchaToken);
  if (tokenState === 'missing') {
    return { ok: false, problem: ContactRequestProblems.TOKEN_MISSING };
  }

  if (tokenState !== 'present' || typeof input.body.captchaToken !== 'string') {
    return { ok: false, problem: ContactRequestProblems.TOKEN_MALFORMED };
  }

  return {
    ok: true,
    submission: {
      name,
      email,
      message,
      locale,
      ...(topic ? { topic } : {}),
      ...(website ? { website } : {}),
    },
    captchaToken: input.body.captchaToken,
  };
};
