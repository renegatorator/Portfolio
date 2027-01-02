import { faCookieBite } from '@fortawesome/free-solid-svg-icons';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { Button, Typography } from '@mui/material';
import Link from 'next/link';
import { useRouter } from 'next/router';
import { Trans, useTranslation } from 'next-i18next';
import { useEffect, useRef } from 'react';

import { Routes } from '@/constants/routes';
import { useCookieConsent } from '@/context/CookieConsentContext';

import classes from './CookieConsentBanner.module.scss';

const CookieConsentBanner = () => {
  const { t } = useTranslation();
  const router = useRouter();
  const { isBannerOpen, manualOpen, accept } = useCookieConsent();
  const bannerRef = useRef<HTMLDivElement>(null);
  const restoreFocusRef = useRef<HTMLElement | null>(null);
  const wasOpenRef = useRef(false);
  // Only restore focus after a real user dismiss (Accept). Hydration can close the
  // SSR-open notice for returning visitors; that must not focus #main on load.
  const shouldRestoreFocusRef = useRef(false);

  useEffect(() => {
    if (manualOpen) {
      const active = document.activeElement;
      restoreFocusRef.current =
        active instanceof HTMLElement &&
        active !== document.body &&
        !bannerRef.current?.contains(active)
          ? active
          : null;
      bannerRef.current?.focus();
    }

    if (!isBannerOpen && wasOpenRef.current && shouldRestoreFocusRef.current) {
      shouldRestoreFocusRef.current = false;
      const target = restoreFocusRef.current;
      restoreFocusRef.current = null;

      if (target && document.contains(target)) {
        target.focus();
      } else {
        document.getElementById('main')?.focus({ preventScroll: true });
      }
    }

    wasOpenRef.current = isBannerOpen;
  }, [isBannerOpen, manualOpen]);

  const handleAccept = () => {
    shouldRestoreFocusRef.current = true;
    accept();
  };

  if (!isBannerOpen) {
    return null;
  }

  return (
    <div
      ref={bannerRef}
      className={classes.wrapper}
      data-cookie-banner={manualOpen ? undefined : ''}
      tabIndex={-1}
      role="dialog"
      aria-modal="false"
      aria-label={t('cookies.banner.ariaLabel')}
    >
      <div className={classes.banner}>
        <div className={classes.iconWrap} aria-hidden="true">
          <FontAwesomeIcon icon={faCookieBite} className={classes.icon} />
        </div>
        <section className={classes.body}>
          <div className={classes.copy}>
            <Typography variant="h6" component="p" className={classes.title}>
              {t('cookies.banner.title')}
            </Typography>
            <Typography variant="body2" component="p" className={classes.description}>
              <Trans
                i18nKey="cookies.banner.body"
                components={{
                  privacyLink: (
                    <Link
                      href={`${Routes.PRIVACY}#cookies`}
                      locale={router.locale}
                      className={classes.inlineLink}
                    />
                  ),
                }}
              />
            </Typography>
          </div>

          <div className={classes.actions}>
            <Button
              variant="contained"
              color="primary"
              size="small"
              onClick={handleAccept}
              className={classes.button}
            >
              {t('cookies.banner.accept')}
            </Button>
          </div>
        </section>
      </div>
    </div>
  );
};

export default CookieConsentBanner;
