import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import path from 'node:path';
import { describe, test } from 'node:test';
import { fileURLToPath } from 'node:url';

const repoRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

const read = (relativePath: string) => readFileSync(path.join(repoRoot, relativePath), 'utf8');

const readCommon = (locale: string) =>
  JSON.parse(read(`public/locales/${locale}/common.json`)) as {
    nav: {
      skip: string;
      openMenu: string;
      closeMenu: string;
      menu: string;
    };
    theme: { switchToLight: string; switchToDark: string };
    hero: { portraitAlt: string };
  };

describe('accessibility remediation', () => {
  test('adds a skip link, current page, and a modal menu', () => {
    const layout = read('src/components/layouts/PageLayout/PageLayout.tsx');
    const header = read('src/components/layouts/PageLayout/StickyHeader/StickyHeader.tsx');
    const headerStyles = read(
      'src/components/layouts/PageLayout/StickyHeader/StickyHeader.module.scss',
    );

    assert.equal(layout.includes('href="#main"'), true);
    assert.equal(layout.includes("t('nav.skip')"), true);
    assert.equal(layout.includes('id="main"'), true);
    assert.equal(layout.includes('tabIndex={-1}'), true);
    assert.equal(
      layout.includes("aria-current={route === link.current ? 'page' : undefined}"),
      true,
    );
    assert.equal(layout.includes('Routes.PRIVACY'), true);
    assert.equal(header.includes('aria-expanded={isMobileMenuOpen}'), true);
    assert.equal(header.includes('role="dialog"'), true);
    assert.equal(header.includes('aria-modal="true"'), true);
    assert.equal(
      header.includes("aria-current={isActiveLink(link.route) ? 'page' : undefined}"),
      true,
    );
    assert.equal(header.includes("t('nav.openMenu')"), true);
    assert.equal(header.includes("t('nav.closeMenu')"), true);
    assert.equal(header.includes('Toggle mobile menu'), false);
    assert.equal(header.includes('>Menu<'), false);
    assert.equal(headerStyles.includes('animation: none'), true);
    assert.equal(headerStyles.includes('min-width: 44px'), true);
  });

  test('does not paint a full-column outline when main is focused', () => {
    const layoutStyles = read('src/components/layouts/PageLayout/PageLayout.module.scss');
    const banner = read('src/components/UI/CookieConsentBanner/CookieConsentBanner.tsx');
    const buttonStyles = read('src/components/studio/StudioButton/StudioButton.module.scss');
    const mainBlock = layoutStyles.slice(
      layoutStyles.indexOf('.main {'),
      layoutStyles.indexOf('.footer {'),
    );

    // #main remains a skip/focus-return target, but must not draw side rails.
    assert.equal(mainBlock.includes('&:focus-visible'), true);
    assert.equal(mainBlock.includes('outline: none'), true);
    assert.equal(mainBlock.includes('outline: 3px solid'), false);
    // Skip link and footer controls keep a visible ring elsewhere in the stylesheet.
    assert.equal(layoutStyles.includes('outline: 3px solid var(--studio-focus)'), true);
    // Interactive controls still expose a visible keyboard ring.
    assert.equal(buttonStyles.includes('.button:focus-visible'), true);
    // Returning-visitor hydration must not focus #main; only Accept restores focus.
    assert.equal(banner.includes('shouldRestoreFocusRef'), true);
    assert.equal(banner.includes('handleAccept'), true);
    assert.equal(banner.includes("getElementById('main')?.focus"), true);
  });

  test('keeps the language selector named, keyboard reachable, and visibly focused', () => {
    const switcher = read('src/components/UI/LanguageSwitcher/LanguageSwitcher.tsx');
    const styles = read('src/components/UI/LanguageSwitcher/LanguageSwitcher.module.scss');

    assert.equal(switcher.includes("t('nav.languageSelector')"), true);
    assert.equal(switcher.includes('role="combobox"'), true);
    assert.equal(switcher.includes('role="listbox"'), true);
    assert.equal(switcher.includes('aria-expanded={open}'), true);
    assert.equal(switcher.includes("event.key === 'Escape'"), true);
    assert.equal(switcher.includes('event.stopPropagation()'), true);
    assert.equal(switcher.includes("event.key === 'ArrowDown'"), true);
    assert.equal(styles.includes('outline: 3px solid var(--studio-focus)'), true);
    assert.equal(styles.includes('display: flex'), true);
    assert.equal(styles.includes('align-items: center'), true);
  });

  test('names the theme control and keeps a visible focus style', () => {
    const theme = read('src/components/UI/ThemeToggle/ThemeToggle.tsx');
    const themeStyles = read('src/components/UI/ThemeToggle/ThemeToggle.module.scss');
    const globals = read('src/styles/globals.css');

    assert.equal(theme.includes("t('theme.switchToLight')"), true);
    assert.equal(theme.includes("t('theme.switchToDark')"), true);
    assert.equal(theme.includes('aria-label={label}'), true);
    assert.equal(theme.includes('Toggle theme'), false);
    assert.equal(
      themeStyles.includes('&:focus-visible') || themeStyles.includes(':focus-visible'),
      true,
    );
    assert.equal(
      themeStyles.includes('prefers-reduced-motion: reduce') ||
        themeStyles.includes('@include reduced-motion'),
      true,
    );
    assert.equal(themeStyles.includes('var(--studio-touch)'), true);
    assert.equal(globals.includes('prefers-reduced-motion: reduce'), true);
  });

  test('announces contact errors and does not skip the form heading', () => {
    const form = read('src/components/forms/ContactForm/ContactForm.tsx');
    const hook = read('src/utils/hooks/useContactForm.ts');

    assert.equal(form.includes('role="alert"'), true);
    assert.equal(form.includes('fieldErrorAlert'), true);
    assert.equal(form.includes('contact-message-error'), true);
    assert.equal(form.includes('contact-message-hint contact-message-error'), true);
    assert.equal(form.includes('<h2'), true);
    assert.equal(form.includes('noValidate'), true);
    assert.equal(hook.includes('setFocus'), true);
    assert.equal(hook.includes('onInvalid'), true);
    assert.equal(hook.includes('buildContactFieldErrorAlert'), true);
    assert.equal(hook.includes('`${text}.`'), false);
  });

  test('keeps a project heading and restores carousel focus', () => {
    const header = read('src/components/UI/ProjectShowcase/ProjectHeader.tsx');
    const carousel = read('src/components/UI/ScreenshotCarousel/ScreenshotCarousel.tsx');
    const lightbox = read('src/components/UI/ScreenshotCarousel/ScreenshotLightbox.tsx');
    const hook = read('src/components/UI/ScreenshotCarousel/useScreenshotCarousel.ts');
    const styles = read('src/components/UI/ScreenshotCarousel/ScreenshotCarousel.module.scss');

    assert.equal(header.includes('<h2 className={classes.logoWrap}>'), true);
    assert.equal(
      carousel.includes('disableRestoreFocus') || lightbox.includes('disableRestoreFocus'),
      true,
    );
    assert.equal(lightbox.includes('role="dialog"'), true);
    assert.equal(lightbox.includes('aria-modal="true"'), true);
    assert.equal(lightbox.includes('closeRef.current?.focus()'), true);
    assert.equal(carousel.includes('slideButtonRefs.current[index]?.focus()'), true);
    assert.equal(carousel.includes('window.setTimeout'), true);
    assert.equal(hook.includes('setInterval'), false);
    assert.equal(styles.includes('width: 44px'), true);
    assert.equal(styles.includes('transition: none'), true);
  });

  test('keeps the sci-fi canvas and pauses it for reduced motion', () => {
    const app = read('src/pages/_app.tsx');
    const canvas = read('src/components/background/BackgroundCanvas.tsx');

    assert.equal(app.includes('<TechBackground />'), false);
    assert.equal(canvas.includes("prefersReducedMotion ? 'demand' : 'always'"), true);
    assert.equal(canvas.includes('animated={!prefersReducedMotion}'), true);
  });

  test('translates the skip link and menu in every locale', () => {
    const seen = new Set<string>();

    for (const locale of ['en', 'sl', 'de']) {
      const copy = readCommon(locale);
      for (const value of [
        copy.nav.skip,
        copy.nav.openMenu,
        copy.nav.closeMenu,
        copy.nav.menu,
        copy.theme.switchToLight,
        copy.theme.switchToDark,
        copy.hero.portraitAlt,
      ]) {
        assert.equal(value.length > 0, true);
      }
      assert.equal(seen.has(copy.nav.skip), false);
      seen.add(copy.nav.skip);
    }

    assert.equal(readCommon('en').nav.skip, 'Skip to main content');
    assert.equal(readCommon('en').hero.portraitAlt, 'Portrait of Rene Krajnc');
  });
});
