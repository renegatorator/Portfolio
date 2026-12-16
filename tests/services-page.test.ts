import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import path from 'node:path';
import { describe, test } from 'node:test';
import { fileURLToPath } from 'node:url';

import { buildLocalisedUrl, buildServiceCatalogSchema } from '@/constants/seo';
import {
  formatProvisionalDollar,
  provisionalDollarPrices,
  serviceListPricesEur,
} from '@/constants/servicePrices';

const repoRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

const read = (relativePath: string) => readFileSync(path.join(repoRoot, relativePath), 'utf8');

const readCommon = (locale: string) =>
  JSON.parse(read(`public/locales/${locale}/common.json`)) as {
    services: {
      seo: { title: string; description: string };
      h1: string;
      proofBody: string;
    };
    legalNotice: { title: string; odr: string };
    terms: { title: string; sections: { extraWork: { body: string } } };
    workExperience: { experiences: { opteryx: { company: string; highlights: string[] } } };
  };

const hiddenMarkers = ['PLACEHOLDER', 'PLATZHALTER', '[[', 'TODO:', 'CONFIRM'];

describe('services, legal notice, and terms', () => {
  test('keeps the three provisional dollar prices in one config', () => {
    assert.deepEqual(provisionalDollarPrices, {
      accessibilityBundle: 3050,
      coreWebVitalsBundle: 2300,
      nextMigrationFrom: 4400,
    });
    assert.equal(
      formatProvisionalDollar('en', provisionalDollarPrices.accessibilityBundle),
      '$3,050',
    );
    assert.equal(
      formatProvisionalDollar('de', provisionalDollarPrices.coreWebVitalsBundle).includes('2.300'),
      true,
    );
    assert.equal(
      formatProvisionalDollar('sl', provisionalDollarPrices.nextMigrationFrom).includes('4.400'),
      true,
    );
    assert.equal(serviceListPricesEur.accessibilityBundle, 2690);
    assert.equal(serviceListPricesEur.coreWebVitalsBundle, 1990);
  });

  test('uses the approved English and German services titles', () => {
    const english = readCommon('en');
    const german = readCommon('de');
    const slovenian = readCommon('sl');

    assert.equal(
      english.services.seo.title,
      'Senior frontend consulting and technical audits | Rene Krajnc',
    );
    assert.equal(
      german.services.seo.title,
      'Senior-Frontend-Beratung und technische Prüfungen | Rene Krajnc',
    );
    assert.equal(english.services.h1.includes('product team'), true);
    assert.equal(german.services.h1.includes('Produktteam'), true);
    assert.notEqual(slovenian.services.h1, english.services.h1);
    assert.equal(slovenian.services.h1.includes('Opteryx'), false);
    assert.equal(/testimonial|strank/i.test(english.services.proofBody), false);
    assert.equal(
      read('src/components/layouts/ServicesPage/ServicesPage.tsx').includes('ops-tracker'),
      false,
    );

    for (const locale of ['en', 'de', 'sl']) {
      const serialized = JSON.stringify(readCommon(locale).services);
      for (const marker of hiddenMarkers) {
        assert.equal(serialized.includes(marker), false, `${locale} ${marker}`);
      }
      assert.equal(serialized.includes('Opteryx'), false, locale);
      assert.equal(serialized.includes('Ops Tracker'), false, locale);
      assert.equal(serialized.includes('ops-tracker'), false, locale);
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

    const schema = buildServiceCatalogSchema({
      pageUrl: 'https://renekrajnc.com/services',
      providerId: 'https://renekrajnc.com/#person',
      name: 'Rene Krajnc',
      description: 'Audits',
      pricedOffers: [{ name: 'Accessibility audit', price: 1490, priceCurrency: 'EUR' }],
      unpricedServices: [{ name: 'Long-term collaboration' }],
    });
    const serialized = JSON.stringify(schema);
    assert.equal(schema['@type'], 'Service');
    assert.equal(serialized.includes('"price":0'), false);
    assert.equal(serialized.includes('390'), false);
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
    const germanTerms = JSON.parse(read('public/locales/de/terms.json')) as {
      sections: { extraWork: { body: string } };
    };
    assert.equal(germanTerms.sections.extraWork.body.includes('90 €'), true);
    assert.equal(read('public/locales/en/common.json').includes('€90'), false);
  });
});
