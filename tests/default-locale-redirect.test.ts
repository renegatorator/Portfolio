import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import path from 'node:path';
import { describe, test } from 'node:test';
import { fileURLToPath } from 'node:url';

import { publicPathForDefaultLocaleRedirect } from '../src/utils/defaultLocaleRedirect';

const repoRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const read = (relativePath: string) => readFileSync(path.join(repoRoot, relativePath), 'utf8');

describe('default locale redirects', () => {
  test('strips a public /en prefix and leaves unprefixed English paths alone', () => {
    assert.equal(publicPathForDefaultLocaleRedirect('/', false), null);
    assert.equal(publicPathForDefaultLocaleRedirect('/services', false), null);
    assert.equal(publicPathForDefaultLocaleRedirect('/contact', false), null);
    assert.equal(publicPathForDefaultLocaleRedirect('/sl', false), null);
    assert.equal(publicPathForDefaultLocaleRedirect('/de', false), null);
    assert.equal(publicPathForDefaultLocaleRedirect('/en', false), '/');
    assert.equal(publicPathForDefaultLocaleRedirect('/en/services', false), '/services');
    assert.equal(publicPathForDefaultLocaleRedirect('/en/contact', false), '/contact');
    assert.equal(publicPathForDefaultLocaleRedirect('/english', false), null);
  });

  test('does not treat a Vercel internal default-locale prefix as a public /en visit', () => {
    assert.equal(publicPathForDefaultLocaleRedirect('/', true), null);
    assert.equal(publicPathForDefaultLocaleRedirect('/en', true), null);
    assert.equal(publicPathForDefaultLocaleRedirect('/en/services', true), null);
    assert.equal(publicPathForDefaultLocaleRedirect('/services', true), null);
  });

  test('keeps the Vercel /en redirects and the local middleware guard together', () => {
    const redirects = JSON.parse(read('vercel.json')) as {
      redirects: Array<{ source: string; destination: string; permanent: boolean }>;
    };
    const middleware = read('src/middleware.ts');
    const nextConfig = read('next.config.ts');

    assert.deepEqual(redirects.redirects, [
      { source: '/en', destination: '/', permanent: true },
      { source: '/en/', destination: '/', permanent: true },
      { source: '/en/:path*', destination: '/:path*', permanent: true },
    ]);
    assert.equal(middleware.includes('publicPathForDefaultLocaleRedirect'), true);
    assert.equal(middleware.includes("process.env.VERCEL === '1'"), true);
    assert.equal(nextConfig.includes('skipProxyUrlNormalize: true'), true);
  });
});
