import { readFile } from 'node:fs/promises';
import path from 'node:path';

import { isSingleContactEmail } from '@/constants/formRules';
import { DEFAULT_LOCALE, Locale, SUPPORTED_LOCALES } from '@/constants/locales';
import { EmailAddresses } from '@/constants/rene';
import { SITE_URL } from '@/constants/site';

export type EmailConfirmationCopy = {
  subject: string;
  preview: string;
  heading: string;
  greeting: string;
  body: string;
  outro: string;
  signature: string;
};

type EmailLocaleSchema = {
  contact?: {
    emailConfirmation?: Partial<EmailConfirmationCopy>;
  };
};

const FALLBACK_EMAIL_CONFIRMATION_COPY: EmailConfirmationCopy = {
  subject: 'Rene Krajnc - Message received',
  preview: 'Your message has been received.',
  heading: 'Thank you for reaching out',
  greeting: 'Hello,',
  body: 'Thank you for contacting me through my website. I have received your message.',
  outro: 'Best regards,',
  signature: 'Rene Krajnc',
};

export const toFixedConfirmationText = (value: string): string =>
  value
    .replace(/\{\{[^}]*\}\}/g, '')
    .replace(/\s+/g, ' ')
    .trim();

const readFixedCopy = (value: string | undefined, fallback: string): string => {
  const candidate = value ? toFixedConfirmationText(value) : '';
  if (candidate) {
    return candidate;
  }

  return toFixedConfirmationText(fallback) || fallback;
};

const mergeEmailConfirmationCopy = (
  source: Partial<EmailConfirmationCopy> | undefined,
  fallback: EmailConfirmationCopy,
): EmailConfirmationCopy => ({
  subject: readFixedCopy(source?.subject, fallback.subject),
  preview: readFixedCopy(source?.preview, fallback.preview),
  heading: readFixedCopy(source?.heading, fallback.heading),
  greeting: readFixedCopy(source?.greeting, fallback.greeting),
  body: readFixedCopy(source?.body, fallback.body),
  outro: readFixedCopy(source?.outro, fallback.outro),
  signature: readFixedCopy(source?.signature, fallback.signature),
});

const readEmailLocaleSchema = async (locale: Locale): Promise<EmailLocaleSchema | null> => {
  try {
    const localeFilePath = path.join(process.cwd(), 'public', 'locales', locale, 'email.json');
    const localeFile = await readFile(localeFilePath, 'utf-8');
    return JSON.parse(localeFile) as EmailLocaleSchema;
  } catch {
    return null;
  }
};

const getDefaultEmailConfirmationCopy = async (): Promise<EmailConfirmationCopy> => {
  const enLocale = await readEmailLocaleSchema('en');
  return mergeEmailConfirmationCopy(
    enLocale?.contact?.emailConfirmation,
    FALLBACK_EMAIL_CONFIRMATION_COPY,
  );
};

export const getLocale = (locale?: string): Locale => {
  if (!locale) {
    return DEFAULT_LOCALE;
  }

  const normalized = locale.toLowerCase().split('-')[0];

  if ((SUPPORTED_LOCALES as readonly string[]).includes(normalized)) {
    return normalized as Locale;
  }

  return DEFAULT_LOCALE;
};

export const isValidEmail = (email: string) => isSingleContactEmail(email.trim());

export const getEmailAssetBaseUrl = (env: NodeJS.ProcessEnv = process.env) => {
  const configuredBaseUrl = env.EMAIL_ASSET_BASE_URL || env.NEXT_PUBLIC_SITE_URL;

  if (!configuredBaseUrl) {
    return SITE_URL;
  }

  const normalizedUrl = configuredBaseUrl.trim().replace(/\/$/, '');

  if (/localhost|127\.0\.0\.1/i.test(normalizedUrl)) {
    return SITE_URL;
  }

  return normalizedUrl;
};

export const sanitizeEmailSubjectValue = (value: string): string =>
  value
    .replace(/[\u0000-\u001f\u007f\u2028\u2029]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();

export const getFromAddress = (env: NodeJS.ProcessEnv = process.env) => {
  const fallbackName = env.RESEND_FROM_NAME || 'Rene Info';
  const configuredFrom = env.RESEND_FROM_EMAIL?.trim();

  if (!configuredFrom) {
    return `${fallbackName} <${EmailAddresses.INFO}>`;
  }

  if (configuredFrom.includes('<') && configuredFrom.includes('>')) {
    return configuredFrom;
  }

  return `${fallbackName} <${configuredFrom}>`;
};

export const getEmailConfirmationCopy = async (locale: Locale): Promise<EmailConfirmationCopy> => {
  const defaultCopy = await getDefaultEmailConfirmationCopy();
  const localizedLocale = await readEmailLocaleSchema(locale);

  return mergeEmailConfirmationCopy(localizedLocale?.contact?.emailConfirmation, defaultCopy);
};
