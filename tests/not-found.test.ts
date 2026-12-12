import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import path from 'node:path';
import { describe, test } from 'node:test';
import { fileURLToPath } from 'node:url';

const repoRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

const read = (relativePath: string) => readFileSync(path.join(repoRoot, relativePath), 'utf8');

const readCommon = (locale: string) =>
  JSON.parse(read(`public/locales/${locale}/common.json`)) as {
    notFound: {
      title: string;
      sentence: string;
      home: string;
      seo: { title: string; description: string };
    };
  };

const contentSecurityDirectives = [
  "default-src 'self'",
  "script-src 'self' 'unsafe-eval' 'unsafe-inline' https://www.google.com/recaptcha/ https://www.gstatic.com/recaptcha/ https://www.recaptcha.net/recaptcha/",
  "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com",
  "font-src 'self' https://fonts.gstatic.com data:",
  "img-src 'self' data: https: blob:",
  "connect-src 'self' https://vitals.vercel-insights.com https://www.google.com/recaptcha/ https://www.recaptcha.net/recaptcha/",
  "frame-src 'self' https://www.google.com/recaptcha/ https://recaptcha.google.com/recaptcha/ https://www.recaptcha.net/recaptcha/",
  "frame-ancestors 'self'",
  "base-uri 'self'",
  "form-action 'self'",
  "object-src 'none'",
  'upgrade-insecure-requests',
];

describe('not found page and production hardening', () => {
  test('disables production browser source maps and keeps the content security policy', () => {
    const config = read('next.config.ts');

    assert.equal(config.includes('productionBrowserSourceMaps: false'), true);
    assert.equal(config.includes('productionBrowserSourceMaps: true'), false);

    for (const directive of contentSecurityDirectives) {
      assert.equal(config.includes(directive), true, directive);
    }
  });

  test('renders one sentence and a link home inside the site layout', () => {
    const page = read('src/pages/404.tsx');

    assert.equal(page.includes('<PageLayout'), true);
    assert.equal(page.includes("t('notFound.sentence')"), true);
    assert.equal(page.includes("t('notFound.home')"), true);
    assert.equal(page.includes('href={Routes.LANDING_PAGE}'), true);
    assert.equal(page.includes('serverSideTranslations'), true);
  });

  test('translates the not found copy in every locale', () => {
    const expected = {
      en: {
        title: 'Page not found',
        sentence: 'This address is not part of the site.',
        home: 'Back to the homepage',
        seoTitle: 'Page not found | Rene Krajnc',
      },
      sl: {
        title: 'Stran ne obstaja',
        sentence: 'Ta naslov ni del spletnega mesta.',
        home: 'Nazaj na domačo stran',
        seoTitle: 'Stran ne obstaja | Rene Krajnc',
      },
      de: {
        title: 'Seite nicht gefunden',
        sentence: 'Diese Adresse gehört nicht zur Website.',
        home: 'Zur Startseite',
        seoTitle: 'Seite nicht gefunden | Rene Krajnc',
      },
    };

    for (const locale of ['en', 'sl', 'de'] as const) {
      const copy = readCommon(locale).notFound;
      const spec = expected[locale];

      assert.equal(copy.title, spec.title);
      assert.equal(copy.sentence, spec.sentence);
      assert.equal(copy.sentence.endsWith('.'), true);
      assert.equal(copy.sentence.split('.').filter((part) => part.trim()).length, 1);
      assert.equal(copy.home, spec.home);
      assert.equal(copy.seo.title, spec.seoTitle);
      assert.equal(copy.seo.description, spec.sentence);
    }
  });
});
