import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import path from 'node:path';
import { describe, test } from 'node:test';
import { fileURLToPath } from 'node:url';

const repoRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

const read = (relativePath: string) => readFileSync(path.join(repoRoot, relativePath), 'utf8');

const readCommon = (locale: string) =>
  JSON.parse(read(`public/locales/${locale}/common.json`)) as {
    hero: {
      stack: string;
      portraitAlt: string;
      proof: { years: string; collaboration: string };
      stats?: unknown;
    };
  };

describe('homepage hero', () => {
  test('uses the photograph, one control per action, and the three proof points', () => {
    const hero = read('src/components/UI/HeroSection/HeroSection.tsx');
    const head = read('src/components/layouts/PageLayout/PageHead/PageHead.tsx');
    const order = [
      '<StudioEyebrow>',
      '<KineticName',
      "t('role')",
      "t('hero.support')",
      "t('hero.cta.contact')",
      "t('hero.cta.services')",
      '<PortraitFrame',
      "t('hero.proof.years'",
      "t('hero.proof.collaboration')",
      "t('hero.stack')",
    ].map((marker) => hero.indexOf(marker));

    assert.deepEqual(
      order,
      [...order].sort((left, right) => left - right),
    );
    assert.equal(
      order.every((index) => index >= 0),
      true,
    );
    assert.equal(hero.includes('/images/rene-profile.jpg'), true);
    assert.equal(hero.includes('rene-anime'), false);
    assert.equal(hero.includes('StatCard'), false);
    assert.equal(hero.includes('width={708}'), true);
    assert.equal(hero.includes('height={593}'), true);
    assert.equal(hero.includes('priority'), true);
    assert.equal(hero.includes('<StudioButton'), true);
    assert.equal(hero.includes('component={Link}'), false);
    assert.equal(hero.includes("t('consultant')"), true);
    assert.equal(hero.includes('href="#experience"'), true);
    assert.equal(head.includes('rene-anime'), false);
    assert.equal(head.includes('rel="preload"'), false);
  });

  test('names the photograph and drops the seniority stat in every locale', () => {
    for (const locale of ['en', 'sl', 'de']) {
      const copy = readCommon(locale);
      const serialized = JSON.stringify(copy.hero);

      assert.equal(copy.hero.stats, undefined);
      assert.equal(serialized.includes('Frontend Level'), false);
      assert.equal(serialized.includes('Frontend nivo'), false);
      assert.equal(serialized.includes('Frontend Niveau'), false);
      assert.equal(serialized.includes('SaaS'), false);
      assert.equal(serialized.includes('Opteryx'), false);
      assert.equal(copy.hero.proof.years.includes('{{count}}'), true);
      assert.equal(copy.hero.portraitAlt.length > 0, true);
    }

    const english = readCommon('en');
    assert.equal(english.hero.portraitAlt, 'Portrait of Rene Krajnc');
    assert.equal(english.hero.proof.collaboration, 'Teams in Europe and the US');
    assert.equal(english.hero.stack, 'React · Next.js · TypeScript');
    assert.equal(english.hero.proof.years, '{{count}}+ years of experience');
  });
});
