import { createHmac, randomUUID } from 'node:crypto';

import { isSingleContactEmail } from '@/constants/formRules';
import type { Locale } from '@/constants/locales';
import type { ContactAbuseEnvironment } from '@/server/contact/contactAbuseConfig';
import type { ValidatedContactSubmission } from '@/utils/contactRequest';

export type ContactHeaders = Record<string, string | string[] | undefined>;

export type ContactFingerprints = {
  contentHash: string;
  recipientHash: string;
  inquiryKey: string;
  confirmationKey: (locale: Locale) => string;
};

const DEVELOPMENT_SOURCE = 'local-development';

const keyedHash = (secret: string, value: string): string =>
  createHmac('sha256', secret).update(value, 'utf8').digest('hex');

const readHeader = (headers: ContactHeaders, name: string): string | null => {
  const value = headers[name] ?? headers[name.toLowerCase()];
  const first = Array.isArray(value) ? value[0] : value;
  if (typeof first !== 'string') {
    return null;
  }

  const trimmed = first.trim();
  return trimmed || null;
};

const normalizeIpv4 = (value: string): string | null => {
  const parts = value.split('.');
  if (parts.length !== 4) {
    return null;
  }

  const numbers = parts.map((part) => {
    if (!/^\d{1,3}$/.test(part)) {
      return -1;
    }

    const parsed = Number(part);
    return parsed > 255 ? -1 : parsed;
  });

  if (numbers.some((part) => part < 0)) {
    return null;
  }

  return numbers.join('.');
};

const parseIpv6Groups = (value: string): string[] | null => {
  if (!value) {
    return [];
  }

  const pieces = value.split(':');
  if (pieces.some((piece) => !/^[0-9a-f]{1,4}$/.test(piece))) {
    return null;
  }

  return pieces.map((piece) => piece.padStart(4, '0'));
};

const normalizeIpv6 = (value: string): string | null => {
  if (value.includes(':::')) {
    return null;
  }

  const halves = value.split('::');
  if (halves.length > 2) {
    return null;
  }

  if (halves.length === 1) {
    const groups = parseIpv6Groups(halves[0] ?? '');
    return groups && groups.length === 8 ? groups.join(':') : null;
  }

  const left = parseIpv6Groups(halves[0] ?? '');
  const right = parseIpv6Groups(halves[1] ?? '');
  if (!left || !right) {
    return null;
  }

  const missing = 8 - left.length - right.length;
  if (missing < 1) {
    return null;
  }

  return [...left, ...Array.from({ length: missing }, () => '0000'), ...right].join(':');
};

export const normalizeContactIp = (value: string): string | null => {
  const withoutZone = value.trim().toLowerCase().split('%')[0] ?? '';
  if (!withoutZone) {
    return null;
  }

  const mapped = withoutZone.match(/(?:^|:)ffff:(\d{1,3}(?:\.\d{1,3}){3})$/);
  if (
    mapped?.[1] &&
    (withoutZone.startsWith('::ffff:') || withoutZone.startsWith('0:0:0:0:0:ffff:'))
  ) {
    return normalizeIpv4(mapped[1]);
  }

  if (withoutZone.includes(':')) {
    return normalizeIpv6(withoutZone);
  }

  return normalizeIpv4(withoutZone);
};

export const resolveContactSource = (
  headers: ContactHeaders,
  environment: ContactAbuseEnvironment,
): string | null => {
  const realIp = readHeader(headers, 'x-real-ip');
  if (realIp) {
    return normalizeContactIp(realIp);
  }

  const forwarded = readHeader(headers, 'x-forwarded-for');
  if (forwarded) {
    return normalizeContactIp(forwarded.split(',')[0] ?? '');
  }

  return environment === 'development' ? DEVELOPMENT_SOURCE : null;
};

export const normalizeContactEmail = (email: string): string | null => {
  const trimmed = email.trim().normalize('NFC');
  if (!isSingleContactEmail(trimmed)) {
    return null;
  }

  const at = trimmed.lastIndexOf('@');
  return `${trimmed.slice(0, at)}@${trimmed.slice(at + 1).toLowerCase()}`;
};

export const createContactFingerprints = (
  secret: string,
  environment: ContactAbuseEnvironment,
  submission: ValidatedContactSubmission,
): ContactFingerprints | null => {
  const email = normalizeContactEmail(submission.email);
  if (!email) {
    return null;
  }

  let contentMaterial = `content\n${environment}\n${submission.name}\n${email}\n${submission.message}`;
  if (submission.topic) {
    contentMaterial += `\ntopic:${submission.topic}`;
  }
  if (submission.website) {
    contentMaterial += `\nwebsite:${submission.website}`;
  }

  const contentHash = keyedHash(secret, contentMaterial);
  const recipientHash = keyedHash(secret, `recipient\n${environment}\n${email}`);

  return {
    contentHash,
    recipientHash,
    inquiryKey: keyedHash(secret, `inquiry\n${environment}\n${recipientHash}\n${contentHash}`),
    confirmationKey: (locale) =>
      keyedHash(
        secret,
        `confirmation\n${environment}\n${recipientHash}\n${contentHash}\n${locale}`,
      ),
  };
};

export const hashContactIp = (
  secret: string,
  environment: ContactAbuseEnvironment,
  source: string,
): string => keyedHash(secret, `ip\n${environment}\n${source}`);

export const createAbuseId = (): string => randomUUID();
