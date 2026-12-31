import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import path from 'node:path';
import { describe, test } from 'node:test';
import { fileURLToPath } from 'node:url';

const repoRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

const read = (relativePath: string) => readFileSync(path.join(repoRoot, relativePath), 'utf8');

const hexToRgb = (hex: string) => {
  const value = hex.replace('#', '');
  return {
    r: Number.parseInt(value.slice(0, 2), 16),
    g: Number.parseInt(value.slice(2, 4), 16),
    b: Number.parseInt(value.slice(4, 6), 16),
  };
};

const channel = (value: number) => {
  const scaled = value / 255;
  return scaled <= 0.04045 ? scaled / 12.92 : ((scaled + 0.055) / 1.055) ** 2.4;
};

const luminance = (hex: string) => {
  const { r, g, b } = hexToRgb(hex);
  return 0.2126 * channel(r) + 0.7152 * channel(g) + 0.0722 * channel(b);
};

const contrast = (foreground: string, background: string) => {
  const lighter = Math.max(luminance(foreground), luminance(background));
  const darker = Math.min(luminance(foreground), luminance(background));
  return (lighter + 0.05) / (darker + 0.05);
};

const token = (css: string, name: string, theme: 'light' | 'dark') => {
  const block =
    theme === 'dark'
      ? css.slice(css.indexOf("[data-theme='dark']"), css.indexOf("[data-theme='light']"))
      : css.slice(css.indexOf("[data-theme='light']"));
  const match = block.match(new RegExp(`${name}:\\s*(#[0-9a-fA-F]{6})`));
  assert.ok(match, `${theme} ${name}`);
  return match[1];
};

describe('phase 05 design foundations', () => {
  test('loads studio tokens and maps the live page palette onto them', () => {
    const globals = read('src/styles/globals.css');
    const studio = read('src/styles/studio.css');

    assert.equal(globals.includes("@import './studio.css';"), true);
    assert.equal(globals.includes('--bg-secondary: var(--studio-bg);'), true);
    assert.equal(globals.includes('--focus-ring: var(--studio-focus);'), true);
    assert.equal(studio.includes('--studio-font:'), true);
    assert.equal(studio.includes('--studio-display:'), true);
    assert.equal(studio.includes('--studio-touch: 48px;'), true);
    assert.equal(studio.includes("[data-theme='dark']"), true);
    assert.equal(studio.includes("[data-theme='light']"), true);
    assert.equal(studio.includes('prefers-reduced-motion: reduce'), true);
  });

  test('keeps studio text and actions above WCAG AA contrast', () => {
    const studio = read('src/styles/studio.css');

    for (const theme of ['light', 'dark'] as const) {
      const background = token(studio, '--studio-bg', theme);
      const text = token(studio, '--studio-text', theme);
      const muted = token(studio, '--studio-text-muted', theme);
      const accent = token(studio, '--studio-accent', theme);
      const ctaBg = token(studio, '--studio-cta-bg', theme);
      const ctaText = token(studio, '--studio-cta-text', theme);
      const focus = token(studio, '--studio-focus', theme);

      assert.equal(contrast(text, background) >= 4.5, true, `${theme} text`);
      assert.equal(contrast(muted, background) >= 4.5, true, `${theme} muted`);
      assert.equal(contrast(accent, background) >= 4.5, true, `${theme} accent`);
      assert.equal(contrast(ctaText, ctaBg) >= 4.5, true, `${theme} cta`);
      assert.equal(contrast(focus, background) >= 3, true, `${theme} focus`);
    }
  });

  test('gives studio primitives keyboard, wrap, and reduced-motion rules', () => {
    const button = read('src/components/studio/StudioButton/StudioButton.tsx');
    const buttonStyles = read('src/components/studio/StudioButton/StudioButton.module.scss');
    const name = read('src/components/studio/KineticName/KineticName.tsx');
    const title = read('src/components/studio/StudioTitle/StudioTitle.tsx');
    const titleStyles = read('src/components/studio/StudioTitle/StudioTitle.module.scss');
    const frame = read('src/components/studio/PortraitFrame/PortraitFrame.tsx');
    const frameStyles = read('src/components/studio/PortraitFrame/PortraitFrame.module.scss');
    const card = read('src/components/studio/OwnershipCard/OwnershipCard.tsx');
    const cardStyles = read('src/components/studio/OwnershipCard/OwnershipCard.module.scss');
    const eyebrowStyles = read('src/components/studio/StudioEyebrow/StudioEyebrow.module.scss');
    const shellStyles = read('src/components/studio/StudioShell/StudioShell.module.scss');

    assert.equal(button.includes("type = 'button'"), true);
    assert.equal(button.includes('className={sharedClassName}'), true);
    assert.equal(button.includes('href={href}'), true);
    assert.equal(buttonStyles.includes('min-height: var(--studio-touch)'), true);
    assert.equal(buttonStyles.includes('white-space: normal'), true);
    assert.equal(buttonStyles.includes('overflow-wrap: anywhere'), true);
    assert.equal(buttonStyles.includes(':focus-visible'), true);
    assert.equal(buttonStyles.includes('reduced-motion'), true);
    assert.equal(buttonStyles.includes('content: none'), true);
    assert.equal(name.includes('<StudioTitle'), true);
    assert.equal(title.includes('<h1'), true);
    assert.equal(titleStyles.includes('overflow: hidden'), true);
    assert.equal(titleStyles.includes('opacity: 0;'), false);
    assert.equal(titleStyles.includes('translateY(min(110%, 1.3em))'), true);
    assert.equal(frame.includes('opacity: 1') || frameStyles.includes('opacity: 1'), true);
    assert.equal(frame.includes('priority={priority}'), true);
    assert.equal(frame.includes('aria-hidden="true"'), true);
    assert.equal(frameStyles.includes('reduced-motion'), true);
    assert.equal(card.includes('whileInView'), true);
    assert.equal(card.includes('useReducedMotion'), true);
    assert.equal(cardStyles.includes('reduced-motion'), true);
    assert.equal(cardStyles.includes('opacity: 1'), true);
    // Card chrome stays visible; study keyframes may use fractional opacities like 0.12.
    assert.equal(/\bopacity:\s*0\s*;/.test(cardStyles), false);
    assert.equal(eyebrowStyles.includes('overflow-wrap: anywhere'), true);
    assert.equal(shellStyles.includes('grid-template-columns: 1fr'), true);
    assert.equal(shellStyles.includes('order: 2'), true);
  });

  test('aligns the MUI light fallback and leaves forbidden stack changes out', () => {
    const themeUtils = read('src/utils/themeUtils.ts');
    const packages = JSON.parse(read('package.json')) as {
      dependencies: Record<string, string>;
      devDependencies: Record<string, string>;
    };
    const app = read('src/pages/_app.tsx');
    const role = JSON.parse(read('public/locales/en/common.json')) as { role: string };

    assert.equal(themeUtils.includes("'--bg-secondary': '#f6f1e8'"), true);
    assert.equal(themeUtils.includes("'--bg-secondary': '#0c0d10'"), true);
    assert.equal(themeUtils.includes("'--bg-secondary': '#d7e6f6'"), false);
    assert.equal(themeUtils.includes("'--bg-secondary': '#f5f7fb'"), false);
    assert.equal(packages.dependencies.tailwindcss, undefined);
    assert.equal(packages.dependencies['framer-motion'], undefined);
    assert.equal(packages.devDependencies.tailwindcss, undefined);
    assert.equal(app.includes('<TechBackground />'), false);
    assert.equal(role.role, 'Senior Software Engineer · Independent Consultant');
  });
});
