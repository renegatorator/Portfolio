import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import path from 'node:path';
import { describe, test } from 'node:test';
import { fileURLToPath } from 'node:url';

const repoRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const read = (relativePath: string) => readFileSync(path.join(repoRoot, relativePath), 'utf8');

describe('alive premium motion', () => {
  test('keeps page-wide ambient motion CSS-only and paused when the tab is hidden', () => {
    const layout = read('src/components/layouts/PageLayout/PageLayout.tsx');
    const ambient = read('src/components/UI/AmbientField/AmbientField.tsx');
    const ambientStyles = read('src/components/UI/AmbientField/AmbientField.module.scss');
    const pause = read('src/utils/hooks/useDocumentMotionPause.ts');
    const app = read('src/pages/_app.tsx');
    const tokens = read('src/styles/studio.css');

    assert.equal(layout.includes('<AmbientField'), true);
    assert.equal(ambient.includes('aria-hidden="true"'), true);
    assert.equal(ambient.includes('useDocumentMotionPause'), true);
    assert.equal(pause.includes('data-motion-paused'), true);
    assert.equal(pause.includes('visibilitychange'), true);
    assert.equal(ambientStyles.includes('animation-play-state: paused'), true);
    assert.equal(
      ambientStyles.includes('prefers-reduced-motion: reduce') ||
        ambientStyles.includes('@include reduced-motion'),
      true,
    );
    assert.equal(app.includes('<TechBackground />'), false);
    assert.equal(tokens.includes('--studio-magnetic-pull-far'), true);
    assert.equal(tokens.includes('--studio-duration-ambient'), true);
  });

  test('animates capability studies and the contact ring without hover', () => {
    const study = read('src/components/studio/OwnershipCard/Study.tsx');
    const cardStyles = read('src/components/studio/OwnershipCard/OwnershipCard.module.scss');
    const card = read('src/components/studio/OwnershipCard/OwnershipCard.tsx');
    const contact = read('src/components/UI/ContactBand/ContactBand.module.scss');

    assert.equal(study.includes('ArchitectureArt'), true);
    assert.equal(study.includes('ModernizationArt'), true);
    assert.equal(study.includes('QualityArt'), true);
    assert.equal(study.includes('studyTwist'), false);
    assert.equal(card.includes('data-inview'), true);
    assert.equal(cardStyles.includes('archAssemble'), true);
    assert.equal(cardStyles.includes('legacyFade'), true);
    assert.equal(cardStyles.includes('signalSettle'), true);
    assert.equal(cardStyles.includes('signalFlow'), true);
    assert.equal(cardStyles.includes('studyTwist'), false);
    assert.equal(cardStyles.includes('overflow: visible'), true);
    assert.equal(cardStyles.includes('data-inview'), true);
    assert.equal(cardStyles.includes('rotate(360'), false);
    assert.equal(contact.includes('pulse-rings'), true);
    assert.equal(contact.includes('data-motion-paused'), true);

    const privacy = read('src/components/layouts/PrivacyPage/PrivacyPage.module.scss');
    const projects = read('src/components/layouts/ProjectsPage/ProjectsPage.module.scss');
    assert.equal(privacy.includes('data-motion-paused'), true);
    assert.equal(projects.includes('data-motion-paused'), true);
  });

  test('leans primary CTAs across the full viewport with shared studio tokens', () => {
    const button = read('src/components/studio/StudioButton/StudioButton.tsx');
    const buttonStyles = read('src/components/studio/StudioButton/StudioButton.module.scss');
    const magnetic = read('src/utils/hooks/useMagneticField.ts');
    const theme = read('src/components/UI/ThemeToggle/ThemeToggle.tsx');
    const themeStyles = read('src/components/UI/ThemeToggle/ThemeToggle.module.scss');
    const tokens = read('src/styles/studio.css');
    const contactPage = read('src/components/layouts/ContactPage/ContactPage.tsx');

    assert.equal(button.includes('useMagneticField'), true);
    assert.equal(button.includes("variant === 'primary'"), true);
    assert.equal(button.includes('followPointer'), false);
    assert.equal(button.includes('onPointerMove'), false);
    assert.equal(magnetic.includes('--studio-magnetic-pull-far'), true);
    assert.equal(magnetic.includes('innerWidth'), true);
    assert.equal(magnetic.includes('isOnscreen'), true);
    assert.equal(magnetic.includes('proximity * proximity * proximity'), true);
    assert.equal(magnetic.includes('requestAnimationFrame'), true);
    assert.equal(magnetic.includes("pointerType !== 'mouse'"), true);
    assert.equal(magnetic.includes('pointer: fine'), true);
    assert.equal(magnetic.includes('prefers-reduced-motion'), true);
    assert.equal(tokens.includes('--studio-magnetic-pull-far: 1.5'), true);
    assert.equal(tokens.includes('--studio-magnetic-pull-x: 5.5'), true);
    assert.equal(tokens.includes('--studio-magnetic-radius'), false);
    assert.equal(buttonStyles.includes('var(--pull-x'), true);
    assert.equal(buttonStyles.includes('.primary:not(:focus-visible)'), true);
    assert.equal(buttonStyles.includes('.secondary:not(:focus-visible)'), false);
    assert.equal(theme.includes('useMagneticField'), false);
    assert.equal(theme.includes('aria-pressed'), true);
    assert.equal(themeStyles.includes('--pull-x'), false);
    assert.equal(contactPage.includes('StudioButton'), true);
    assert.equal(contactPage.includes("t('contact.servicesLink')"), true);
  });

  test('shows a form-error sketch and localizes the illustration labels', () => {
    const sketch = read('src/components/UI/ReviewSketch/ReviewSketch.tsx');
    const sketchStyles = read('src/components/UI/ReviewSketch/ReviewSketch.module.scss');
    const services = read('src/components/layouts/ServicesPage/ServicesPage.tsx');
    const helper = read('src/constants/reviewSketchCopy.ts');

    assert.equal(sketch.includes('vagueError'), true);
    assert.equal(sketch.includes('fieldError'), true);
    assert.equal(sketch.includes('formScene'), true);
    assert.equal(sketch.includes('requestBar'), true);
    assert.equal(sketch.includes('upgradedLabel'), true);
    assert.equal(sketch.includes('readReviewSketchCopy'), true);
    assert.equal(helper.includes('services.sketch.'), true);
    assert.equal(services.includes('<ReviewSketch kind={key} playing={expanded} />'), true);
    assert.equal(
      sketchStyles.includes('color-mix(in srgb, #b42318 60%, var(--text-primary))'),
      true,
    );
    assert.equal(sketchStyles.includes('.errorBanner,\n  .fieldMessage'), true);
    assert.equal(
      sketchStyles.includes('color-mix(in srgb, #b42318 78%, var(--text-primary))'),
      false,
    );
    assert.equal(
      sketchStyles.includes('color-mix(in srgb, #b42318 72%, var(--text-primary))'),
      false,
    );

    for (const locale of ['en', 'sl', 'de']) {
      const common = JSON.parse(read(`public/locales/${locale}/common.json`)) as {
        services: {
          sketch: Record<string, string>;
        };
      };
      for (const key of [
        'emailLabel',
        'emailValue',
        'vagueError',
        'fieldError',
        'submit',
        'requestLabel',
        'slowLabel',
        'readyLabel',
        'currentLabel',
        'upgradedLabel',
      ]) {
        assert.equal(typeof common.services.sketch[key], 'string');
        assert.ok(common.services.sketch[key].length > 0, `${locale} ${key}`);
        assert.notEqual(common.services.sketch[key], `services.sketch.${key}`);
      }
    }

    const english = JSON.parse(read('public/locales/en/common.json')).services.sketch;
    const slovenian = JSON.parse(read('public/locales/sl/common.json')).services.sketch;
    const german = JSON.parse(read('public/locales/de/common.json')).services.sketch;
    assert.notEqual(slovenian.vagueError, english.vagueError);
    assert.notEqual(german.fieldError, english.fieldError);
  });
});
