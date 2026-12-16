import { formatListedPrice } from '@/constants/publicPrices';

// Agreed price lists, including amounts that stay off the public page.
// The sales UI imports only the three specialist reviews from publicPrices.ts.
// Dollar amounts are a separate fixed list. They are not converted live.
export const serviceListPricesEur = {
  healthCheck: 390,
  healthCheckIntro: 290,
  accessibilityAudit: 1490,
  coreWebVitalsAudit: 690,
  nextJsAssessment: 790,
  nextMigrationFrom: 3900,
  fixSprint: 1440,
  careMonthly: 1080,
  careExtended: 1980,
  accessibilityBundle: 2690,
  coreWebVitalsBundle: 1990,
  localization: 990,
  refactoringHourly: 90,
  technicalSeo: 490,
} as const;

export const serviceListPricesUsd = {
  healthCheck: 450,
  healthCheckIntro: 350,
  accessibilityAudit: 1690,
  coreWebVitalsAudit: 790,
  nextJsAssessment: 890,
  nextMigrationFrom: 4400,
  fixSprint: 1680,
  careMonthly: 1260,
  careExtended: 2300,
  accessibilityBundle: 3050,
  coreWebVitalsBundle: 2300,
  localization: 1150,
  refactoringHourly: 105,
  technicalSeo: 560,
} as const;

export type ServicePriceKey = keyof typeof serviceListPricesEur;

// Kept for the existing price-config test. These three amounts match the USD list.
export const provisionalDollarPrices = {
  accessibilityBundle: serviceListPricesUsd.accessibilityBundle,
  coreWebVitalsBundle: serviceListPricesUsd.coreWebVitalsBundle,
  nextMigrationFrom: serviceListPricesUsd.nextMigrationFrom,
} as const;

export type ProvisionalDollarPrice = keyof typeof provisionalDollarPrices;

export type { DisplayCurrency } from '@/constants/publicPrices';
export { formatListedPrice } from '@/constants/publicPrices';

export const formatProvisionalDollar = (locale: string, amount: number): string =>
  formatListedPrice(locale, 'USD', amount);
