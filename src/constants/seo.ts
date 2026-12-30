import { DEFAULT_LOCALE, Locale, SUPPORTED_LOCALES } from '@/constants/locales';
import { reneKrajnc } from '@/constants/rene';
import { legalNoticePath, Routes } from '@/constants/routes';

export const OG_LOCALE: Record<Locale, string> = {
  en: 'en_US',
  sl: 'sl_SI',
  de: 'de_DE',
};

export const OG_IMAGE_PATH = '/social/rene-krajnc-v3.jpg';
export const OG_IMAGE_WIDTH = '1200';
export const OG_IMAGE_HEIGHT = '630';
export const OG_IMAGE_TYPE = 'image/jpeg';

export const PROFILE_IMAGE_PATH = '/images/rene-profile.jpg';

/** Preferred Google Search site name. Keep this identical to og:site_name. */
export const SITE_NAME = reneKrajnc;

/**
 * Optional backups for Google's site-name system, preferred first.
 * The bare domain is last so Google can fall back without inventing another label.
 */
export const SITE_NAME_ALTERNATES = ['RK', 'renekrajnc.com'] as const;

// Build a locale-prefixed absolute URL. The default locale is served unprefixed
// (mirrors the Next.js i18n routing + the canonical redirect middleware).
export const buildLocalisedUrl = (baseUrl: string, locale: Locale, routePath: string): string => {
  const localPath = routePath === Routes.LEGAL_NOTICE ? legalNoticePath(locale) : routePath;
  if (locale === DEFAULT_LOCALE) return `${baseUrl}${localPath}`;
  const path = localPath === '/' ? '' : localPath;
  return `${baseUrl}/${locale}${path}`;
};

/** Domain-level home URL Google expects for WebSite.url (trailing slash). */
export const siteHomeUrl = (baseUrl: string): string => {
  const trimmed = baseUrl.replace(/\/+$/, '');
  return `${trimmed}/`;
};

export const personId = (baseUrl: string): string => `${baseUrl.replace(/\/+$/, '')}/#person`;

export const websiteId = (baseUrl: string): string => `${baseUrl.replace(/\/+$/, '')}/#website`;

export const buildWebsiteSchema = (baseUrl: string) => ({
  '@context': 'https://schema.org',
  '@type': 'WebSite',
  '@id': websiteId(baseUrl),
  name: SITE_NAME,
  alternateName: [...SITE_NAME_ALTERNATES],
  url: siteHomeUrl(baseUrl),
  inLanguage: [...SUPPORTED_LOCALES],
  publisher: { '@id': personId(baseUrl) },
});

export const buildServiceSchema = (input: {
  pageUrl: string;
  providerId: string;
  name: string;
  description: string;
}) => ({
  '@context': 'https://schema.org',
  '@type': 'Service',
  '@id': `${input.pageUrl}#services`,
  name: input.name,
  url: input.pageUrl,
  description: input.description,
  provider: { '@id': input.providerId },
});

export const buildProfilePageSchema = (pageUrl: string, entityId: string) => ({
  '@context': 'https://schema.org',
  '@type': 'ProfilePage',
  url: pageUrl,
  mainEntity: { '@id': entityId },
});
