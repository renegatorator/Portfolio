export const DisplayCurrencies = {
  EUR: 'EUR',
  USD: 'USD',
} as const;

export type DisplayCurrency = (typeof DisplayCurrencies)[keyof typeof DisplayCurrencies];

export const publicReviewPriceKeys = [
  'accessibilityAudit',
  'coreWebVitalsAudit',
  'nextJsAssessment',
] as const;

export type PublicReviewPriceKey = (typeof publicReviewPriceKeys)[number];

// Published fixed lists. Dollar amounts are not a live conversion of the euro list.
export const publicReviewPricesEur: Record<PublicReviewPriceKey, number> = {
  accessibilityAudit: 1490,
  coreWebVitalsAudit: 690,
  nextJsAssessment: 790,
};

export const publicReviewPricesUsd: Record<PublicReviewPriceKey, number> = {
  accessibilityAudit: 1690,
  coreWebVitalsAudit: 790,
  nextJsAssessment: 890,
};

const currencyLocales = {
  en: 'en-US',
  sl: 'sl-SI',
  de: 'de-DE',
} as const;

export const currencyLocale = (locale: string): string => {
  const language = locale.toLowerCase().split('-')[0];
  if (language === 'sl') return currencyLocales.sl;
  if (language === 'de') return currencyLocales.de;
  return currencyLocales.en;
};

export const formatListedPrice = (
  locale: string,
  currency: DisplayCurrency,
  amount: number,
): string => {
  const whole = Number.isInteger(amount);
  return new Intl.NumberFormat(currencyLocale(locale), {
    style: 'currency',
    currency,
    currencyDisplay: 'symbol',
    useGrouping: 'always',
    minimumFractionDigits: whole ? 0 : 2,
    maximumFractionDigits: whole ? 0 : 2,
  }).format(amount);
};
