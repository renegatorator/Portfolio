import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import path from 'node:path';
import { describe, test } from 'node:test';
import { fileURLToPath } from 'node:url';

const repoRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

const read = (relativePath: string) => readFileSync(path.join(repoRoot, relativePath), 'utf8');

describe('phase 06 studio homepage', () => {
  test('mounts Direction A primitives on the homepage and keeps current public facts', () => {
    const landing = read('src/components/layouts/LandingPage/LandingPage.tsx');
    const hero = read('src/components/UI/HeroSection/HeroSection.tsx');
    const capabilities = read('src/components/UI/CapabilitySection/CapabilitySection.tsx');
    const contactBand = read('src/components/UI/ContactBand/ContactBand.tsx');
    const lab = read('src/components/UI/InterfaceLab/InterfaceLab.tsx');
    const header = read('src/components/layouts/PageLayout/StickyHeader/StickyHeader.module.scss');
    const layout = read('src/components/layouts/PageLayout/PageLayout.module.scss');
    const globals = read('src/styles/globals.css');
    const studio = read('src/styles/studio.css');
    const buttonStyles = read('src/components/studio/StudioButton/StudioButton.module.scss');
    const frame = read('src/components/studio/PortraitFrame/PortraitFrame.tsx');
    const frameStyles = read('src/components/studio/PortraitFrame/PortraitFrame.module.scss');
    const app = read('src/pages/_app.tsx');
    const motion = read('src/components/studio/StudioMotion/StudioMotion.tsx');
    const card = read('src/components/studio/OwnershipCard/OwnershipCard.tsx');
    const button = read('src/components/studio/StudioButton/StudioButton.tsx');
    const packages = JSON.parse(read('package.json')) as {
      dependencies: Record<string, string>;
    };

    assert.equal(hero.includes('KineticName'), true);
    const name = read('src/components/studio/KineticName/KineticName.tsx');
    const nameStyles = read('src/components/studio/KineticName/KineticName.module.scss');
    assert.equal(name.includes('{familyName}'), true);
    assert.equal(name.includes('aria-hidden="true"'), true);
    assert.equal(nameStyles.includes('Georgia'), false);
    assert.equal(nameStyles.includes('var(--studio-accent)'), true);
    assert.equal(nameStyles.includes('nth-child(2)'), false);
    assert.equal(hero.includes('PortraitFrame'), true);
    assert.equal(hero.includes('StudioShell'), true);
    assert.equal(hero.includes('StudioButton'), true);
    assert.equal(hero.includes("t('role')"), true);
    assert.equal(hero.includes('Senior Software Engineer'), false);
    assert.equal(hero.includes('faEnvelope'), true);
    assert.equal(hero.includes('animate'), true);
    assert.equal(capabilities.includes('OwnershipCard'), true);
    assert.equal(capabilities.includes('faSitemap'), true);
    assert.equal(capabilities.includes('faCode'), true);
    assert.equal(capabilities.includes('faMagnifyingGlass'), true);
    assert.equal(contactBand.includes('StudioButton'), true);
    assert.equal(contactBand.includes('icon={faEnvelope}'), true);
    assert.equal(contactBand.includes('animate'), false);
    assert.equal(landing.includes('<StudioMotion>'), true);
    assert.equal(motion.includes('LazyMotion'), true);
    assert.equal(motion.includes('domAnimation'), true);
    assert.equal(card.includes('whileInView'), true);
    assert.equal(card.includes('useReducedMotion'), true);
    assert.equal(card.includes('opacity: 1'), true);
    assert.equal(button.includes('animate = false'), true);
    assert.equal(landing.includes('<HeroSection'), true);
    assert.equal(landing.includes('<CapabilitySection'), true);
    assert.equal(landing.includes('<InterfaceLab'), true);
    assert.equal(lab.includes("t('interfaceLab.simulated')"), true);
    assert.equal(header.includes('var(--studio-bg)'), true);
    assert.equal(header.includes('.navLink:hover') || header.includes('&:hover'), true);
    assert.equal(header.includes('scaleX(0)'), true);
    assert.equal(header.includes('&.active::after'), true);
    assert.equal(header.includes('.navIndicator'), false);
    const navLinkBlock = header.slice(header.indexOf('.navLink {'), header.indexOf('.mobileNav {'));
    assert.equal(navLinkBlock.includes('background: var(--hover-primary)'), false);
    assert.equal(navLinkBlock.includes('background: transparent'), true);
    assert.equal(navLinkBlock.includes('bottom: 6px'), true);
    assert.equal(navLinkBlock.includes('height: 2px'), true);
    assert.equal(navLinkBlock.includes('left: 4px'), true);
    assert.equal(navLinkBlock.includes('right: 4px'), true);
    const activeAfter = navLinkBlock.slice(navLinkBlock.indexOf('&.active::after'));
    assert.equal(activeAfter.includes('transform: scaleX(1)'), true);
    assert.equal(activeAfter.includes('opacity: 0'), false);
    assert.equal(layout.includes('background: transparent'), true);
    assert.equal(studio.includes('--studio-ground:'), true);
    assert.equal(studio.includes('--studio-duration-sheen: 6.8s;'), true);
    assert.equal(buttonStyles.includes('studioSheen var(--studio-duration-sheen)'), true);
    assert.equal(frame.includes('<Contour />'), true);
    assert.equal(frame.includes('classes.mount'), true);
    assert.equal(frame.includes('classes.rail'), true);
    assert.equal(frame.includes('classes.rim'), true);
    assert.equal(frame.includes('classes.marks'), false);
    assert.equal(frame.includes('useViewportPose'), true);
    assert.equal(frameStyles.includes('studioRimPath'), true);
    assert.equal(frameStyles.includes('studioRingSpin'), false);
    assert.equal(frameStyles.includes('studioOrbit'), false);
    assert.equal(globals.includes('background-image: var(--studio-ground)'), true);
    assert.equal(globals.includes('rgba(14, 78, 171'), false);
    assert.equal(app.includes('<TechBackground />'), false);
    assert.equal(packages.dependencies.tailwindcss, undefined);
    assert.equal(packages.dependencies['framer-motion'], undefined);
    assert.equal(typeof packages.dependencies.motion, 'string');
    assert.equal(packages.dependencies.gsap, undefined);
    assert.equal(packages.dependencies.three !== undefined, true);

    for (const locale of ['en', 'sl', 'de']) {
      const copy = JSON.parse(read(`public/locales/${locale}/common.json`)) as {
        role: string;
        hero: { cta: { services: string } };
        interfaceLab: { simulated: string };
      };
      assert.equal(copy.role.includes('Senior Software Engineer'), true);
      assert.equal(copy.role.includes('Senior Frontend Engineer'), false);
      assert.equal(copy.hero.cta.services.length > 0, true);
      assert.equal(copy.interfaceLab.simulated.length > 0, true);
    }
  });
});
