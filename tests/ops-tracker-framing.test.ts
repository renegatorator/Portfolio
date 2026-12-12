import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import path from 'node:path';
import { describe, test } from 'node:test';
import { fileURLToPath } from 'node:url';

import { projects } from '@/constants/projects';

const repoRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

const readCommon = (locale: string) =>
  JSON.parse(
    readFileSync(path.join(repoRoot, 'public', 'locales', locale, 'common.json'), 'utf8'),
  ) as {
    projects: {
      data: { opsTracker: { tagline: string; description: string } };
      page: { description: string; ctaTrust: string };
    };
  };

const commercialClaims =
  /b2b|saas|production-grade|production-level|production-ready|produkcijsk|produktionsreif|produktionsstandard/i;

const projectCopy = (locale: string) => {
  const common = readCommon(locale);
  const ops = common.projects.data.opsTracker;
  return [
    ops.tagline,
    ops.description,
    common.projects.page.description,
    common.projects.page.ctaTrust,
  ].join('\n');
};

describe('Ops Tracker framing', () => {
  test('keeps a public source link without an open-source license flag', () => {
    const opsTracker = projects.find((project) => project.id === 'ops-tracker');
    assert.ok(opsTracker);
    assert.equal(opsTracker.isOpenSource, false);
    assert.equal(opsTracker.githubUrl, 'https://github.com/renegatorator/ops-tracker');
    assert.equal(opsTracker.demoUrl, 'https://ops-tracker.renekrajnc.com');

    const source = readFileSync(path.join(repoRoot, 'src', 'constants', 'projects.ts'), 'utf8');
    assert.match(source, /Confirmed open-source license/);
    assert.match(source, /Public source link/);

    const header = readFileSync(
      path.join(repoRoot, 'src', 'components', 'UI', 'ProjectShowcase', 'ProjectHeader.tsx'),
      'utf8',
    );
    assert.match(header, /project\.isOpenSource &&/);
  });

  test('frames the project as a demonstration in every locale', () => {
    const english = readCommon('en');
    const slovenian = readCommon('sl');
    const german = readCommon('de');

    assert.match(english.projects.data.opsTracker.description, /personal demonstration/);
    assert.match(english.projects.data.opsTracker.description, /not a product with customers/);
    assert.match(slovenian.projects.data.opsTracker.description, /osebna demonstracija/);
    assert.match(slovenian.projects.data.opsTracker.description, /ne izdelek s strankami/);
    assert.match(german.projects.data.opsTracker.description, /persönliche Demonstration/);
    assert.match(german.projects.data.opsTracker.description, /kein Produkt mit Kunden/);

    for (const locale of ['en', 'sl', 'de']) {
      assert.equal(commercialClaims.test(projectCopy(locale)), false, locale);
    }
  });
});
