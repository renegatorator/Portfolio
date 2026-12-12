import assert from 'node:assert/strict';
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import path from 'node:path';
import { describe, test } from 'node:test';
import { fileURLToPath } from 'node:url';

const repoRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const backgroundDir = path.join(repoRoot, 'src', 'components', 'background');

const read = (relativePath: string) => readFileSync(path.join(repoRoot, relativePath), 'utf8');

const walkSources = (dir: string): string[] =>
  readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const fullPath = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      return walkSources(fullPath);
    }
    return fullPath.endsWith('.ts') || fullPath.endsWith('.tsx') ? [fullPath] : [];
  });

describe('static background', () => {
  test('mounts one short reduced-motion field and no canvas', () => {
    const app = read('src/pages/_app.tsx');
    const field = read('src/components/background/StaticField.tsx');
    const styles = read('src/components/background/StaticField.module.scss');

    assert.equal(app.includes("from '@/components/background/StaticField'"), true);
    assert.equal(app.includes('<StaticField />'), true);
    assert.equal(app.includes('TechBackground'), false);
    assert.equal(app.includes("from '@/components/background'"), false);
    assert.equal(app.includes('requestAnimationFrame'), false);
    assert.equal(app.includes('<canvas'), false);

    assert.equal(field.includes('aria-hidden="true"'), true);
    assert.equal(field.includes('requestAnimationFrame'), false);
    assert.equal(field.includes('useEffect'), false);
    assert.equal(field.includes('<canvas'), false);
    assert.equal(/from ['"]three['"]/.test(field), false);
    assert.equal(field.includes('@react-three'), false);

    assert.equal((styles.match(/@keyframes/g) ?? []).length, 1);
    assert.equal(styles.includes('@keyframes draw-trace'), true);
    assert.equal(styles.includes('animation: draw-trace 1.4s ease-out forwards'), true);
    assert.equal(styles.includes('infinite'), false);
    assert.equal(styles.includes('prefers-reduced-motion: reduce'), true);
    assert.equal(styles.includes('animation: none'), true);
    assert.equal(styles.includes('pointer-events: none'), true);
    assert.equal(styles.includes('overflow: hidden'), true);
    assert.equal(styles.includes('100vw'), false);
    assert.equal(styles.includes('filter:'), false);
  });

  test('leaves Three.js unmounted and still in the repository', () => {
    const packageJson = read('package.json');
    assert.equal(packageJson.includes('"three":'), true);
    assert.equal(packageJson.includes('"@react-three/fiber":'), true);
    assert.equal(packageJson.includes('"@react-three/drei":'), true);

    for (const relativePath of [
      'src/components/background/TechBackground.tsx',
      'src/components/background/BackgroundCanvas.tsx',
      'src/components/background/Scene.tsx',
      'src/components/background/index.ts',
      'src/utils/hooks/useScrollParallax.ts',
    ]) {
      assert.equal(existsSync(path.join(repoRoot, relativePath)), true, relativePath);
    }

    const mountedGraph = walkSources(path.join(repoRoot, 'src')).filter((fullPath) => {
      const source = readFileSync(fullPath, 'utf8');
      return (
        /from ['"]three['"]/.test(source) ||
        source.includes('@react-three') ||
        source.includes('TechBackground') ||
        source.includes("from '@/components/background'") ||
        source.includes('requestAnimationFrame')
      );
    });

    for (const fullPath of mountedGraph) {
      const insideBackground = fullPath.startsWith(backgroundDir + path.sep);
      const parallaxHook = fullPath.endsWith(`${path.sep}useScrollParallax.ts`);
      assert.equal(insideBackground || parallaxHook, true, fullPath);
    }

    assert.equal(
      mountedGraph.some((fullPath) => fullPath.endsWith(`${path.sep}StaticField.tsx`)),
      false,
    );
  });
});
