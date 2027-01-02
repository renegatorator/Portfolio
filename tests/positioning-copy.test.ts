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
    consultant: string;
    availability: string;
    availabilityShort: string;
    hero: {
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
  test('presents software engineering with a frontend specialty in all three languages', () => {
    const english = readCommon('en');
    const german = readCommon('de');
    const slovenian = readCommon('sl');

    for (const copy of [english, slovenian, german]) {
      assert.equal(copy.role, 'Senior Software Engineer');
      assert.match(copy.hero.support, /frontend|uporabniških vmesnikov/i);
      assert.match(copy.hero.support, /React.*Next\.js/);
      assert.ok(copy.hero.cta.contact.trim());
    }
    assert.equal(english.consultant, 'Independent consultant');
    assert.equal(english.hero.cta.services, 'How I work');
    assert.equal(german.consultant, 'Unabhängiger Berater');
    assert.equal(german.availability, 'Ich bin offen für neue Projekte.');
    assert.equal(slovenian.consultant, 'Neodvisni svetovalec');
  });

  test('keeps AI out of the hero lines and translates the capability titles', () => {
    const locales = ['en', 'sl', 'de'].map(readCommon);
    for (const copy of locales) {
      const heroLines = [copy.role, copy.consultant, copy.hero.support, copy.availability];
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
    assert.match(english.about.description, /English, German or Slovenian/);
    assert.match(english.about.methodology, /AI tools/);
    assert.equal(english.about.methodology.includes('Cursor'), false);
    assert.equal(english.about.methodology.includes('ChatGPT'), false);
    assert.equal(slovenian.about.methodology.includes('Cursor'), false);
    assert.equal(slovenian.about.methodology.includes('ChatGPT'), false);
    assert.equal(german.about.methodology.includes('Cursor'), false);
    assert.equal(german.about.methodology.includes('ChatGPT'), false);
    assert.match(german.about.description, /Deutsch, Englisch oder Slowenisch/);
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
      assert.equal(text.includes('Cursor'), false, `${locale} still names Cursor as a tool`);
      assert.equal(text.includes('ChatGPT'), false, `${locale} still names ChatGPT as a tool`);
    }
  });
});
