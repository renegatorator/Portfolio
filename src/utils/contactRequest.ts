import { EMAIL_PATTERN } from '@/constants/formRules';
import { DEFAULT_LOCALE, Locale, SUPPORTED_LOCALES } from '@/constants/locales';

export const ContactFieldLimits = {
  NAME: 100,
  EMAIL: 254,
  MESSAGE: 5000,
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
};

export type ContactRequestValidation =
  | { ok: true; submission: ValidatedContactSubmission; captchaToken: string }
  | { ok: false; problem: ContactRequestProblem };

const EMAIL_HEADER_RISK = /[\u0000-\u001f\u007f\u2028\u2029<>]/;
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

  if (!EMAIL_PATTERN.test(email) || EMAIL_HEADER_RISK.test(email)) {
    return { ok: false, problem: ContactRequestProblems.EMAIL };
  }

  const locale = parseStrictLocale(input.body.locale);
  if (!locale) {
    return { ok: false, problem: ContactRequestProblems.LOCALE };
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
    submission: { name, email, message, locale },
    captchaToken: input.body.captchaToken,
  };
};
