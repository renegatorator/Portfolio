import {
  createContext,
  ReactNode,
  useCallback,
  useContext,
  useMemo,
  useState,
  useSyncExternalStore,
} from 'react';

import { COOKIE_CONSENT_DATA_ATTR, COOKIE_CONSENT_STORAGE_KEY } from '@/utils/cookieConsentUtils';
import { createLocalStorageStore } from '@/utils/createLocalStorageStore';

// "rejected" is a stored choice from the earlier essential-only button.
// The current notice has no reject action, so nothing writes that value anymore.
export const CookieConsentStates = {
  UNSET: 'unset',
  ACCEPTED: 'accepted',
  REJECTED: 'rejected',
} as const;

export type CookieConsentState = (typeof CookieConsentStates)[keyof typeof CookieConsentStates];

export {
  COOKIE_CONSENT_DATA_ATTR,
  COOKIE_CONSENT_STORAGE_KEY,
  cookieConsentInitScript,
} from '@/utils/cookieConsentUtils';

interface CookieConsentContextValue {
  consent: CookieConsentState;
  mounted: boolean;
  isBannerOpen: boolean;
  manualOpen: boolean;
  accept: () => void;
  openPreferences: () => void;
}

const defaultValue: CookieConsentContextValue = {
  consent: CookieConsentStates.UNSET,
  mounted: false,
  isBannerOpen: false,
  manualOpen: false,
  accept: () => {},
  openPreferences: () => {},
};

const CookieConsentContext = createContext<CookieConsentContextValue>(defaultValue);

const isCookieConsentState = (value: unknown): value is CookieConsentState =>
  value === CookieConsentStates.ACCEPTED ||
  value === CookieConsentStates.REJECTED ||
  value === CookieConsentStates.UNSET;

const applyCookieConsentAttr = (value: CookieConsentState) => {
  if (typeof document === 'undefined') {
    return;
  }
  if (value === CookieConsentStates.UNSET) {
    document.documentElement.removeAttribute(COOKIE_CONSENT_DATA_ATTR);
    return;
  }
  document.documentElement.setAttribute(COOKIE_CONSENT_DATA_ATTR, value);
};

// Keeps the previously cached value when a cross-tab event carries an invalid/cleared value,
// so clearing the key elsewhere does not silently reset an explicit choice.
const consentStore = createLocalStorageStore<CookieConsentState>({
  key: COOKIE_CONSENT_STORAGE_KEY,
  serverValue: CookieConsentStates.UNSET,
  parse: (raw, fallback) => (isCookieConsentState(raw) ? raw : fallback),
  onChange: applyCookieConsentAttr,
});

interface CookieConsentProviderProps {
  children: ReactNode;
}

export const CookieConsentProvider = ({ children }: CookieConsentProviderProps) => {
  const consent = useSyncExternalStore(
    consentStore.subscribe,
    consentStore.getClientSnapshot,
    consentStore.getServerSnapshot,
  );
  const mounted = useSyncExternalStore(
    consentStore.subscribe,
    () => true,
    () => false,
  );
  const [manualOpen, setManualOpen] = useState(false);

  // SSR and hydration use the server snapshot (UNSET), so the notice is present in HTML
  // for first visits and does not pop in after mount. Returning visitors hide it pre-paint
  // via cookieConsentInitScript + CSS, then React removes it after hydration.
  const isBannerOpen = consent === CookieConsentStates.UNSET || manualOpen;

  const accept = useCallback(() => {
    consentStore.write(CookieConsentStates.ACCEPTED);
    setManualOpen(false);
  }, []);

  const openPreferences = useCallback(() => {
    setManualOpen(true);
  }, []);

  const value = useMemo<CookieConsentContextValue>(
    () => ({
      consent,
      mounted,
      isBannerOpen,
      manualOpen,
      accept,
      openPreferences,
    }),
    [consent, mounted, isBannerOpen, manualOpen, accept, openPreferences],
  );

  return <CookieConsentContext.Provider value={value}>{children}</CookieConsentContext.Provider>;
};

export const useCookieConsent = () => useContext(CookieConsentContext);
