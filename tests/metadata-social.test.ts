import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import path from 'node:path';
import { describe, test } from 'node:test';
import { fileURLToPath } from 'node:url';

import { buildProfilePageSchema } from '@/constants/seo';
import { SOCIAL_PROFILE_URLS, SocialUrls } from '@/constants/social';

const repoRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

const readCommon = (locale: string) =>
  JSON.parse(
    readFileSync(path.join(repoRoot, 'public', 'locales', locale, 'common.json'), 'utf8'),
  ) as {
    landingPage: { title: string; description: string };
    projects: { seo: { title: string; description: string } };
    contact: { seo: { title: string; description: string } };
    privacy: { seo: { title: string; description: string } };
  };

const requiredInDescription = (locale: string, description: string) => {
  const text = description.toLowerCase();
  assert.equal(text.includes('react'), true, locale);
  assert.equal(text.includes('next.js'), true, locale);
  assert.equal(text.includes('typescript'), true, locale);
  assert.equal(text.includes('international') || text.includes('mednarodn'), true, locale);
  assert.equal(text.includes('san francisco'), false);
  assert.equal(text.includes('united states'), false);
};

describe('metadata and social profiles', () => {
  test('limits sameAs to GitHub and LinkedIn', () => {
    assert.deepEqual(SOCIAL_PROFILE_URLS, [SocialUrls.GITHUB, SocialUrls.LINKEDIN]);
    const socialSource = readFileSync(path.join(repoRoot, 'src', 'constants', 'social.ts'), 'utf8');
    const linksSource = readFileSync(
      path.join(repoRoot, 'src', 'components', 'UI', 'SocialMediaLinks', 'SocialMediaLinks.tsx'),
      'utf8',
    );
    assert.equal(/facebook/i.test(socialSource), false);
    assert.equal(/facebook/i.test(linksSource), false);
  });

  test('uses the senior frontend title and consulting descriptions on the public routes', () => {
    for (const locale of ['en', 'sl', 'de']) {
      const common = readCommon(locale);
      const pages = [
        common.landingPage,
        common.projects.seo,
        common.contact.seo,
        common.privacy.seo,
      ];
      assert.equal(common.landingPage.title, 'Rene Krajnc | Senior Frontend Engineer');
      for (const page of pages) {
        requiredInDescription(locale, page.description);
      }
    }
  });

  test('adds a thin homepage profile node without a residence claim', () => {
    const schema = buildProfilePageSchema('https://renekrajnc.com', 'Rene Krajnc');
    assert.equal(schema['@type'], 'ProfilePage');
    assert.equal(schema.mainEntity.name, 'Rene Krajnc');
    assert.equal(JSON.stringify(schema).toLowerCase().includes('address'), false);
  });
});
