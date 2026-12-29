import { ExpandMore } from '@mui/icons-material';
import { DE, GB, SI } from 'country-flag-icons/react/3x2';
import { useRouter } from 'next/router';
import { useTranslation } from 'next-i18next';
import { KeyboardEvent, useEffect, useId, useRef, useState } from 'react';

import { Locale, LOCALE_LABELS, SUPPORTED_LOCALES } from '@/constants/locales';
import { legalNoticePath, Routes } from '@/constants/routes';

import styles from './LanguageSwitcher.module.scss';

const FLAG_COMPONENTS: Record<Locale, typeof GB> = { en: GB, sl: SI, de: DE };

const languages = SUPPORTED_LOCALES.map((code) => ({
  code,
  label: LOCALE_LABELS[code],
  Flag: FLAG_COMPONENTS[code],
}));

interface LanguageSwitcherProps {
  disableMenuPortal?: boolean;
}

const LanguageSwitcher = ({ disableMenuPortal = false }: LanguageSwitcherProps) => {
  const router = useRouter();
  const { i18n, t } = useTranslation();
  const [open, setOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const listId = useId();
  const selected = languages.find((lang) => lang.code === i18n.language) ?? languages[0];

  const close = (restoreFocus: boolean) => {
    setOpen(false);
    if (restoreFocus) {
      buttonRef.current?.focus();
    }
  };

  const chooseLocale = (locale: string) => {
    close(true);
    if (locale === i18n.language) {
      return;
    }

    const pathname =
      router.pathname === Routes.LEGAL_NOTICE || router.pathname === '/impressum'
        ? legalNoticePath(locale)
        : router.pathname;

    if (pathname === router.pathname) {
      void router.push(router.pathname, router.asPath, { locale });
      return;
    }

    void router.push(pathname, pathname, { locale });
  };

  useEffect(() => {
    if (!open) {
      return;
    }

    const handlePointerDown = (event: PointerEvent) => {
      if (rootRef.current && !rootRef.current.contains(event.target as Node)) {
        setOpen(false);
      }
    };

    document.addEventListener('pointerdown', handlePointerDown);
    return () => document.removeEventListener('pointerdown', handlePointerDown);
  }, [open]);

  const focusOption = (index: number) => {
    const options = rootRef.current?.querySelectorAll<HTMLElement>('[role="option"]');
    options?.[index]?.focus();
  };

  const handleButtonKeyDown = (event: KeyboardEvent<HTMLButtonElement>) => {
    if (event.key === 'Escape' && open) {
      event.preventDefault();
      event.stopPropagation();
      close(true);
      return;
    }

    if (
      event.key === 'ArrowDown' ||
      event.key === 'ArrowUp' ||
      event.key === 'Enter' ||
      event.key === ' '
    ) {
      event.preventDefault();
      setOpen(true);
      const selectedIndex = Math.max(
        0,
        languages.findIndex((lang) => lang.code === selected.code),
      );
      window.requestAnimationFrame(() => focusOption(selectedIndex));
    }
  };

  const handleListKeyDown = (event: KeyboardEvent<HTMLUListElement>) => {
    const currentIndex = languages.findIndex((lang) => lang.code === selected.code);
    const activeIndex = languages.findIndex(
      (lang) => lang.code === (document.activeElement as HTMLElement | null)?.dataset.locale,
    );
    const index = activeIndex >= 0 ? activeIndex : currentIndex;

    if (event.key === 'Escape') {
      event.preventDefault();
      event.stopPropagation();
      close(true);
      return;
    }

    if (event.key === 'ArrowDown') {
      event.preventDefault();
      focusOption((index + 1) % languages.length);
      return;
    }

    if (event.key === 'ArrowUp') {
      event.preventDefault();
      focusOption((index - 1 + languages.length) % languages.length);
      return;
    }

    if (event.key === 'Home') {
      event.preventDefault();
      focusOption(0);
      return;
    }

    if (event.key === 'End') {
      event.preventDefault();
      focusOption(languages.length - 1);
      return;
    }

    if (event.key === 'Tab') {
      close(false);
    }
  };

  return (
    <div
      ref={rootRef}
      className={`${styles.languageSwitcher} ${disableMenuPortal ? styles.inPlace : ''}`}
    >
      <button
        ref={buttonRef}
        type="button"
        className={styles.trigger}
        role="combobox"
        aria-label={t('nav.languageSelector')}
        aria-expanded={open}
        aria-haspopup="listbox"
        aria-controls={listId}
        onClick={() => setOpen((value) => !value)}
        onKeyDown={handleButtonKeyDown}
      >
        <span className={styles.value}>
          <selected.Flag className={styles.flag} aria-hidden="true" />
          <span className={styles.shortLabel}>{selected.code.toUpperCase()}</span>
          <span className={styles.fullLabel}>{selected.label}</span>
        </span>
        <ExpandMore className={styles.chevron} aria-hidden="true" />
      </button>
      {open ? (
        <ul
          id={listId}
          className={styles.menu}
          role="listbox"
          aria-label={t('nav.languageSelector')}
          onKeyDown={handleListKeyDown}
        >
          {languages.map((lang) => (
            <li key={lang.code} role="presentation">
              <button
                type="button"
                role="option"
                data-locale={lang.code}
                aria-selected={lang.code === selected.code}
                className={`${styles.menuItem} ${lang.code === selected.code ? styles.selected : ''}`}
                onClick={() => chooseLocale(lang.code)}
              >
                <lang.Flag className={styles.flag} aria-hidden="true" />
                <span>{lang.label}</span>
              </button>
            </li>
          ))}
        </ul>
      ) : null}
    </div>
  );
};

export default LanguageSwitcher;
