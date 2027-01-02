import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import path from 'node:path';
import { describe, test } from 'node:test';
import { fileURLToPath } from 'node:url';

import {
  buildProfilePageSchema,
  buildWebsiteSchema,
  SITE_NAME,
  siteHomeUrl,
} from '@/constants/seo';
import { SOCIAL_PROFILE_URLS, SocialUrls } from '@/constants/social';

const repoRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const read = (relativePath: string) => readFileSync(path.join(repoRoot, relativePath), 'utf8');

const readCommon = (locale: string) =>
  JSON.parse(read(`public/locales/${locale}/common.json`)) as {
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
    const socialSource = read('src/constants/social.ts');
    const linksSource = read('src/components/UI/SocialMediaLinks/SocialMediaLinks.tsx');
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
      assert.equal(common.role, 'Senior Software Engineer');
      assert.match(common.services.seo.description, /Senior Software Engineer/);
      assert.match(common.contact.seo.description, /Senior Software Engineer/);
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

  test('prefers Rene Krajnc as the Google site name on each locale home page', () => {
    const head = read('src/components/layouts/PageLayout/PageHead/PageHead.tsx');
    const schema = buildWebsiteSchema('https://renekrajnc.com');

    assert.equal(SITE_NAME, 'Rene Krajnc');
    assert.equal(siteHomeUrl('https://renekrajnc.com'), 'https://renekrajnc.com/');
    assert.equal(siteHomeUrl('https://renekrajnc.com/'), 'https://renekrajnc.com/');
    assert.equal(schema['@type'], 'WebSite');
    assert.equal(schema.name, 'Rene Krajnc');
    assert.equal('alternateName' in schema, false);
    assert.equal(schema.url, 'https://renekrajnc.com/');
    assert.equal(schema.publisher['@id'], 'https://renekrajnc.com/#person');
    assert.equal(head.includes('buildWebsiteSchema'), true);
    assert.equal(head.includes('og:site_name'), true);
    assert.equal(head.includes('SITE_NAME'), true);
    assert.equal(head.includes('application-name'), true);
    assert.equal(head.includes('isHomePage'), true);
    assert.equal(head.includes("name: 'renekrajnc.com'"), false);
    assert.equal(JSON.stringify(schema).includes('"name":"renekrajnc.com"'), false);

    for (const locale of ['en', 'sl', 'de']) {
      const common = readCommon(locale);
      assert.match(common.landingPage.title, /^Rene Krajnc \|/);
      assert.match(common.contact.seo.title, /\| Rene Krajnc$/);
      assert.match(common.services.seo.title, /\| Rene Krajnc$/);
    }
  });
});
