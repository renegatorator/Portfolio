import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import path from 'node:path';
import { describe, test } from 'node:test';
import { fileURLToPath } from 'node:url';

const repoRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

const read = (relativePath: string) => readFileSync(path.join(repoRoot, relativePath), 'utf8');

describe('about block and contact band', () => {
  test('keeps the biography, grouped skills, visible email, and no homepage form', () => {
    const about = read('src/components/UI/AboutSection/AboutSection.tsx');
    const skills = read('src/components/UI/TechStack/TechStack.tsx');
    const contact = read('src/components/UI/ContactBand/ContactBand.tsx');

    assert.equal(about.includes('about.description'), true);
    assert.equal(about.includes('about.military'), true);
    assert.equal(about.includes('about.methodology'), true);
    assert.equal(about.includes('TechStack'), true);
    assert.equal(about.includes('ContactForm'), false);
    assert.equal(skills.includes('engineeringPractices'), true);
    assert.equal(skills.includes('showMore'), false);
    assert.match(skills, /<h2\b[^>]*>.*about\.practiceTitle/);
    assert.equal(skills.includes('<h3>'), true);
    assert.equal(contact.includes('EmailAddresses.INFO'), true);
    assert.equal(contact.includes('Routes.CONTACT'), true);
    assert.equal(contact.includes('DownloadCV'), false);
    assert.equal(contact.includes('ContactForm'), false);
    assert.equal(/facebook/i.test(contact), false);
  });
});
