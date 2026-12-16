import { Typography } from '@mui/material';
import Link from 'next/link';
import { useRouter } from 'next/router';
import { useTranslation } from 'next-i18next';
import { MouseEvent, ReactNode } from 'react';

import { legalNoticePath, Route, Routes } from '@/constants/routes';
import { useCookieConsent } from '@/context/CookieConsentContext';

import PageHead from './PageHead/PageHead';
import classes from './PageLayout.module.scss';
import StickyHeader from './StickyHeader/StickyHeader';

interface PageLayoutProps {
  children: ReactNode;
  route?: Route;
  documentTitle?: string;
  documentDescription?: string;
  unlisted?: boolean;
}

const PageLayout = ({
  children,
  route = Routes.LANDING_PAGE,
  documentTitle,
  documentDescription,
  unlisted = false,
}: PageLayoutProps) => {
  const { t } = useTranslation();
  const router = useRouter();
  const { openPreferences } = useCookieConsent();
  const year = new Date().getFullYear();

  const handleCookiePreferencesClick = (event: MouseEvent<HTMLButtonElement>) => {
    event.preventDefault();
    openPreferences();
  };

  return (
    <div className={classes.container}>
      <PageHead
        route={unlisted ? undefined : route}
        documentTitle={documentTitle}
        documentDescription={documentDescription}
        unlisted={unlisted}
      />
      <a className={classes.skipLink} href="#main">
        {t('nav.skip')}
      </a>
      <StickyHeader />
      <main id="main" tabIndex={-1} className={classes.main}>
        {children}
      </main>
      <footer className={classes.footer}>
        <div className={classes.footerInner}>
          <nav className={classes.footerLinks} aria-label={t('footer.links.title')}>
            {(
              [
                {
                  href: Routes.SERVICES,
                  label: t('footer.links.services'),
                  current: Routes.SERVICES,
                },
                {
                  href: legalNoticePath(router.locale || 'en'),
                  label: t('footer.links.legalNotice'),
                  current: Routes.LEGAL_NOTICE,
                },
                { href: Routes.PRIVACY, label: t('footer.links.privacy'), current: Routes.PRIVACY },
                { href: Routes.TERMS, label: t('footer.links.terms'), current: Routes.TERMS },
                { href: Routes.CONTACT, label: t('footer.links.contact'), current: Routes.CONTACT },
              ] as const
            ).map((link, index) => (
              <span key={link.href} className={classes.footerItem}>
                {index > 0 && (
                  <span aria-hidden="true" className={classes.footerSeparator}>
                    ·
                  </span>
                )}
                <Link
                  href={link.href}
                  locale={router.locale}
                  className={classes.footerLink}
                  aria-current={route === link.current ? 'page' : undefined}
                >
                  {link.label}
                </Link>
              </span>
            ))}
            <span className={classes.footerItem}>
              <span aria-hidden="true" className={classes.footerSeparator}>
                ·
              </span>
              <button
                type="button"
                className={classes.footerLinkButton}
                onClick={handleCookiePreferencesClick}
              >
                {t('footer.links.cookies')}
              </button>
            </span>
          </nav>
        </div>

        <div className={classes.footerCopyright}>
          <Typography variant="caption" component="p">
            {t('footer.copyright', { year })}
          </Typography>
        </div>
      </footer>
    </div>
  );
};

export default PageLayout;
