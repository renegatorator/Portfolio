import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import path from 'node:path';
import { describe, test } from 'node:test';
import { fileURLToPath } from 'node:url';

import { buildLocalisedUrl, buildServiceSchema } from '@/constants/seo';

const repoRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

const read = (relativePath: string) => readFileSync(path.join(repoRoot, relativePath), 'utf8');

const readCommon = (locale: string) =>
  JSON.parse(read(`public/locales/${locale}/common.json`)) as {
    services: {
      seo: { title: string; description: string };
      h1: string;
      examples: Record<string, { title: string; approach: string; check: string }>;
    };
    legalNotice: { title: string; odr: string };
    workExperience: { experiences: Record<string, unknown> };
  };

const hiddenMarkers = ['PLACEHOLDER', 'PLATZHALTER', '[[', 'TODO:', 'CONFIRM'];

describe('services, legal notice, and terms', () => {
  test('presents long-term collaboration and examples without a public rate card', () => {
    const english = readCommon('en');
    assert.equal(english.services.h1, 'A long-term partner for your frontend');
    assert.notEqual(readCommon('de').services.h1, english.services.h1);
    assert.notEqual(readCommon('sl').services.h1, english.services.h1);
    for (const locale of ['en', 'de', 'sl']) {
      const common = readCommon(locale);
      const serialized = JSON.stringify(common.services);
      const terms = read(`public/locales/${locale}/terms.json`);
      const forbidden =
        /[€$]|\b(?:EUR|USD)\b|fixed.price|Festpreis|fiksn\w* (?:cen|paket)|15[- ]?(?:%|odstotni)|health check/i;
      assert.doesNotMatch(serialized, forbidden);
      assert.doesNotMatch(terms, forbidden);
      assert.deepEqual(Object.keys(common.services.examples), [
        'accessibility',
        'performance',
        'nextjs',
      ]);
      for (const entry of Object.values(common.services.examples)) {
        assert.ok(entry.title && entry.approach && entry.check);
      }
      for (const marker of hiddenMarkers) {
        assert.equal(serialized.includes(marker), false, `${locale} ${marker}`);
      }
      assert.equal(serialized.includes('Opteryx'), false, locale);
      assert.equal(serialized.includes('Ops Tracker'), false, locale);
      assert.equal(serialized.includes('ops-tracker'), false, locale);
    }
  });

  test('keeps prices and packaged offers out of the whole inquiry journey', () => {
    for (const locale of ['en', 'sl', 'de']) {
      const { nav, hero, contact, footer, interfaceLab } = JSON.parse(
        read(`public/locales/${locale}/common.json`),
      );
      assert.equal(nav.services, footer.links.services);
      assert.doesNotMatch(
        JSON.stringify({ nav, hero, contact, footer, interfaceLab }),
        /\d\s*€|[$€]\s*\d|prices|preisliste|festpreis|cenik|fixed.price|health check/i,
      );
    }
  });

  test('points German legal notice at impressum and omits review markup', () => {
    assert.equal(
      buildLocalisedUrl('https://renekrajnc.com', 'de', '/legal-notice'),
      'https://renekrajnc.com/de/impressum',
    );
    assert.equal(
      buildLocalisedUrl('https://renekrajnc.com', 'sl', '/services'),
      'https://renekrajnc.com/sl/services',
    );

    const schema = buildServiceSchema({
      pageUrl: 'https://renekrajnc.com/services',
      providerId: 'https://renekrajnc.com/#person',
      name: 'Rene Krajnc',
      description: 'Working together',
    });
    const serialized = JSON.stringify(schema);
    assert.equal(schema['@type'], 'Service');
    assert.doesNotMatch(serialized, /price|Offer|currency/i);
    assert.equal(serialized.includes('Review'), false);
    assert.equal(serialized.includes('aggregateRating'), false);
    assert.equal(serialized.includes('review'), false);

    const sitemap = read('public/sitemap.xml');
    for (const url of [
      'https://renekrajnc.com/services',
      'https://renekrajnc.com/de/services',
      'https://renekrajnc.com/sl/services',
      'https://renekrajnc.com/legal-notice',
      'https://renekrajnc.com/de/impressum',
      'https://renekrajnc.com/sl/legal-notice',
      'https://renekrajnc.com/terms',
      'https://renekrajnc.com/de/terms',
      'https://renekrajnc.com/sl/terms',
    ]) {
      assert.equal(sitemap.includes(url), true, url);
    }

    const middleware = read('src/middleware.ts');
    assert.equal(middleware.includes("pathname === '/impressum' && locale !== 'de'"), true);
    assert.equal(middleware.includes("pathname === '/legal-notice' && locale === 'de'"), true);
    assert.equal(middleware.includes("redirectUrl.pathname = '/legal-notice'"), true);
    assert.equal(middleware.includes("redirectUrl.pathname = '/impressum'"), true);
    assert.equal(read('src/pages/impressum/index.tsx').includes('redirect:'), false);
    assert.equal(read('src/pages/legal-notice/index.tsx').includes('redirect:'), false);

    const terms = read('src/components/layouts/TermsPage/TermsPage.tsx');
    assert.equal(terms.includes('Draft terms for legal review.'), true);
    assert.equal(terms.includes('Payment terms stay unpublished'), true);
    assert.equal(readCommon('en').workExperience.experiences.opteryx, undefined);
    assert.equal(readCommon('sl').legalNotice.title, 'Pravno obvestilo');
    for (const locale of ['en', 'sl', 'de']) {
      const terms = JSON.parse(read(`public/locales/${locale}/terms.json`));
      assert.ok(terms.sections.scope.body && terms.sections.extraWork.body);
      assert.ok(terms.sections.vat.body && terms.sections.liability.body);
    }
  });
});
