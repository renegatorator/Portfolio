import { readFileSync } from 'node:fs';
import path from 'node:path';

import { expect, type Page, test as base } from '@playwright/test';

import { Routes } from '../../src/constants/routes';
import { Themes } from '../../src/constants/theme';
import { THEME_STORAGE_KEY } from '../../src/utils/themeUtils';

const repoRoot = process.cwd();

// Same key as CookieConsentContext. Seeding it keeps the notice off the controls.
const COOKIE_CONSENT_STORAGE_KEY = 'cookie-consent-v1';

type CommonCopy = {
  role: string;
  hero: { cta: { contact: string } };
  nav: {
    about: string;
    projects: string;
    services: string;
    home: string;
    contact: string;
    menu: string;
    languageSelector: string;
    openMenu: string;
    closeMenu: string;
  };
  theme: { switchToLight: string; switchToDark: string };
  projects: { title: string; page: { liveDemo: string; viewOnGithub: string } };
  contact: {
    title: string;
    send: string;
    captchaLoadError: string;
    validation: { nameRequired: string; emailRequired: string; messageRequired: string };
  };
  privacy: { title: string };
  services: { h1: string };
  legalNotice: { title: string };
};

const readCommon = (locale: string): CommonCopy =>
  JSON.parse(
    readFileSync(path.join(repoRoot, 'public', 'locales', locale, 'common.json'), 'utf8'),
  ) as CommonCopy;

const readTermsTitle = (locale: string): string =>
  (
    JSON.parse(
      readFileSync(path.join(repoRoot, 'public', 'locales', locale, 'terms.json'), 'utf8'),
    ) as { title: string }
  ).title;

const en = readCommon('en');
const sl = readCommon('sl');
const de = readCommon('de');
const enTermsTitle = readTermsTitle('en');

const publicPages = [
  { path: Routes.LANDING_PAGE, heading: 'Rene Krajnc' },
  { path: Routes.CONTACT, heading: en.contact.title },
  { path: Routes.PRIVACY, heading: en.privacy.title },
  { path: Routes.SERVICES, heading: en.services.h1 },
  { path: Routes.LEGAL_NOTICE, heading: en.legalNotice.title },
  { path: Routes.TERMS, heading: enTermsTitle },
] as const;

const isBlockedRequest = (url: URL) => {
  const host = url.hostname;

  if (
    host === 'renekrajnc.com' ||
    host === 'www.renekrajnc.com' ||
    host === 'vitals.vercel-insights.com' ||
    host === 'vercel.com' ||
    host.endsWith('.vercel.com') ||
    host.endsWith('.vercel.app') ||
    host.endsWith('.upstash.io') ||
    host.endsWith('.resend.com') ||
    host.endsWith('.recaptcha.net') ||
    host === 'recaptcha.google.com'
  ) {
    return true;
  }

  if (host === 'www.google.com' || host === 'www.gstatic.com') {
    return url.pathname.includes('recaptcha');
  }

  return false;
};

type SmokeFixtures = {
  contactSends: { count: number };
};

const test = base.extend<SmokeFixtures>({
  contactSends: [
    async ({ page }, use) => {
      const hits = { count: 0 };

      await page.route('**/*', async (route) => {
        const url = new URL(route.request().url());

        if (url.pathname === '/api/contact/send') {
          hits.count += 1;
          await route.abort();
          return;
        }

        if (isBlockedRequest(url)) {
          await route.abort();
          return;
        }

        await route.continue();
      });

      await use(hits);
    },
    { auto: true },
  ],
});

const rememberCookieChoice = async (page: Page) => {
  await page.addInitScript((key) => {
    localStorage.setItem(key, 'accepted');
  }, COOKIE_CONSENT_STORAGE_KEY);
};

const expectNoHorizontalOverflow = async (page: Page) => {
  const fits = await page.evaluate(
    () => document.documentElement.scrollWidth <= window.innerWidth + 1,
  );
  expect(fits).toBe(true);
};

test('public pages load', async ({ page }) => {
  for (const entry of publicPages) {
    await page.goto(entry.path);
    await expect(page.getByRole('main')).toBeVisible();
    await expect(page.getByRole('heading', { level: 1, name: entry.heading })).toBeVisible();
  }
});

test('header navigation reaches services, contact, and home', async ({ page }) => {
  await rememberCookieChoice(page);
  await page.setViewportSize({ width: 1280, height: 800 });
  await page.goto(Routes.LANDING_PAGE);

  const nav = page.getByRole('navigation', { name: en.nav.menu });
  await expect(nav.getByRole('link', { name: en.nav.about })).toHaveCount(0);
  await expect(nav.getByRole('link', { name: en.nav.home })).toHaveAttribute(
    'aria-current',
    'page',
  );

  await nav.getByRole('link', { name: en.nav.services }).click();
  await expect(page).toHaveURL(/\/services$/);
  await expect(page.getByRole('heading', { level: 1, name: en.services.h1 })).toBeVisible();
  await expect(nav.getByRole('link', { name: en.nav.services })).toHaveAttribute(
    'aria-current',
    'page',
  );

  await nav.getByRole('link', { name: en.nav.contact }).click();
  await expect(page).toHaveURL(/\/contact$/);
  await expect(page.getByRole('heading', { level: 1, name: en.contact.title })).toBeVisible();

  await nav.getByRole('link', { name: en.nav.home }).click();
  await expect(page).toHaveURL(/\/$/);
  await expect(page.getByRole('heading', { level: 1, name: 'Rene Krajnc' })).toBeVisible();
});

test('English, Slovenian, and German home pages load', async ({ page }) => {
  const locales = [
    { path: Routes.LANDING_PAGE, lang: 'en', copy: en },
    { path: '/sl', lang: 'sl', copy: sl },
    { path: '/de', lang: 'de', copy: de },
  ] as const;

  for (const locale of locales) {
    await page.goto(locale.path);
    await expect(page.locator('html')).toHaveAttribute('lang', locale.lang);
    await expect(page.getByRole('heading', { level: 1, name: 'Rene Krajnc' })).toBeVisible();
    await expect(page.getByText(locale.copy.role)).toBeVisible();
    await expect(
      page.getByRole('combobox', { name: locale.copy.nav.languageSelector }),
    ).toBeVisible();
  }
});

test('theme choice persists after reload', async ({ page }) => {
  await rememberCookieChoice(page);
  await page.goto(Routes.LANDING_PAGE);
  await expect(page.locator('html')).toHaveAttribute('data-theme', Themes.DARK);

  await page.getByRole('button', { name: en.theme.switchToLight }).click();
  await expect(page.locator('html')).toHaveAttribute('data-theme', Themes.LIGHT);
  await expect(page.getByRole('button', { name: en.theme.switchToDark })).toBeVisible();

  await page.reload();
  await expect(page.locator('html')).toHaveAttribute('data-theme', Themes.LIGHT);

  const stored = await page.evaluate((key) => localStorage.getItem(key), THEME_STORAGE_KEY);
  expect(stored).toBe(Themes.LIGHT);
});

test('mobile menu opens and closes', async ({ page }) => {
  await rememberCookieChoice(page);
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto(Routes.LANDING_PAGE);

  await page.getByRole('button', { name: en.nav.openMenu }).click();
  const menu = page.getByRole('dialog', { name: en.nav.menu });
  await expect(menu).toBeVisible();
  await expect(menu.getByRole('link', { name: en.nav.services })).toBeVisible();
  await expect(menu.getByRole('link', { name: en.nav.about })).toHaveCount(0);

  await menu.getByRole('button', { name: en.nav.closeMenu }).click();
  await expect(menu).toBeHidden();
});

test('pages do not overflow at 320 and 390', async ({ page }) => {
  for (const width of [320, 390]) {
    await page.setViewportSize({ width, height: 700 });

    for (const entry of publicPages) {
      await page.goto(entry.path);
      await expect(page.getByRole('heading', { level: 1, name: entry.heading })).toBeVisible();
      await expectNoHorizontalOverflow(page);
    }
  }
});

test('hero contact action opens the contact page', async ({ page }) => {
  await rememberCookieChoice(page);
  await page.setViewportSize({ width: 1280, height: 800 });
  await page.goto(Routes.LANDING_PAGE);
  await page.locator('#main').getByRole('link', { name: en.hero.cta.contact }).first().click();
  await expect(page).toHaveURL(/\/contact\?service=team$/);
  await expect(page.getByRole('heading', { level: 1, name: en.contact.title })).toBeVisible();
});

test('hidden projects route returns to experience on the homepage', async ({ page }) => {
  await page.goto(Routes.PROJECTS);
  await expect(page).toHaveURL(/\/#experience$/);
  await expect(page.getByRole('heading', { level: 1, name: 'Rene Krajnc' })).toBeVisible();
});

test('empty contact submit does not call the send URL', async ({ page, contactSends }) => {
  await rememberCookieChoice(page);
  await page.goto(Routes.CONTACT);

  const send = page.getByRole('button', { name: en.contact.send });
  await expect(send).toBeEnabled();
  await send.click();

  const validation = page
    .getByRole('alert')
    .filter({ hasText: en.contact.validation.nameRequired });
  await expect(validation).toContainText(en.contact.validation.emailRequired);
  await expect(validation).toContainText(en.contact.validation.messageRequired);
  await expect(validation).not.toContainText('..');
  await expect(page.locator('#contact-name')).toHaveAttribute('aria-invalid', 'true');
  await expect(page.locator('#contact-message')).toHaveAttribute(
    'aria-describedby',
    'contact-message-hint contact-message-error',
  );

  await page.locator('#contact-name').fill('Ada Lovelace');
  await page.locator('#contact-email').fill('ada@example.test');
  await page.locator('#contact-message').fill('Please review the checkout flow.');
  await expect(page.locator('#contact-name-error')).toHaveCount(0);
  await expect(page.locator('#contact-email-error')).toHaveCount(0);
  await expect(page.locator('#contact-message-error')).toHaveCount(0);
  expect(contactSends.count).toBe(0);
});
