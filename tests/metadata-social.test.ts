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
    role: string;
    seo: { imageAlt: string };
    landingPage: { title: string; description: string };
    services: { seo: { title: string; description: string } };
    projects: { seo: { title: string; description: string } };
    contact: { seo: { title: string; description: string } };
    privacy: { seo: { title: string; description: string } };
  };

const rejectsStaleLocation = (description: string) => {
  const text = description.toLowerCase();
  assert.equal(text.includes('san francisco'), false);
  assert.equal(text.includes('6+'), false);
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

  test('uses the senior software title and consulting descriptions on the public routes', () => {
    for (const locale of ['en', 'sl', 'de']) {
      const common = readCommon(locale);
      const pages = [
        common.landingPage,
        common.services.seo,
        common.projects.seo,
        common.contact.seo,
        common.privacy.seo,
      ];
      assert.equal(common.landingPage.title, 'Rene Krajnc | Senior Software Engineer');
      assert.match(common.landingPage.description, /Senior Software Engineer/);
      assert.match(common.role, /^Senior Software Engineer · /);
      assert.match(common.seo.imageAlt, /Senior Software Engineer/i);
      for (const page of pages) {
        assert.doesNotMatch(`${page.title} ${page.description}`, /senior frontend engineer/i);
        rejectsStaleLocation(page.description);
      }
    }
  });

  test('adds a thin homepage profile node without a residence claim', () => {
    const schema = buildProfilePageSchema(
      'https://renekrajnc.com',
      'https://renekrajnc.com/#person',
    );
    assert.equal(schema['@type'], 'ProfilePage');
    assert.equal(schema.mainEntity['@id'], 'https://renekrajnc.com/#person');
    assert.equal(JSON.stringify(schema).toLowerCase().includes('address'), false);
  });
});
