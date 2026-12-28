import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import path from 'node:path';
import { describe, test } from 'node:test';
import { fileURLToPath } from 'node:url';

const repoRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const read = (relativePath: string) => readFileSync(path.join(repoRoot, relativePath), 'utf8');

describe('follow-up navigation, timeline, and comparison', () => {
  test('keeps About off the primary menus and out of the comparison label', () => {
    const header = read('src/components/layouts/PageLayout/StickyHeader/StickyHeader.tsx');
    const lab = read('src/components/UI/InterfaceLab/InterfaceLab.tsx');

    assert.equal(header.includes('/#about'), false);
    assert.equal(
      header.includes("aria-current={isActiveLink(link.route) ? 'page' : undefined}"),
      true,
    );
    assert.equal(lab.includes('interfaceLab.run'), false);
    assert.equal(lab.includes('interfaceLab.replay'), true);
    assert.equal(lab.includes('faRotateLeft'), true);

    for (const locale of ['en', 'sl', 'de']) {
      const common = JSON.parse(read(`public/locales/${locale}/common.json`)) as {
        interfaceLab: { run?: string; replay: string; title: string };
      };
      assert.equal(common.interfaceLab.run, undefined);
      assert.equal(common.interfaceLab.replay.length > 0, true);
      assert.equal(
        /run comparison|zaženi primerjavo|vergleich starten/i.test(common.interfaceLab.title),
        false,
      );
    }
  });

  test('lets experience dates wrap inside a shared grid', () => {
    const card = read(
      'src/components/UI/WorkExperienceSection/WorkExperienceCard/WorkExperienceCard.module.scss',
    );
    const component = read(
      'src/components/UI/WorkExperienceSection/WorkExperienceCard/WorkExperienceCard.tsx',
    );

    assert.equal(card.includes('white-space: nowrap'), false);
    assert.equal(card.includes('minmax(0, 1fr)'), true);
    assert.equal(card.includes('column-gap: 28px'), true);
    assert.equal(card.includes('@container role'), true);
    assert.equal(component.includes('periodEnd'), true);
    assert.equal(component.includes('data-logo'), true);
    assert.equal(component.includes('data-experience'), true);
  });

  test('keeps portrait and services motion on scroll, not only on hover', () => {
    const hero = read('src/components/UI/HeroSection/HeroSection.tsx');
    const pose = read('src/utils/hooks/useViewportPose.ts');
    const assembly = read('src/components/UI/InterfaceAssembly/InterfaceAssembly.tsx');

    assert.equal(hero.includes('PortraitFrame'), true);
    assert.equal(hero.includes('registration'), false);
    assert.equal(hero.includes('edgeLight'), false);
    assert.equal(hero.includes('(hover: hover)'), false);
    assert.equal(
      read('src/components/studio/PortraitFrame/PortraitFrame.module.scss').includes(
        'studioPortraitFloat',
      ),
      true,
    );
    assert.equal(
      read('src/components/studio/PortraitFrame/PortraitFrame.module.scss').includes(
        'prefers-reduced-motion',
      ) ||
        read('src/components/studio/PortraitFrame/PortraitFrame.module.scss').includes(
          'reduced-motion',
        ),
      true,
    );
    assert.equal(pose.includes('scroll'), true);
    assert.equal(pose.includes("pointerType === 'touch'"), true);
    assert.equal(assembly.includes('translateZ'), false);
    assert.equal(
      read('src/components/UI/InterfaceAssembly/InterfaceAssembly.module.scss').includes(
        'translateZ',
      ),
      true,
    );
    assert.equal(
      read('src/components/layouts/ServicesPage/ServicesPage.tsx').includes('InterfaceAssembly'),
      true,
    );
    assert.equal(
      read('src/components/layouts/ServicesPage/ServicesPage.tsx').includes('ReviewSketch'),
      true,
    );
  });
});
