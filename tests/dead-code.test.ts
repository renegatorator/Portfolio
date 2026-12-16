import assert from 'node:assert/strict';
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import path from 'node:path';
import { describe, test } from 'node:test';
import { fileURLToPath } from 'node:url';

const repoRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

const read = (relativePath: string) => readFileSync(path.join(repoRoot, relativePath), 'utf8');

const walk = (dir: string, acc: string[] = []) => {
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    if (entry.name === 'node_modules' || entry.name === '.next') continue;
    const fullPath = path.join(dir, entry.name);
    if (entry.isDirectory()) walk(fullPath, acc);
    else if (/\.(ts|tsx)$/.test(entry.name)) acc.push(fullPath);
  }
  return acc;
};

const removedPaths = [
  'src/components/layouts/ComingSoonPage/ComingSoonPage.tsx',
  'src/components/layouts/ComingSoonPage/ComingSoonPage.module.scss',
  'src/components/UI/IconCard/IconCard.tsx',
  'src/components/UI/IconCard/IconCard.module.scss',
  'src/components/UI/ProgressBar/ProgressBar.tsx',
  'src/components/UI/ProgressBar/ProgressBar.module.scss',
  'src/constants/maintenance.ts',
];

describe('verified dead code', () => {
  test('deletes the coming soon page and the modules only it used', () => {
    for (const relativePath of removedPaths) {
      assert.equal(existsSync(path.join(repoRoot, relativePath)), false, relativePath);
    }

    const source = walk(path.join(repoRoot, 'src'))
      .map((file) => readFileSync(file, 'utf8'))
      .join('\n');

    assert.equal(source.includes('ComingSoonPage'), false);
    assert.equal(source.includes('IconCard'), false);
    assert.equal(source.includes('ProgressBar'), false);
    assert.equal(source.includes('constants/maintenance'), false);
    assert.equal(source.includes('comingSoon.'), false);
  });

  test('drops stale copy keys and still parses every locale', () => {
    for (const locale of ['en', 'sl', 'de']) {
      const common = JSON.parse(read(`public/locales/${locale}/common.json`)) as {
        title?: string;
        showMore?: string;
        showLess?: string;
        comingSoon?: unknown;
        about: { skills?: string; highlights?: unknown; capabilities: unknown };
        projects: {
          one?: string;
          two?: string;
          three?: string;
          page: {
            about?: string;
            stats?: string;
            keyFeatures?: string;
            screenshots?: string;
            carousel: { previous?: string; next?: string; galleryLabel: string };
          };
        };
        cookies: { banner: { learnMore?: string; accept: string } };
        workExperience: { overviewTitle?: string; downloadCv: string };
      };

      assert.equal(common.title, undefined);
      assert.equal(common.showMore, undefined);
      assert.equal(common.showLess, undefined);
      assert.equal(common.comingSoon, undefined);
      assert.equal(common.about.skills, undefined);
      assert.equal(common.about.highlights, undefined);
      assert.equal(typeof common.about.capabilities, 'object');
      assert.equal(common.projects.one, undefined);
      assert.equal(common.projects.two, undefined);
      assert.equal(common.projects.three, undefined);
      assert.equal(common.projects.page.about, undefined);
      assert.equal(common.projects.page.stats, undefined);
      assert.equal(common.projects.page.keyFeatures, undefined);
      assert.equal(common.projects.page.screenshots, undefined);
      assert.equal(common.projects.page.carousel.previous, undefined);
      assert.equal(common.projects.page.carousel.next, undefined);
      assert.equal(typeof common.projects.page.carousel.galleryLabel, 'string');
      assert.equal(common.cookies.banner.learnMore, undefined);
      assert.equal(typeof common.cookies.banner.accept, 'string');
      assert.equal(common.workExperience.overviewTitle, undefined);
      assert.equal(typeof common.workExperience.downloadCv, 'string');
    }
  });

  test('removes the unused cookie reject action and keeps the mounted canvas', () => {
    const context = read('src/context/CookieConsentContext.tsx');
    const banner = read('src/components/UI/CookieConsentBanner/CookieConsentBanner.tsx');
    const app = read('src/pages/_app.tsx');
    const packages = JSON.parse(read('package.json')) as {
      dependencies: Record<string, string>;
    };

    assert.equal(context.includes('reject:'), false);
    assert.equal(context.includes('const reject'), false);
    assert.equal(context.includes('closeBanner'), false);
    assert.equal(context.includes("REJECTED: 'rejected'"), true);
    assert.equal(banner.includes('reject'), false);
    assert.equal(banner.includes('accept'), true);
    assert.equal(app.includes('<TechBackground />'), false);
    assert.equal(typeof packages.dependencies.three, 'string');
    assert.equal(typeof packages.dependencies['@react-three/fiber'], 'string');
    assert.equal(typeof packages.dependencies['@react-three/drei'], 'string');
  });
});
