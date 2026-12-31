import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import path from 'node:path';
import { describe, test } from 'node:test';
import { fileURLToPath } from 'node:url';

import { readReviewSketchCopy, REVIEW_SKETCH_COPY_KEYS } from '../src/constants/reviewSketchCopy';

const repoRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const read = (relativePath: string) => readFileSync(path.join(repoRoot, relativePath), 'utf8');
const readCommon = (locale: string) =>
  JSON.parse(read(`public/locales/${locale}/common.json`)) as Record<string, unknown>;

const lookup = (data: Record<string, unknown>, keyPath: string): unknown => {
  let current: unknown = data;
  for (const part of keyPath.split('.')) {
    if (!current || typeof current !== 'object' || !(part in current)) {
      return undefined;
    }
    current = (current as Record<string, unknown>)[part];
  }
  return current;
};

describe('review sketch localization', () => {
  test('keeps every sketch string in en, sl, and de without echoing key paths', () => {
    for (const locale of ['en', 'sl', 'de']) {
      const common = readCommon(locale);
      for (const key of REVIEW_SKETCH_COPY_KEYS) {
        const pathKey = `services.sketch.${key}`;
        const value = lookup(common, pathKey);
        assert.equal(typeof value, 'string', `${locale} ${pathKey}`);
        assert.ok((value as string).length > 0, `${locale} ${pathKey} empty`);
        assert.notEqual(value, pathKey, `${locale} ${pathKey} unresolved`);
        assert.equal(
          (value as string).startsWith('services.sketch.'),
          false,
          `${locale} ${pathKey} looks like a raw key`,
        );
      }
    }

    const english = readCommon('en').services as { sketch: Record<string, string> };
    const slovenian = readCommon('sl').services as { sketch: Record<string, string> };
    const german = readCommon('de').services as { sketch: Record<string, string> };
    assert.notEqual(slovenian.sketch.vagueError, english.sketch.vagueError);
    assert.notEqual(german.sketch.fieldError, english.sketch.fieldError);
    assert.notEqual(slovenian.sketch.submit, english.sketch.submit);
  });

  test('resolves sketch copy through the shared helper used by ReviewSketch', () => {
    const sketch = read('src/components/UI/ReviewSketch/ReviewSketch.tsx');
    const services = read('src/components/layouts/ServicesPage/ServicesPage.tsx');
    const helper = read('src/constants/reviewSketchCopy.ts');

    assert.equal(sketch.includes('readReviewSketchCopy'), true);
    assert.equal(sketch.includes('useTranslation'), true);
    assert.equal(sketch.includes('copy={sketchCopy}'), false);
    assert.equal(services.includes('sketchCopy'), false);
    assert.equal(services.includes('<ReviewSketch kind={key} playing={expanded} />'), true);
    assert.equal(helper.includes('services.sketch.'), true);

    const english = readCommon('en');
    const t = (key: string) => {
      const value = lookup(english, key);
      return typeof value === 'string' ? value : key;
    };
    const copy = readReviewSketchCopy(t);
    for (const key of REVIEW_SKETCH_COPY_KEYS) {
      assert.equal(copy[key].startsWith('services.sketch.'), false, key);
      assert.notEqual(copy[key], `services.sketch.${key}`, key);
    }

    assert.throws(
      () => readReviewSketchCopy((key) => key),
      /Missing review sketch translation: services\.sketch\./,
    );
  });

  test('keeps InterfaceLab scenario copy present in every locale', () => {
    const lab = read('src/components/UI/InterfaceLab/InterfaceLab.tsx');
    assert.equal(lab.includes("t('interfaceLab.scenarios'"), true);

    for (const locale of ['en', 'sl', 'de']) {
      const scenarios = lookup(readCommon(locale), 'interfaceLab.scenarios') as Record<
        string,
        Record<string, string>
      >;
      assert.equal(typeof scenarios, 'object');
      for (const id of ['duplicate', 'offline', 'search']) {
        assert.equal(typeof scenarios[id], 'object', `${locale} ${id}`);
        for (const field of [
          'label',
          'event',
          'explanation',
          'beforeTitle',
          'afterTitle',
          'beforeConsequence',
          'afterConsequence',
        ]) {
          const value = scenarios[id][field];
          assert.equal(typeof value, 'string', `${locale} ${id}.${field}`);
          assert.ok(value.length > 0, `${locale} ${id}.${field}`);
          assert.equal(value.startsWith('interfaceLab.'), false, `${locale} ${id}.${field}`);
        }
      }
    }
  });
});
