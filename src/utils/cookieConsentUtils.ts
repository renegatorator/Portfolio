export const COOKIE_CONSENT_STORAGE_KEY = 'cookie-consent-v1';
export const COOKIE_CONSENT_DATA_ATTR = 'data-cookie-consent';

/**
 * Inline script injected in <Head> so acknowledged visits hide the in-flow notice
 * before first paint (no layout shift). Mirrors the theme init pattern.
 */
export const cookieConsentInitScript = `
(function () {
  try {
    var saved = localStorage.getItem('${COOKIE_CONSENT_STORAGE_KEY}');
    if (saved === 'accepted' || saved === 'rejected') {
      document.documentElement.setAttribute('${COOKIE_CONSENT_DATA_ATTR}', saved);
    }
  } catch (e) {}
})();
`;
