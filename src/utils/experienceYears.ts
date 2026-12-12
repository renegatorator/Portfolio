/** UTC midnight on 1 September 2019, the first day counted toward experience. */
export const CAREER_START = Date.UTC(2019, 8, 1);

export const getCompletedExperienceYears = (asOf: Date): number => {
  const start = new Date(CAREER_START);
  let years = asOf.getUTCFullYear() - start.getUTCFullYear();
  const monthDelta = asOf.getUTCMonth() - start.getUTCMonth();
  const dayDelta = asOf.getUTCDate() - start.getUTCDate();

  if (monthDelta < 0 || (monthDelta === 0 && dayDelta < 0)) {
    years -= 1;
  }

  return years < 0 ? 0 : years;
};
