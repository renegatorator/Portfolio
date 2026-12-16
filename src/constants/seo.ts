import { DEFAULT_LOCALE, Locale } from '@/constants/locales';
import { legalNoticePath, Routes } from '@/constants/routes';

export const OG_LOCALE: Record<Locale, string> = {
  en: 'en_US',
  sl: 'sl_SI',
  de: 'de_DE',
};

export const OG_IMAGE_PATH = '/og-image.jpg';
export const OG_IMAGE_WIDTH = '1200';
export const OG_IMAGE_HEIGHT = '630';
export const OG_IMAGE_TYPE = 'image/jpeg';

export const PROFILE_IMAGE_PATH = '/images/rene-profile.jpg';

// Build a locale-prefixed absolute URL. The default locale is served unprefixed
// (mirrors the Next.js i18n routing + the canonical redirect middleware).
export const buildLocalisedUrl = (baseUrl: string, locale: Locale, routePath: string): string => {
  const localPath = routePath === Routes.LEGAL_NOTICE ? legalNoticePath(locale) : routePath;
  if (locale === DEFAULT_LOCALE) return `${baseUrl}${localPath}`;
  const path = localPath === '/' ? '' : localPath;
  return `${baseUrl}/${locale}${path}`;
};

export type ServiceOfferSchema = {
  name: string;
  price: number;
};

export const buildProfessionalServiceSchema = (input: {
  pageUrl: string;
  name: string;
  description: string;
  email: string;
  offers: ServiceOfferSchema[];
}) => ({
  '@context': 'https://schema.org',
  '@type': 'ProfessionalService',
  name: input.name,
  url: input.pageUrl,
  description: input.description,
  email: `mailto:${input.email}`,
  areaServed: ['Slovenia', 'European Union', 'United States'],
  hasOfferCatalog: {
    '@type': 'OfferCatalog',
    name: input.name,
    itemListElement: input.offers.map((offer) => ({
      '@type': 'Offer',
      name: offer.name,
      price: offer.price,
      priceCurrency: 'EUR',
    })),
  },
});

export const buildProfilePageSchema = (pageUrl: string, personName: string) => ({
  '@context': 'https://schema.org',
  '@type': 'ProfilePage',
  url: pageUrl,
  mainEntity: {
    '@type': 'Person',
    name: personName,
  },
});
