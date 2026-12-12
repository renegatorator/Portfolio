import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import path from 'node:path';
import { describe, test } from 'node:test';
import { fileURLToPath } from 'node:url';

const repoRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

const read = (relativePath: string) => readFileSync(path.join(repoRoot, relativePath), 'utf8');

describe('homepage capability, experience, and selected work presentation', () => {
  test('keeps four capabilities, one role heading, and a short preview', () => {
    const capabilities = read('src/components/UI/CapabilitySection/CapabilitySection.tsx');
    const capabilityStyles = read(
      'src/components/UI/CapabilitySection/CapabilitySection.module.scss',
    );
    const card = read(
      'src/components/UI/WorkExperienceSection/WorkExperienceCard/WorkExperienceCard.tsx',
    );
    const selected = read('src/components/UI/SelectedWorkPreview/SelectedWorkPreview.tsx');
    const mark = read('src/components/UI/WorkExperienceSection/ExperienceMark.tsx');

    for (const key of ['architecture', 'ownership', 'quality', 'ai']) {
      assert.equal(capabilities.includes(`key: '${key}'`), true);
    }
    assert.equal(capabilities.includes('deviceLaptop'), false);
    assert.equal(capabilityStyles.includes('repeat(4, minmax(0, 1fr))'), true);
    assert.equal(capabilityStyles.includes('repeat(2, minmax(0, 1fr))'), true);
    assert.equal(card.includes('component="h3"'), true);
    assert.equal(card.split('component="h3"').length, 2);
    assert.equal(selected.includes('projects.data.opsTracker.description'), false);
    assert.equal(selected.includes('projects.data.opsTracker.features'), false);
    assert.equal(selected.includes('ProjectShowcase'), false);
    assert.equal(selected.includes('Routes.PROJECTS'), true);
    assert.equal(selected.includes('width={1532}'), true);
    assert.equal(selected.includes('height={871}'), true);
    assert.equal(mark.includes('data-mark="monogram"'), false);
  });
});
