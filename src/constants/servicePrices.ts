// Provisional dollar amounts derived pro rata from the euro list prices.
// They are not a separate price list. Confirm them before treating an invoice as final.
export const provisionalDollarPrices = {
  accessibilityBundle: 3050,
  coreWebVitalsBundle: 2300,
  nextMigrationFrom: 4400,
} as const;

export type ProvisionalDollarPrice = keyof typeof provisionalDollarPrices;

// Euro amounts are the list prices published on the services page.
export const serviceListPricesEur = {
  healthCheck: 390,
  accessibilityAudit: 1490,
  coreWebVitalsAudit: 690,
  nextJsAssessment: 790,
  fixSprint: 1440,
  careMonthly: 1080,
  accessibilityBundle: 2690,
  coreWebVitalsBundle: 1990,
} as const;

export const formatProvisionalDollar = (locale: string, amount: number): string => {
  if (locale.startsWith('en')) {
    return `$${new Intl.NumberFormat('en-US', { maximumFractionDigits: 0 }).format(amount)}`;
  }

  const grouped = new Intl.NumberFormat('de-DE', { maximumFractionDigits: 0 }).format(amount);
  return `${grouped} $`;
};
