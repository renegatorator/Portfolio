export const Routes = {
  LANDING_PAGE: '/',
  SERVICES: '/services',
  PROJECTS: '/projects',
  CONTACT: '/contact',
  PRIVACY: '/privacy',
  LEGAL_NOTICE: '/legal-notice',
  TERMS: '/terms',
} as const;

// German legal notice keeps the Impressum slug. Other locales use /legal-notice.
export const legalNoticePath = (locale: string): string =>
  locale === 'de' ? '/impressum' : Routes.LEGAL_NOTICE;

export type Route = (typeof Routes)[keyof typeof Routes];
