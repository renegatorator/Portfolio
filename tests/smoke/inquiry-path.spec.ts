import { readFileSync } from 'node:fs';
import path from 'node:path';

import { expect, type Locator, type Page, test as base } from '@playwright/test';

import { InquiryTopics } from '../../src/constants/inquiryTopics';
import { Routes } from '../../src/constants/routes';
import { Themes } from '../../src/constants/theme';

const repoRoot = process.cwd();

type InquiryCopy = {
  hero: { cta: { contact: string } };
  cookies: { banner: { accept: string; ariaLabel: string } };
  nav: { contact: string; services: string };
  contact: {
    title: string;
    send: string;
    topicLabel: string;
    topics: Record<string, string>;
    website: string;
    servicesLink: string;
    validation: { nameRequired: string; emailRequired: string; messageRequired: string };
  };
  services: { primaryCta: string };
  footer: { links: { cookies: string } };
};

const readCommon = (locale: string): InquiryCopy =>
  JSON.parse(
    readFileSync(path.join(repoRoot, 'public', 'locales', locale, 'common.json'), 'utf8'),
  ) as InquiryCopy;

const locales = [
  { id: 'en', home: Routes.LANDING_PAGE, contact: Routes.CONTACT, services: Routes.SERVICES },
  { id: 'sl', home: '/sl', contact: '/sl/contact', services: '/sl/services' },
  { id: 'de', home: '/de', contact: '/de/contact', services: '/de/services' },
] as const;

const viewports = [
  { width: 320, height: 640 },
  { width: 390, height: 844 },
  { width: 768, height: 1024 },
  { width: 1440, height: 900 },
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

const boxesOverlap = (
  a: { x: number; y: number; width: number; height: number },
  b: { x: number; y: number; width: number; height: number },
) => a.x < b.x + b.width && a.x + a.width > b.x && a.y < b.y + b.height && a.y + a.height > b.y;

const expectInViewport = async (page: Page, control: Locator) => {
  const box = await control.boundingBox();
  const viewport = page.viewportSize();
  expect(box).toBeTruthy();
  expect(viewport).toBeTruthy();
  if (!box || !viewport) {
    return;
  }

  expect(box.y).toBeGreaterThanOrEqual(0);
  expect(box.y + box.height).toBeLessThanOrEqual(viewport.height + 1);
};

const expectUnobscured = async (page: Page, control: Locator, notice: Locator) => {
  await control.focus();
  await expect(control).toBeFocused();
  await expect(control).toBeVisible();
  await expectInViewport(page, control);

  const controlBox = await control.boundingBox();
  const noticeBox = await notice.boundingBox();
  expect(controlBox).toBeTruthy();
  expect(noticeBox).toBeTruthy();
  if (!controlBox || !noticeBox) {
    return;
  }

  expect(boxesOverlap(controlBox, noticeBox)).toBe(false);

  const hitNotice = await page.evaluate(
    ({ x, y }) => {
      const node = document.elementFromPoint(x, y);
      return Boolean(node?.closest('[role="dialog"]'));
    },
    { x: controlBox.x + controlBox.width / 2, y: controlBox.y + controlBox.height / 2 },
  );
  expect(hitNotice).toBe(false);
};

test('first visit keeps the notice from covering primary and contact controls', async ({
  page,
}) => {
  test.setTimeout(180_000);

  for (const locale of locales) {
    const copy = readCommon(locale.id);

    for (const theme of [Themes.DARK, Themes.LIGHT]) {
      for (const viewport of viewports) {
        await page.setViewportSize(viewport);
        await page.addInitScript((nextTheme) => {
          localStorage.setItem('theme', nextTheme);
        }, theme);
        await page.goto(locale.home);
        await expect(page.locator('html')).toHaveAttribute('data-theme', theme);

        const notice = page.getByRole('dialog', { name: copy.cookies.banner.ariaLabel });
        await expect(notice).toBeVisible();

        await expect(page.getByRole('heading', { level: 1, name: 'Rene Krajnc' })).toBeVisible();
        await expectInViewport(page, page.getByRole('heading', { level: 1, name: 'Rene Krajnc' }));

        const heroAction = page
          .locator('#main')
          .getByRole('link', { name: copy.hero.cta.contact })
          .first();
        await expectInViewport(page, heroAction);
        await expectUnobscured(page, heroAction, notice);

        await page.goto(locale.contact);
        const contactNotice = page.getByRole('dialog', { name: copy.cookies.banner.ariaLabel });
        await expect(contactNotice).toBeVisible();
        await page.locator('#contact-name').scrollIntoViewIfNeeded();
        await expectUnobscured(page, page.locator('#contact-name'), contactNotice);
        const send = page.getByRole('button', { name: copy.contact.send });
        await send.scrollIntoViewIfNeeded();
        await expectUnobscured(page, send, contactNotice);
      }
    }
  }
});

test('dismissing the notice returns focus and reopening stays usable', async ({ page }) => {
  const copy = readCommon('en');
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto(Routes.LANDING_PAGE);

  const notice = page.getByRole('dialog', { name: copy.cookies.banner.ariaLabel });
  await notice.getByRole('button', { name: copy.cookies.banner.accept }).click();
  await expect(notice).toBeHidden();
  await expect(page.locator('#main')).toBeFocused();

  await page.getByRole('button', { name: copy.footer.links.cookies }).click();
  await expect(notice).toBeInViewport();
  await expect(notice).toBeFocused();
  await notice.getByRole('button', { name: copy.cookies.banner.accept }).click();
  await expect(notice).toBeHidden();
  const opener = page.getByRole('button', { name: copy.footer.links.cookies });
  await expect(opener).toBeFocused();
  await expect(opener).toBeInViewport();
});

test('an explicit topic wins over a restored draft and keeps typed fields', async ({
  page,
  contactSends,
}) => {
  const copy = readCommon('en');
  await page.addInitScript(() => {
    localStorage.setItem('cookie-consent-v1', 'accepted');
  });
  await page.goto(Routes.CONTACT);
  await page.locator('#contact-name').fill('Ada Lovelace');
  await page.locator('#contact-email').fill('ada@example.test');
  await page.locator('#contact-topic').selectOption(InquiryTopics.NEXTJS);
  await page.locator('#contact-message').fill('Please keep this draft.');

  await page.getByRole('link', { name: copy.contact.servicesLink }).click();
  await expect(page).toHaveURL(/\/services$/);
  await page.getByRole('link', { name: copy.services.primaryCta }).click();

  await expect(page).toHaveURL(new RegExp(`/contact\\?service=${InquiryTopics.TEAM}$`));
  await expect(page.locator('#contact-topic')).toHaveValue(InquiryTopics.TEAM);
  await expect(page.locator('#contact-name')).toHaveValue('Ada Lovelace');
  await expect(page.locator('#contact-email')).toHaveValue('ada@example.test');
  await expect(page.locator('#contact-message')).toHaveValue('Please keep this draft.');
  await expect(page.getByLabel(copy.contact.website)).toBeHidden();

  await page.getByRole('button', { name: copy.contact.send }).click();
  expect(contactSends.count).toBe(0);
});

test('plain contact return restores the draft when the URL has no topic', async ({ page }) => {
  await page.addInitScript(() => {
    localStorage.setItem('cookie-consent-v1', 'accepted');
  });
  await page.goto(Routes.CONTACT);
  const copy = readCommon('en');
  await page.locator('#contact-name').fill('Ada Lovelace');
  await page.locator('#contact-topic').selectOption(InquiryTopics.TEAM);
  await page.getByRole('link', { name: copy.contact.servicesLink }).click();
  await expect(page).toHaveURL(/\/services$/);
  await page
    .getByRole('navigation', { name: 'Menu' })
    .getByRole('link', { name: copy.nav.contact })
    .click();

  await expect(page.locator('#contact-name')).toHaveValue('Ada Lovelace');
  await expect(page.locator('#contact-topic')).toHaveValue(InquiryTopics.TEAM);
  await expect(page).toHaveURL(/\/contact\?service=team$/);
});
