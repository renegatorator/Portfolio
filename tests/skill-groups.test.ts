import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import path from 'node:path';
import { describe, test } from 'node:test';
import { fileURLToPath } from 'node:url';

import { engineeringPractices } from '@/constants/rene';

const repoRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

type Practice = { title: string; description: string };
const copy = (locale: string) =>
  JSON.parse(readFileSync(path.join(repoRoot, 'public', 'locales', locale, 'common.json'), 'utf8'))
    .about as { practiceTitle: string; practice: Record<string, Practice> };

describe('engineering practice', () => {
  const english = copy('en');
  for (const locale of ['en', 'sl', 'de']) {
    test(`explains each engineering skill in ${locale}`, () => {
      const about = copy(locale);
      assert.ok(about.practiceTitle.trim());
      assert.deepEqual(Object.keys(about.practice), [...engineeringPractices]);
      assert.equal('techStack' in about, false);
      for (const key of engineeringPractices) {
        const { title, description } = about.practice[key];
        assert.ok(title.trim() && description.trim());
        if (locale !== 'en') assert.notEqual(description, english.practice[key].description);
      }
    });
  }
});
