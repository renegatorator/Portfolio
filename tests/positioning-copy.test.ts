import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import path from 'node:path';
import { describe, test } from 'node:test';
import { fileURLToPath } from 'node:url';

const repoRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

const readCommon = (locale: string) => {
  const file = path.join(repoRoot, 'public', 'locales', locale, 'common.json');
  return JSON.parse(readFileSync(file, 'utf8')) as {
    role: string;
    availability: string;
    availabilityShort: string;
    hero: {
      headline: string;
      support: string;
      cta: { contact: string; services: string };
    };
    about: {
      description: string;
      military: string;
      methodology: string;
      capabilities: Record<string, { title: string; description: string }>;
    };
    contact: { invitation: string };
  };
};

const retired = ['Open to Work', 'Open to New Opportunities', 'Auf Jobsuche'];

describe('public positioning copy', () => {
  test('uses the approved English lines and the suggested German and Slovenian drafts', () => {
    const english = readCommon('en');
    const german = readCommon('de');
    const slovenian = readCommon('sl');

    assert.equal(english.role, 'Senior Frontend Engineer · Independent Consultant');
    assert.equal(english.availability, 'Open to new collaborations.');
    assert.equal(english.availabilityShort, 'Open to new collaborations.');
    assert.equal(english.hero.headline, 'I build and modernize web applications for companies.');
    assert.equal(
      english.hero.support,
      'I help teams improve the speed and accessibility of their applications, and tidy the code so they can add features more easily.',
    );
    assert.equal(english.hero.cta.contact, 'Write to me');
    assert.equal(english.hero.cta.services, 'View services');
    assert.equal(german.role, 'Senior Frontend Engineer · unabhängiger Berater');
    assert.equal(german.availability, 'Offen für neue Zusammenarbeit.');
    assert.equal(slovenian.role, 'Senior Frontend Engineer · neodvisni svetovalec');
    assert.equal(slovenian.availability, 'Odprt sem za nova sodelovanja.');
  });

  test('keeps AI out of the hero lines and translates the capability titles', () => {
    const locales = ['en', 'sl', 'de'].map(readCommon);
    for (const copy of locales) {
      const heroLines = [copy.role, copy.hero.headline, copy.hero.support, copy.availability];
      for (const line of heroLines) {
        assert.equal(line.includes('AI'), false);
        assert.equal(line.includes('KI'), false);
      }
    }

    const [english, slovenian, german] = locales;
    const keys = ['design', 'modernization', 'quality'];
    assert.deepEqual(Object.keys(english.about.capabilities), keys);
    assert.deepEqual(Object.keys(slovenian.about.capabilities), keys);
    assert.deepEqual(Object.keys(german.about.capabilities), keys);
    for (const key of keys) {
      assert.notEqual(
        slovenian.about.capabilities[key].title,
        english.about.capabilities[key].title,
      );
      assert.notEqual(german.about.capabilities[key].title, english.about.capabilities[key].title);
    }
    assert.equal(english.about.military.includes('army'), true);
    assert.equal(english.about.methodology.includes('Cursor'), true);
    assert.equal(english.about.methodology.includes('ChatGPT'), true);
    assert.equal(english.contact.invitation.length > 0, true);
  });

  test('removes the retired job-seeking phrases from every locale file', () => {
    for (const locale of ['en', 'sl', 'de']) {
      const text = readFileSync(
        path.join(repoRoot, 'public', 'locales', locale, 'common.json'),
        'utf8',
      );
      for (const phrase of retired) {
        assert.equal(text.includes(phrase), false, `${locale} still contains ${phrase}`);
      }
    }
  });
});
