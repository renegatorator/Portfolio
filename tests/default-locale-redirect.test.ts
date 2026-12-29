import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import path from 'node:path';
import { describe, test } from 'node:test';
import { fileURLToPath } from 'node:url';

import {
  isHostedOnVercel,
  publicPathForDefaultLocaleRedirect,
} from '../src/utils/defaultLocaleRedirect';

const repoRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const read = (relativePath: string) => readFileSync(path.join(repoRoot, relativePath), 'utf8');

describe('default locale redirects', () => {
  test('strips a public /en prefix and leaves unprefixed English paths alone', () => {
    assert.equal(publicPathForDefaultLocaleRedirect('/', false), null);
    assert.equal(publicPathForDefaultLocaleRedirect('/services', false), null);
    assert.equal(publicPathForDefaultLocaleRedirect('/contact', false), null);
    assert.equal(publicPathForDefaultLocaleRedirect('/sl', false), null);
    assert.equal(publicPathForDefaultLocaleRedirect('/de', false), null);
    assert.equal(publicPathForDefaultLocaleRedirect('/images/rene-profile.jpg', false), null);
    assert.equal(publicPathForDefaultLocaleRedirect('/favicon.ico', false), null);
    assert.equal(publicPathForDefaultLocaleRedirect('/favicon-96.png', false), null);
    assert.equal(publicPathForDefaultLocaleRedirect('/en', false), '/');
    assert.equal(publicPathForDefaultLocaleRedirect('/en/services', false), '/services');
    assert.equal(publicPathForDefaultLocaleRedirect('/en/contact', false), '/contact');
    assert.equal(
      publicPathForDefaultLocaleRedirect('/en/images/rene-profile.jpg', false),
      '/images/rene-profile.jpg',
    );
    assert.equal(publicPathForDefaultLocaleRedirect('/english', false), null);
  });

  test('does not treat a Vercel internal default-locale prefix as a public /en visit', () => {
    assert.equal(publicPathForDefaultLocaleRedirect('/', true), null);
    assert.equal(publicPathForDefaultLocaleRedirect('/en', true), null);
    assert.equal(publicPathForDefaultLocaleRedirect('/en/services', true), null);
    assert.equal(
      publicPathForDefaultLocaleRedirect('/en/images/logo/logo-full-dark.png', true),
      null,
    );
    assert.equal(publicPathForDefaultLocaleRedirect('/en/favicon.ico', true), null);
    assert.equal(publicPathForDefaultLocaleRedirect('/en/favicon-96.png', true), null);
    assert.equal(publicPathForDefaultLocaleRedirect('/services', true), null);
    assert.equal(isHostedOnVercel('1', null), true);
    assert.equal(isHostedOnVercel(undefined, 'fra1::example'), true);
    assert.equal(isHostedOnVercel(undefined, null), false);
  });

  test('keeps the local /en guard and does not publish a Vercel /en catch-all', () => {
    const middleware = read('src/middleware.ts');
    const nextConfig = read('next.config.ts');

    assert.equal(existsSync(path.join(repoRoot, 'vercel.json')), false);
    assert.equal(middleware.includes('publicPathForDefaultLocaleRedirect'), true);
    assert.equal(middleware.includes('isHostedOnVercel'), true);
    assert.equal(middleware.includes("request.headers.get('x-vercel-id')"), true);
    assert.equal(nextConfig.includes('skipProxyUrlNormalize: true'), true);
  });
});
