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

test('localized navigation leaves each control clickable at tablet widths', async ({ page }) => {
  for (const route of ['/', '/de', '/sl']) {
    await page.goto(route);
    await page.evaluate(() => document.fonts.ready);
    for (const width of [769, 840, 841, 961, 1024, 1061]) {
      await page.setViewportSize({ width, height: 900 });
      const header = page.getByRole('banner');
      const controls = header.locator('a:visible, button:visible, [role="combobox"]:visible');
      const bounds = await controls.evaluateAll((elements) =>
        elements
          .map((el) => el.getBoundingClientRect())
          .sort((a, b) => a.left - b.left)
          .map(({ left, right }) => ({ left, right })),
      );
      expect(bounds.length).toBeGreaterThanOrEqual(2);
      for (let i = 1; i < bounds.length; i++) {
        expect(bounds[i].left, `${route} at ${width}px`).toBeGreaterThanOrEqual(
          bounds[i - 1].right,
        );
      }
    }
  }
});

test('header navigation reaches services, contact, and home', async ({ page }) => {
  await rememberCookieChoice(page);
  await page.setViewportSize({ width: 1280, height: 800 });
  await page.goto(Routes.LANDING_PAGE);

  const nav = page.getByRole('navigation', { name: en.nav.menu });
  await expect(nav.locator('a[href*="#"]')).toHaveCount(0);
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
    await expect(page.locator('main [data-enter="lead"]').first()).toHaveText(locale.copy.role);
    await expect(page).toHaveTitle('Rene Krajnc | Senior Software Engineer');
    for (const selector of [
      '[name="description"]',
      '[property="og:description"]',
      '[name="twitter:description"]',
    ]) {
      await expect(page.locator(`meta${selector}`)).toHaveAttribute(
        'content',
        /Senior Software Engineer/,
      );
    }
    const schemas = await page
      .locator('script[type="application/ld+json"]')
      .evaluateAll((scripts) => scripts.map((script) => JSON.parse(script.textContent ?? '{}')));
    const websites = schemas.filter((schema) => schema['@type'] === 'WebSite');
    expect(websites).toHaveLength(1);
    expect(websites[0]).toMatchObject({ name: 'Rene Krajnc', url: 'https://renekrajnc.com/' });
    expect(websites[0]).not.toHaveProperty('alternateName');
    expect(schemas.find((schema) => schema['@type'] === 'Person')?.jobTitle).toBe(locale.copy.role);
    await expect(page.locator('meta[property="og:site_name"]')).toHaveAttribute(
      'content',
      'Rene Krajnc',
    );
    await expect(
      page.getByRole('combobox', { name: locale.copy.nav.languageSelector }),
    ).toBeVisible();
  }
});

test('capability descriptions align across a shared row', async ({ page }) => {
  await rememberCookieChoice(page);
  await page.emulateMedia({ reducedMotion: 'reduce' });
  for (const prefix of ['/', '/sl', '/de']) {
    await page.goto(prefix);
    await page.evaluate(() => document.fonts.ready);
    for (const width of [900, 1440]) {
      await page.setViewportSize({ width, height: 900 });
      const tops = await page
        .locator('[aria-labelledby="capabilities-title"] article h3 + div')
        .evaluateAll((elements) => elements.map((el) => el.getBoundingClientRect().top));
      expect(tops).toHaveLength(3);
      expect(Math.max(...tops) - Math.min(...tops)).toBeLessThan(1);
    }
  }
});

test('localized decision illustrations fit even when their parent clips overflow', async ({
  page,
}) => {
  await rememberCookieChoice(page);
  await page.emulateMedia({ reducedMotion: 'reduce' });
  for (const prefix of ['', '/sl', '/de']) {
    await page.goto(prefix + '/services');
    const sketch = page.locator('[data-kind="accessibility"]');
    await expect(sketch).toBeVisible();
    for (const width of [320, 390, 1024]) {
      await page.setViewportSize({ width, height: 760 });
      const fits = await sketch.evaluate((root) => {
        const bounds = root.getBoundingClientRect();
        return [...root.querySelectorAll('span')].every((label) => {
          const box = label.getBoundingClientRect();
          return (
            box.top >= bounds.top &&
            box.bottom <= bounds.bottom &&
            box.left >= bounds.left &&
            box.right <= bounds.right &&
            label.scrollHeight <= label.clientHeight + 1
          );
        });
      });
      expect(fits, prefix + ' at ' + width).toBe(true);
    }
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
  await expect(menu.locator('nav a[href*="#"]')).toHaveCount(0);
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

test('localized CV links fit their containers even when the page clips overflow', async ({
  page,
}) => {
  await rememberCookieChoice(page);
  for (const prefix of ['', '/sl', '/de']) {
    for (const path of ['/', '/contact']) {
      await page.goto(prefix + path);
      const cv = page.locator('main a[download]');
      await expect(cv).toBeVisible();
      for (const width of [320, 390, 920]) {
        await page.setViewportSize({ width, height: 800 });
        const fits = await cv.evaluate((link) => {
          const parent = link.parentElement?.getBoundingClientRect();
          const bounds = link.getBoundingClientRect();
          return (
            parent &&
            bounds.left >= parent.left - 1 &&
            bounds.right <= parent.right + 1 &&
            link.scrollWidth <= link.clientWidth + 1
          );
        });
        expect(fits, `${prefix}${path} at ${width}px`).toBe(true);
      }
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

test('explicit English URLs redirect once and preserve inquiry context', async ({ request }) => {
  for (const path of ['/', '/services', '/contact?service=team']) {
    const source = path === '/' ? '/en' : `/en${path}`;
    const redirect = await request.get(source, { maxRedirects: 0 });
    expect(redirect.status()).toBe(308);
    const target = new URL(redirect.headers().location, redirect.url());
    expect(target.pathname + target.search).toBe(path);
    expect((await request.get(path, { maxRedirects: 0 })).status()).toBe(200);
  }

  for (const path of ['/', '/services', '/contact', '/sl', '/de']) {
    expect((await request.get(path, { maxRedirects: 0 })).status()).toBe(200);
  }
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

test('only a successful submission launches the plane and a new draft clears it', async ({
  page,
}) => {
  await rememberCookieChoice(page);
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await page.route('**/api/recaptcha/site-key', (route) =>
    route.fulfill({ json: { siteKey: 'test' } }),
  );
  await page.route('https://www.google.com/recaptcha/api.js*', (route) =>
    route.fulfill({
      contentType: 'application/javascript',
      body: 'window.grecaptcha = { ready: fn => fn(), execute: async () => "synthetic" };',
    }),
  );
  let success = false;
  await page.route('**/api/contact/send', (route) => route.fulfill({ json: { success } }));
  await page.goto('/contact');
  await page.locator('#contact-name').fill('Ada');
  await page.locator('#contact-email').fill('ada@example.test');
  const message = page.locator('#contact-message');
  await message.fill('Test message');
  const send = page.locator('form button[type="submit"]');
  await send.click();
  await expect(page.locator('form [role="alert"]').filter({ hasText: /@/ })).toBeVisible();
  await expect(send).toHaveAttribute('data-sent', 'false');
  await expect(message).toHaveValue('Test message');
  success = true;
  await send.click();
  await expect(send).toHaveAttribute('data-sent', 'true');
  await expect(send.locator('svg')).not.toHaveCSS('animation-name', 'none');
  await expect(message).toHaveValue('');
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await expect(send.locator('svg')).toHaveCSS('animation-name', 'none');
  await message.fill('Another draft');
  await expect(send).toHaveAttribute('data-sent', 'false');
  await expect(page.locator('form [role="status"]')).toHaveCount(0);
});

test('the evidence and experience routes stay accessible with reduced motion', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto(Routes.LANDING_PAGE);
  const proof = page.locator('a[href$="/contact-security/idempotency.test.ts"]');
  await expect(proof).toBeVisible();
  const options = page.locator('main button[aria-pressed]');
  await options.nth(1).click();
  await expect(proof).toHaveCount(0);
  await options.first().click();
  await expect(proof).toBeVisible();
  await expect(page.locator('[data-portrait="home"] svg')).toHaveCSS('transform', 'none');
  await expect(page.getByRole('banner').locator('a[href*="#"]')).toHaveCount(0);
  const experience = page.locator('main a[href="#experience"]');
  await experience.focus();
  await page.keyboard.press('Enter');
  await expect(page.locator('#experience-title')).toBeInViewport();
  await expect(page.locator('#experience')).toBeFocused();
  await page.goto(Routes.SERVICES);
  await page.locator('main a[href$="#experience"]').click();
  await expect(page.locator('#experience-title')).toBeInViewport();
  await expect(page.locator('#experience a[download]')).toBeVisible();
});

test('primary titles share an entrance and respect the motion preference', async ({ page }) => {
  await rememberCookieChoice(page);
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await page.addInitScript(() => {
    document.addEventListener('animationstart', (event) => {
      if (event.target instanceof Element) {
        const heading = event.target.closest('h1');
        if (heading) heading.dataset.entrance = event.animationName;
      }
    });
  });
  await page.goto('/');
  const title = page.getByRole('heading', { level: 1 });
  await expect(title).toHaveAttribute('data-entrance', /.+/);
  const entrance = (await title.getAttribute('data-entrance'))!;
  for (const name of [en.nav.services, en.nav.contact, en.nav.home]) {
    const nav = page.getByRole('banner').getByRole('navigation');
    await nav.getByRole('link', { name, exact: true }).click();
    await expect(nav.getByRole('link', { name, exact: true })).toHaveAttribute(
      'aria-current',
      'page',
    );
    await expect(title).toHaveAttribute('data-entrance', entrance);
  }

  await page.emulateMedia({ reducedMotion: 'reduce' });
  for (const path of ['/', '/services', '/contact']) {
    await page.goto(path);
    await expect(title).toBeVisible();
    await expect(title).not.toHaveAttribute('data-entrance', /.+/);
    const moving = await page
      .locator('h1 *, [data-enter]')
      .evaluateAll((nodes) =>
        nodes.some((node) => getComputedStyle(node).animationName !== 'none'),
      );
    expect(moving).toBe(false);
  }
});

test('artwork follows the viewport and stops when reduced motion is enabled', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  for (const [route, hero, detail] of [
    [Routes.LANDING_PAGE, '[data-portrait="home"] > div', '[data-study="design"]'],
    [Routes.SERVICES, '[data-assembly="services"]', '[data-kind="accessibility"]'],
  ] as const) {
    await page.emulateMedia({ reducedMotion: 'no-preference' });
    await page.goto(route);
    for (const selector of [hero, detail]) {
      const art = page.locator(selector);
      if (selector === detail) {
        await art.evaluate((el) => el.scrollIntoView({ block: 'center', behavior: 'instant' }));
      }
      const value = (name: string) =>
        art.evaluate((el, key) => Number(getComputedStyle(el).getPropertyValue(key)), name);
      // The fixed header is outside both the hero and the lower illustrations.
      await page.mouse.move(20, 20);
      await expect.poll(() => value('--px')).toBeLessThan(-0.7);
      await page.mouse.move(1420, 20);
      await expect.poll(() => value('--px')).toBeGreaterThan(0.7);
      const start = await value('--pose');
      await page.evaluate(() => window.scrollBy({ top: 100, behavior: 'instant' }));
      await expect.poll(() => value('--pose')).toBeGreaterThan(start);
    }
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await expect
      .poll(() =>
        page
          .locator(detail)
          .evaluate((el) => Number(getComputedStyle(el).getPropertyValue('--px'))),
      )
      .toBe(0);
  }
});

test('legacy inquiry links remain usable without listing old packages', async ({ page }) => {
  await page.goto('/contact?service=health-check');
  const topic = page.locator('#contact-topic');
  await expect(topic).toHaveValue('health-check');
  await expect(page.locator('#contact-website')).toBeVisible();
  await topic.selectOption('team');
  await expect(page.locator('#contact-website')).toBeHidden();
  await expect(topic.locator('option[value="health-check"]')).toHaveCount(0);
});

test('each decision opens its own named example', async ({ page }) => {
  await page.goto(Routes.SERVICES);
  const buttons = page.locator('#decisions button[aria-expanded]');
  await expect(buttons).toHaveCount(3);
  const ids = await buttons.evaluateAll((elements) =>
    elements.map((element) => element.getAttribute('aria-controls')),
  );
  expect(new Set(ids).size).toBe(3);
  for (const [index, id] of ids.entries()) {
    expect(id).toBeTruthy();
    const button = buttons.nth(index);
    const panel = page.locator(`[id="${id}"]`);
    if ((await button.getAttribute('aria-expanded')) === 'false') await button.click();
    await expect(button).toHaveAttribute('aria-expanded', 'true');
    await expect(panel).not.toHaveAttribute('inert');
    await expect(panel).toBeVisible();
    await expect(page.locator('#decisions [role="region"]:visible')).toHaveCount(1);
    await expect(panel).toHaveAttribute('aria-labelledby', (await button.getAttribute('id'))!);
    await expect(panel).toHaveAccessibleName(/\S/);
    await button.click();
    await expect(panel).toHaveAttribute('inert');
    await expect(panel).toBeHidden();
    await expect(button).toHaveAttribute('aria-expanded', 'false');
  }
});
