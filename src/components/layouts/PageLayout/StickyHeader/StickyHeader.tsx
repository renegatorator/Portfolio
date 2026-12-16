import { faBars, faTimes } from '@fortawesome/free-solid-svg-icons';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import Link from 'next/link';
import { useRouter } from 'next/router';
import { useTranslation } from 'next-i18next';
import { MouseEvent, useEffect, useLayoutEffect, useRef, useState } from 'react';

import LanguageSwitcher from '@/components/UI/LanguageSwitcher/LanguageSwitcher';
import Logo from '@/components/UI/Logo/Logo';
import ThemeToggle from '@/components/UI/ThemeToggle/ThemeToggle';
import { publicProjectsVisible } from '@/constants/publicSite';
import { Routes } from '@/constants/routes';

import classes from './StickyHeader.module.scss';

const FOCUSABLE_SELECTOR = [
  'a[href]',
  'button:not([disabled])',
  'input:not([disabled])',
  'select:not([disabled])',
  'textarea:not([disabled])',
  '[tabindex]:not([tabindex="-1"])',
].join(', ');

const getFocusable = (root: HTMLElement) =>
  Array.from(root.querySelectorAll<HTMLElement>(FOCUSABLE_SELECTOR)).filter(
    (element) =>
      !element.hasAttribute('disabled') && element.getAttribute('aria-hidden') !== 'true',
  );

const StickyHeader = () => {
  const { t } = useTranslation();
  const router = useRouter();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);
  const menuButtonRef = useRef<HTMLButtonElement>(null);
  const dialogRef = useRef<HTMLDivElement>(null);
  const desktopNavRef = useRef<HTMLElement>(null);
  const [indicator, setIndicator] = useState({ x: 0, width: 0, visible: false });

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 60);
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  useEffect(() => {
    if (!isMobileMenuOpen) {
      return;
    }

    const dialog = dialogRef.current;
    if (!dialog) {
      return;
    }

    const inerted: HTMLElement[] = [];
    const overlay = dialog.parentElement;
    const page = overlay?.parentElement;
    if (page && overlay) {
      Array.from(page.children).forEach((child) => {
        if (!(child instanceof HTMLElement) || child === overlay || child.hasAttribute('inert')) {
          return;
        }
        child.setAttribute('inert', '');
        inerted.push(child);
      });
    }

    const previousOverflow = document.documentElement.style.overflow;
    document.documentElement.style.overflow = 'hidden';

    const initialFocus = getFocusable(dialog)[0] ?? dialog;
    initialFocus.focus();

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        setIsMobileMenuOpen(false);
        return;
      }

      if (event.key !== 'Tab') {
        return;
      }

      const items = getFocusable(dialog);
      if (items.length === 0) {
        event.preventDefault();
        dialog.focus();
        return;
      }

      const first = items[0];
      const last = items[items.length - 1];
      const active = document.activeElement;

      if (event.shiftKey && (active === first || !dialog.contains(active))) {
        event.preventDefault();
        last.focus();
        return;
      }

      if (!event.shiftKey && (active === last || !dialog.contains(active))) {
        event.preventDefault();
        first.focus();
      }
    };

    document.addEventListener('keydown', handleKeyDown);
    const menuButton = menuButtonRef.current;

    return () => {
      document.removeEventListener('keydown', handleKeyDown);
      inerted.forEach((element) => element.removeAttribute('inert'));
      document.documentElement.style.overflow = previousOverflow;
      menuButton?.focus();
    };
  }, [isMobileMenuOpen]);

  const onHomeClick = (event: MouseEvent<HTMLAnchorElement>) => {
    if (router.pathname !== Routes.LANDING_PAGE) {
      return;
    }

    event.preventDefault();
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (window.location.hash) {
      void router.push(Routes.LANDING_PAGE, undefined, { scroll: false });
    }
    window.scrollTo({ top: 0, behavior: reduced ? 'auto' : 'smooth' });
  };

  const navigationLinks = [
    { href: Routes.LANDING_PAGE, label: t('nav.home'), route: Routes.LANDING_PAGE },
    { href: Routes.SERVICES, label: t('nav.services'), route: Routes.SERVICES },
    ...(publicProjectsVisible
      ? [{ href: Routes.PROJECTS, label: t('nav.projects'), route: Routes.PROJECTS }]
      : []),
    { href: Routes.CONTACT, label: t('nav.contact'), route: Routes.CONTACT },
  ];

  const closeMobileMenu = () => {
    setIsMobileMenuOpen(false);
  };

  const isActiveLink = (route: string) => route !== '' && router.pathname === route;

  useLayoutEffect(() => {
    const nav = desktopNavRef.current;
    if (!nav) {
      return;
    }

    const place = () => {
      const active = nav.querySelector<HTMLElement>('[aria-current="page"]');
      if (!active) {
        setIndicator((current) => ({ ...current, visible: false }));
        return;
      }
      const navBox = nav.getBoundingClientRect();
      const box = active.getBoundingClientRect();
      setIndicator({ x: box.left - navBox.left, width: box.width, visible: true });
    };

    place();
    window.addEventListener('resize', place);
    return () => window.removeEventListener('resize', place);
  }, [router.asPath, router.locale]);

  return (
    <>
      <header className={`${classes.stickyHeader} ${isScrolled ? classes.scrolled : ''}`}>
        <div className={classes.headerContent}>
          <div className={classes.brand}>
            <Link href={Routes.LANDING_PAGE} locale={router.locale} onClick={onHomeClick}>
              <Logo />
            </Link>
          </div>

          <nav className={classes.desktopNav} aria-label={t('nav.menu')} ref={desktopNavRef}>
            <span
              className={classes.navIndicator}
              style={{
                transform: `translateX(${indicator.x}px)`,
                width: indicator.width,
                opacity: indicator.visible ? 1 : 0,
              }}
              aria-hidden="true"
            />
            {navigationLinks.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                locale={router.locale}
                className={`${classes.navLink} ${isActiveLink(link.route) ? classes.active : ''}`}
                aria-current={isActiveLink(link.route) ? 'page' : undefined}
                onClick={link.route === Routes.LANDING_PAGE ? onHomeClick : undefined}
              >
                {link.label}
              </Link>
            ))}
          </nav>

          <div className={classes.desktopControls}>
            <ThemeToggle />
            <LanguageSwitcher />
          </div>

          <button
            ref={menuButtonRef}
            type="button"
            className={classes.mobileMenuButton}
            onClick={() => setIsMobileMenuOpen((open) => !open)}
            aria-expanded={isMobileMenuOpen}
            aria-controls={isMobileMenuOpen ? 'site-menu' : undefined}
            aria-label={isMobileMenuOpen ? t('nav.closeMenu') : t('nav.openMenu')}
          >
            <FontAwesomeIcon icon={isMobileMenuOpen ? faTimes : faBars} aria-hidden="true" />
          </button>
        </div>
      </header>

      {isMobileMenuOpen && (
        <div className={classes.mobileOverlay} onClick={closeMobileMenu}>
          <div
            ref={dialogRef}
            id="site-menu"
            role="dialog"
            aria-modal="true"
            aria-labelledby="site-menu-title"
            className={classes.mobileSidebar}
            tabIndex={-1}
            onClick={(event) => event.stopPropagation()}
          >
            <div className={classes.mobileSidebarHeader}>
              <p id="site-menu-title" className={classes.menuTitle}>
                {t('nav.menu')}
              </p>
              <button
                type="button"
                className={classes.closeButton}
                onClick={closeMobileMenu}
                aria-label={t('nav.closeMenu')}
              >
                <FontAwesomeIcon icon={faTimes} aria-hidden="true" />
              </button>
            </div>

            <nav className={classes.mobileNav} aria-label={t('nav.menu')}>
              {navigationLinks.map((link) => (
                <Link
                  key={link.href}
                  href={link.href}
                  locale={router.locale}
                  className={`${classes.mobileNavLink} ${isActiveLink(link.route) ? classes.active : ''}`}
                  aria-current={isActiveLink(link.route) ? 'page' : undefined}
                  onClick={(event) => {
                    if (link.route === Routes.LANDING_PAGE) {
                      onHomeClick(event);
                    }
                    closeMobileMenu();
                  }}
                >
                  {link.label}
                </Link>
              ))}
            </nav>

            <div className={classes.mobileControls}>
              <ThemeToggle />
              <LanguageSwitcher disableMenuPortal />
            </div>
          </div>
        </div>
      )}
    </>
  );
};

export default StickyHeader;
