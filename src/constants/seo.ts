import { DEFAULT_LOCALE, Locale } from '@/constants/locales';
import { legalNoticePath, Routes } from '@/constants/routes';

export const OG_LOCALE: Record<Locale, string> = {
  en: 'en_US',
  sl: 'sl_SI',
  de: 'de_DE',
};

export const OG_IMAGE_PATH = '/social/rene-krajnc-v2.jpg';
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

export const personId = (baseUrl: string): string => `${baseUrl}/#person`;

export const websiteId = (baseUrl: string): string => `${baseUrl}/#website`;

export type PricedServiceOffer = {
  name: string;
  price: number;
  priceCurrency: 'EUR' | 'USD';
};

export type NamedService = {
  name: string;
};

export const buildServiceCatalogSchema = (input: {
  pageUrl: string;
  providerId: string;
  name: string;
  description: string;
  pricedOffers: PricedServiceOffer[];
  unpricedServices: NamedService[];
}) => ({
  '@context': 'https://schema.org',
  '@type': 'Service',
  '@id': `${input.pageUrl}#services`,
  name: input.name,
  url: input.pageUrl,
  description: input.description,
  provider: { '@id': input.providerId },
  hasOfferCatalog: {
    '@type': 'OfferCatalog',
    name: input.name,
    itemListElement: [
      ...input.pricedOffers.map((offer) => ({
        '@type': 'Offer',
        name: offer.name,
        price: offer.price,
        priceCurrency: offer.priceCurrency,
      })),
      ...input.unpricedServices.map((service) => ({
        '@type': 'Service',
        name: service.name,
      })),
    ],
  },
});

export const buildProfilePageSchema = (pageUrl: string, entityId: string) => ({
  '@context': 'https://schema.org',
  '@type': 'ProfilePage',
  url: pageUrl,
  mainEntity: { '@id': entityId },
});
