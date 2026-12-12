// Zero-pad a 1-based index to two digits (1 -> "01", 12 -> "12"). Used for the numbered
// section/step/highlight markers across the projects and privacy pages.
export const formatIndex = (n: number): string => String(n).padStart(2, '0');

// Format a stored `MM/YYYY` experience date with the locale's month name.
// UTC keeps the calendar month stable between the server render and the browser.
export const formatMonthYear = (locale: string, monthYear: string): string => {
  const match = /^(\d{2})\/(\d{4})$/.exec(monthYear);
  if (!match) {
    return monthYear;
  }

  const month = Number(match[1]);
  const year = Number(match[2]);
  if (!Number.isInteger(month) || !Number.isInteger(year) || month < 1 || month > 12) {
    return monthYear;
  }

  try {
    return new Intl.DateTimeFormat(locale, {
      month: 'long',
      year: 'numeric',
      timeZone: 'UTC',
    }).format(new Date(Date.UTC(year, month - 1, 1)));
  } catch {
    return monthYear;
  }
};

// Format an ISO `YYYY-MM-DD` date as a long, locale-aware string. Falls back to the raw
// ISO string if the locale or date is unusable.
export const formatLongDate = (locale: string, isoDate: string): string => {
  try {
    const [y, m, d] = isoDate.split('-').map(Number);
    return new Intl.DateTimeFormat(locale, {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    }).format(new Date(y, m - 1, d));
  } catch {
    return isoDate;
  }
};
