import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import path from 'node:path';
import { describe, test } from 'node:test';
import { fileURLToPath } from 'node:url';

const repoRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

const read = (relativePath: string) => readFileSync(path.join(repoRoot, relativePath), 'utf8');

describe('technical background', () => {
  test('mounts the gear scene and leaves the sparse field out', () => {
    const app = read('src/pages/_app.tsx');

    assert.equal(app.includes("from '@/components/background'"), false);
    assert.equal(app.includes('<TechBackground />'), false);
    assert.equal(app.includes('StaticField'), false);
    assert.equal(
      existsSync(path.join(repoRoot, 'src/components/background/StaticField.tsx')),
      false,
    );
    assert.equal(
      existsSync(path.join(repoRoot, 'src/components/background/StaticField.module.scss')),
      false,
    );
    assert.equal(existsSync(path.join(repoRoot, 'src/components/background/HudLayer.tsx')), true);
    assert.equal(
      existsSync(path.join(repoRoot, 'src/components/background/NetworkLines.tsx')),
      true,
    );
    assert.equal(
      existsSync(path.join(repoRoot, 'src/components/background/DataFlowLayer.tsx')),
      true,
    );
  });

  test('keeps the previous density and rests the loop without a second frame clock', () => {
    const constants = read('src/constants/background.ts');
    const canvas = read('src/components/background/BackgroundCanvas.tsx');
    const scroll = read('src/utils/hooks/useScrollParallax.ts');
    const scene = read('src/components/background/Scene.tsx');
    const pulses = read('src/components/background/DataFlowLayer.tsx');
    const pointer = read('src/components/background/usePointerShift.ts');

    assert.equal(constants.includes('particleCount: 180'), true);
    assert.equal(constants.includes('particleCount: 110'), true);
    assert.equal(constants.includes('particleCount: 60'), true);
    assert.equal(constants.includes('showHud: true'), true);
    assert.equal(constants.includes('pulseCount: 10'), true);

    assert.equal(canvas.includes("document.visibilityState === 'hidden'"), true);
    assert.equal(canvas.includes('frameloop={frameloop}'), true);
    assert.equal(canvas.includes("hidden ? 'never'"), true);
    assert.equal(canvas.includes("prefersReducedMotion ? 'demand'"), true);
    assert.equal(scroll.includes('requestAnimationFrame'), false);
    assert.equal(scroll.includes('useFrame'), true);

    assert.equal(scene.includes('usePointerShift'), true);
    assert.equal(scene.includes('POINTER_SHIFT'), true);
    assert.equal(scene.includes('PARALLAX.yStrength'), true);
    assert.equal(pointer.includes("addEventListener('pointermove'"), true);
    assert.equal(pointer.includes("addEventListener('pointerup'"), true);
    assert.equal(pointer.includes('requestAnimationFrame'), false);

    assert.equal(pulses.includes('placeRestingPulses'), true);
  });
});
