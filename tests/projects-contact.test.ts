import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import path from 'node:path';
import { describe, test } from 'node:test';
import { fileURLToPath } from 'node:url';

const repoRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

const read = (relativePath: string) => readFileSync(path.join(repoRoot, relativePath), 'utf8');

const readCommon = (locale: string) =>
  JSON.parse(read(`public/locales/${locale}/common.json`)) as {
    contact: {
      invitation: string;
      sendSuccess: string;
      socialMedia: { description: string };
    };
  };

describe('projects and contact pages', () => {
  test('leads with the overview and does not auto-advance or repeat the feature grid', () => {
    const showcase = read('src/components/UI/ProjectShowcase/ProjectShowcase.tsx');
    const carousel = read('src/components/UI/ScreenshotCarousel/useScreenshotCarousel.ts');
    const order = [
      '<ProjectHeader',
      'projects.data.${pk}.description',
      '<ProjectDecisions',
      '<ScreenshotCarousel',
    ].map((marker) => showcase.indexOf(marker));

    assert.deepEqual(
      order,
      [...order].sort((left, right) => left - right),
    );
    assert.equal(
      order.every((index) => index >= 0),
      true,
    );
    assert.equal(showcase.includes('ProjectFeatures'), false);
    assert.equal(carousel.includes('setInterval'), false);
    assert.equal(carousel.includes('AUTO_ADVANCE'), false);
  });

  test('keeps the contact page in the first person with a visible email', () => {
    const page = read('src/components/layouts/ContactPage/ContactPage.tsx');
    const styles = read('src/components/layouts/ContactPage/ContactPage.module.scss');

    assert.equal(page.includes('EmailAddresses.INFO'), true);
    assert.equal(page.includes('SocialUrls.GITHUB'), true);
    assert.equal(page.includes('SocialUrls.LINKEDIN'), true);
    assert.equal(page.includes('AvailabilityChip'), true);
    assert.equal(page.includes('DownloadCV'), true);
    assert.equal(page.includes('rene-profile.jpg'), true);
    assert.equal(/facebook/i.test(page), false);
    assert.equal(styles.includes('min-width: 400px'), false);

    for (const locale of ['en', 'sl', 'de']) {
      const contact = readCommon(locale).contact;
      const copy = `${contact.invitation} ${contact.sendSuccess} ${contact.socialMedia.description}`;
      assert.equal(/\bWe\b|\bWir\b|\bbomo\b/i.test(copy), false);
      assert.equal(/immediately|right away|sofort|takoj|bald|kmalu/i.test(copy), false);
    }

    assert.equal(readCommon('en').contact.sendSuccess, 'Thank you for your message. I will reply.');
  });
});
