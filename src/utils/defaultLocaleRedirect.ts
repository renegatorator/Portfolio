import { DEFAULT_LOCALE } from '@/constants/locales';

const defaultLocalePrefix = `/${DEFAULT_LOCALE}`;

// next start keeps the visitor path, so /en is visible and / stays /.
// Vercel serves Pages Router i18n by rewriting the default locale onto /en
// before middleware. skipProxyUrlNormalize then exposes that internal prefix,
// and treating it as a public /en visit redirects / to / forever.
export const publicPathForDefaultLocaleRedirect = (
  incomingPath: string,
  hostedOnVercel: boolean,
): string | null => {
  if (hostedOnVercel) {
    return null;
  }

  if (incomingPath === defaultLocalePrefix) {
    return '/';
  }

  if (incomingPath.startsWith(`${defaultLocalePrefix}/`)) {
    return incomingPath.slice(defaultLocalePrefix.length) || '/';
  }

  return null;
};
