import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import path from 'node:path';
import { describe, test } from 'node:test';
import { fileURLToPath } from 'node:url';

const repoRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

const read = (relativePath: string) => readFileSync(path.join(repoRoot, relativePath), 'utf8');

describe('homepage section order', () => {
  test('renders the six sections in order and keeps one skill list', () => {
    const landing = read('src/components/layouts/LandingPage/LandingPage.tsx');
    const hero = read('src/components/UI/HeroSection/HeroSection.tsx');
    const about = read('src/components/UI/AboutSection/AboutSection.tsx');
    const selected = read('src/components/UI/SelectedWorkPreview/SelectedWorkPreview.tsx');
    const order = [
      '<HeroSection',
      '<CapabilitySection',
      '<InterfaceLab',
      '<WorkExperienceSection',
      '<AboutSection',
      '<ContactBand',
    ].map((name) => landing.indexOf(name));

    assert.deepEqual(
      order,
      [...order].sort((left, right) => left - right),
    );
    assert.equal(
      order.every((index) => index >= 0),
      true,
    );
    assert.equal(landing.includes('SelectedWorkPreview'), false);
    assert.equal(landing.includes('TechStack'), false);
    assert.equal(landing.includes('ProjectShowcase'), false);
    assert.equal(selected.includes('ProjectShowcase'), false);
    assert.equal(selected.includes('ProjectTechStack'), false);
    assert.equal(selected.includes('projects.data.opsTracker.description'), false);
    assert.equal(about.includes('TechStack'), true);
    assert.equal(about.includes('about.capabilities.'), false);
    assert.ok(hero.indexOf('heroContent') < hero.indexOf('heroPortraitWrap'));
  });
});
