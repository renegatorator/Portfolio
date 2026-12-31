import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import path from 'node:path';
import { describe, test } from 'node:test';
import { fileURLToPath } from 'node:url';

const repoRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const read = (relativePath: string) => readFileSync(path.join(repoRoot, relativePath), 'utf8');

describe('inquiry path repairs', () => {
  test('keeps the first-visit notice in document flow without post-hydration CLS', () => {
    const banner = read('src/components/UI/CookieConsentBanner/CookieConsentBanner.module.scss');
    const bannerTsx = read('src/components/UI/CookieConsentBanner/CookieConsentBanner.tsx');
    const context = read('src/context/CookieConsentContext.tsx');
    const document = read('src/pages/_document.tsx');
    const globals = read('src/styles/globals.css');
    const layout = read('src/components/layouts/PageLayout/PageLayout.tsx');
    const app = read('src/pages/_app.tsx');

    assert.equal(banner.includes('position: fixed'), false);
    assert.equal(banner.includes('bottom: 0'), false);
    assert.equal(banner.includes('backdrop-filter'), false);
    assert.equal(banner.includes('background: var(--bg-primary)'), true);
    assert.equal(banner.includes('display: contents'), true);
    assert.equal(banner.includes('min-height: 48px'), true);
    assert.equal(banner.includes('fadeIn'), false);
    assert.equal(banner.includes('@keyframes'), false);
    assert.equal(banner.includes('animation:'), false);
    assert.equal(bannerTsx.includes('data-cookie-banner'), true);
    assert.equal(bannerTsx.includes('!mounted || !isBannerOpen'), false);
    assert.equal(bannerTsx.includes('shouldRestoreFocusRef'), true);
    assert.equal(bannerTsx.includes('handleAccept'), true);
    assert.equal(context.includes('mounted &&'), false);
    assert.equal(context.includes('COOKIE_CONSENT_DATA_ATTR'), true);
    assert.equal(document.includes('cookieConsentInitScript'), true);
    assert.equal(read('src/utils/cookieConsentUtils.ts').includes('cookieConsentInitScript'), true);
    assert.equal(globals.includes('[data-cookie-banner]'), true);
    assert.equal(layout.includes('<CookieConsentBanner />'), true);
    assert.equal(app.includes('CookieConsentBanner'), false);
  });

  test('associates contact errors and uses a theme-aware placeholder color', () => {
    const form = read('src/components/forms/ContactForm/ContactForm.tsx');
    const styles = read('src/components/forms/ContactForm/ContactForm.module.scss');
    const hook = read('src/utils/hooks/useContactForm.ts');

    assert.equal(form.includes('id="contact-message-error"'), true);
    assert.equal(form.includes('contact-message-hint contact-message-error'), true);
    assert.equal(styles.includes('color: var(--text-secondary)'), true);
    assert.equal(styles.includes('opacity: 1'), true);
    assert.equal(hook.includes('restoreContactForm'), true);
    assert.equal(hook.includes('`${text}.`'), false);
  });

  test('keeps locale-appropriate contact name and email placeholders', () => {
    const en = JSON.parse(read('public/locales/en/common.json')) as {
      contact: { namePlaceholder: string; emailPlaceholder: string };
    };
    const de = JSON.parse(read('public/locales/de/common.json')) as {
      contact: { namePlaceholder: string; emailPlaceholder: string };
    };
    const sl = JSON.parse(read('public/locales/sl/common.json')) as {
      contact: { namePlaceholder: string; emailPlaceholder: string };
    };

    assert.equal(en.contact.namePlaceholder, 'Jane Smith');
    assert.equal(en.contact.emailPlaceholder, 'jane.smith@example.com');
    assert.equal(de.contact.namePlaceholder, 'Max Mustermann');
    assert.equal(de.contact.emailPlaceholder, 'max.mustermann@example.com');
    assert.equal(sl.contact.namePlaceholder, 'Janez Novak');
    assert.equal(sl.contact.emailPlaceholder, 'janez.novak@example.com');
    assert.equal(en.contact.namePlaceholder.includes('Janez'), false);
    assert.equal(de.contact.namePlaceholder.includes('Janez'), false);
  });

  test('documents that CI does not run the browser suites', () => {
    const ci = read('.github/workflows/ci.yml');
    const pkg = JSON.parse(read('package.json')) as { scripts: Record<string, string> };

    assert.equal(ci.includes('npm test'), true);
    assert.equal(ci.includes('test:smoke'), false);
    assert.equal(ci.includes('test:browser'), false);
    assert.equal(pkg.scripts['test:smoke'], 'node tests/run-smoke.mjs');
    assert.equal(pkg.scripts.test, 'node tests/run-security-tests.mjs');
  });
});
