import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import path from 'node:path';
import { describe, test } from 'node:test';
import { fileURLToPath } from 'node:url';

import { workExperiences } from '@/constants/rene';
import { formatMonthYear } from '@/utils/format';

const repoRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

const readExperience = (locale: string) => {
  const file = path.join(repoRoot, 'public', 'locales', locale, 'common.json');
  const common = JSON.parse(readFileSync(file, 'utf8')) as {
    workExperience: {
      experiences: Record<
        string,
        { company: string; role: string; location: string; highlights: string[] }
      >;
    };
  };
  return common.workExperience.experiences;
};

describe('experience month formatting', () => {
  test('formats July 2026 in English, Slovenian, and German', () => {
    assert.equal(formatMonthYear('en', '07/2026'), 'July 2026');
    assert.equal(formatMonthYear('sl', '07/2026'), 'julij 2026');
    assert.equal(formatMonthYear('de', '07/2026'), 'Juli 2026');
  });

  test('formats the other stored experience months', () => {
    assert.equal(formatMonthYear('en', '08/2026'), 'August 2026');
    assert.equal(formatMonthYear('en', '08/2023'), 'August 2023');
    assert.equal(formatMonthYear('sl', '01/2022'), 'januar 2022');
    assert.equal(formatMonthYear('de', '12/2021'), 'Dezember 2021');
    assert.equal(formatMonthYear('en', '09/2019'), 'September 2019');
  });

  test('leaves an unusable value unchanged', () => {
    assert.equal(formatMonthYear('en', '2026-07'), '2026-07');
    assert.equal(formatMonthYear('en', '13/2026'), '13/2026');
  });
});

describe('published experience facts', () => {
  test('lists consulting first and keeps the July to August 2026 overlap', () => {
    assert.deepEqual(
      workExperiences.map((experience) => experience.id),
      ['consulting', 'opteryx', 'equaleyes', 'margento', 'direct4me'],
    );

    const [consulting, opteryx, equaleyes, margento, direct4me] = workExperiences;
    assert.equal(consulting.current, true);
    assert.equal(consulting.startDate, '07/2026');
    assert.equal(consulting.companyUrl, undefined);
    assert.equal(opteryx.current, true);
    assert.equal(opteryx.startDate, '07/2026');
    assert.equal(opteryx.companyUrl, undefined);
    assert.equal(opteryx.logo, '/images/opteryx.png');
    assert.equal(consulting.logo, '/images/consulting-rk.png');
    assert.equal(opteryx.company, 'Opteryx');
    assert.equal(equaleyes.current, undefined);
    assert.equal(equaleyes.startDate, '08/2023');
    assert.equal(equaleyes.endDate, '08/2026');
    assert.equal(margento.startDate, '01/2022');
    assert.equal(margento.endDate, '08/2023');
    assert.equal(direct4me.startDate, '09/2019');
    assert.equal(direct4me.endDate, '12/2021');
    assert.deepEqual(direct4me.tech, ['React', 'JavaScript', 'REST APIs', 'DotNetNuke']);
    assert.equal(
      workExperiences.some(
        (experience) => experience.id !== 'direct4me' && experience.tech.includes('DotNetNuke'),
      ),
      false,
    );
  });

  test('keeps the approved consulting copy and a past-tense Equaleyes mentoring bullet', () => {
    const english = readExperience('en');
    const slovenian = readExperience('sl');
    const german = readExperience('de');

    assert.deepEqual(Object.keys(english), [
      'consulting',
      'opteryx',
      'equaleyes',
      'margento',
      'direct4me',
    ]);
    assert.deepEqual(Object.keys(slovenian), Object.keys(english));
    assert.deepEqual(Object.keys(german), Object.keys(english));
    assert.equal(english.consulting.role, 'Senior Frontend Engineer');
    assert.equal(english.consulting.company, 'Independent Consulting');
    assert.equal(slovenian.consulting.company, 'Neodvisno svetovanje');
    assert.equal(german.consulting.company, 'Unabhängige Beratung');
    assert.equal(english.consulting.location, 'Remote');
    assert.equal(slovenian.consulting.location, 'Na daljavo');
    assert.equal(german.consulting.location, 'Remote');
    assert.equal(JSON.stringify(english.consulting).includes('Opteryx'), false);
    assert.equal(JSON.stringify(slovenian.consulting).includes('Opteryx'), false);
    assert.equal(JSON.stringify(german.consulting).includes('Opteryx'), false);
    assert.equal(english.opteryx.company, 'Opteryx');
    assert.equal(slovenian.opteryx.company, 'Opteryx');
    assert.equal(german.opteryx.company, 'Opteryx');
    assert.equal(english.opteryx.location, 'San Francisco');
    assert.equal(slovenian.opteryx.location, 'San Francisco');
    assert.equal(german.opteryx.location, 'San Francisco');
    assert.equal(english.opteryx.role, 'Senior Frontend Engineer');
    assert.equal(slovenian.opteryx.role, 'Višji Frontend Inženir');
    assert.equal(german.opteryx.role, 'Senior Frontend Engineer');
    assert.deepEqual(english.opteryx.highlights, [
      'Work with this San Francisco startup as a senior frontend engineer and independent consultant.',
      'Own frontend architecture, technical decisions, and feature delivery for this engagement.',
    ]);
    assert.deepEqual(slovenian.opteryx.highlights, [
      'Sodelujem s tem zagonskim podjetjem v San Franciscu kot višji frontend inženir in neodvisni svetovalec.',
      'Lastim frontend arhitekturo, tehnične odločitve in dostavo funkcionalnosti v tem sodelovanju.',
    ]);
    assert.deepEqual(german.opteryx.highlights, [
      'Mit diesem Startup in San Francisco als Senior Frontend Engineer und unabhängiger Berater zusammenarbeiten.',
      'Frontend-Architektur, technische Entscheidungen und die Auslieferung von Funktionen in diesem Engagement verantworten.',
    ]);
    for (const highlights of [
      english.opteryx.highlights,
      slovenian.opteryx.highlights,
      german.opteryx.highlights,
    ]) {
      const text = highlights.join('\n');
      assert.equal(
        /sole frontend|only frontend|edini frontend|einziger Frontend/i.test(text),
        false,
      );
      assert.equal(/other clients|druge naročnike|weitere Auftraggeber/i.test(text), false);
    }
    assert.equal(english.consulting.highlights.at(-1), 'Remain open to other clients.');
    assert.equal(slovenian.consulting.highlights.at(-1), 'Ostajam odprt tudi za druge naročnike.');
    assert.equal(german.consulting.highlights.at(-1), 'Für weitere Auftraggeber offen bleiben.');
    assert.deepEqual(english.consulting.highlights, [
      'Own frontend architecture, technical decisions, and feature delivery.',
      'Modernize existing applications and improve maintainability, consistency, and engineering standards.',
      'Turn complex requirements into structured implementation plans and deliver the frontend work.',
      'Collaborate with backend engineers and stakeholders through the development lifecycle.',
      'Use AI-augmented engineering workflows to deliver efficiently, with human review and accountability for the result.',
      'Remain open to other clients.',
    ]);
    assert.equal(
      english.equaleyes.highlights[2],
      'Mentored one student through a mandatory company internship while employed full time. Under that guidance the student completed a project, graduated, and continued working at Equaleyes.',
    );
    assert.equal(
      slovenian.equaleyes.highlights[2],
      'Med polno zaposlitvijo mentoriral enega študenta pri obveznem praktičnem izobraževanju. Pod tem vodstvom je študent izdelal projekt, diplomiral in nato nadaljeval z delom pri Equaleyes.',
    );
    assert.equal(
      german.equaleyes.highlights[2],
      'Während der Vollzeitbeschäftigung einen Studierenden durch ein Pflichtpraktikum im Unternehmen begleitet. Unter dieser Anleitung hat der Studierende ein Projekt umgesetzt, das Studium abgeschlossen und danach weiter bei Equaleyes gearbeitet.',
    );

    const mentoring = [
      english.equaleyes.highlights[2],
      slovenian.equaleyes.highlights[2],
      german.equaleyes.highlights[2],
    ].join('\n');
    assert.equal(/junior developers|code reviews|frontend best practices/i.test(mentoring), false);
    assert.equal(mentoring.includes('mlajše razvijalce'), false);
    assert.equal(mentoring.includes('preglede kode'), false);
    assert.equal(mentoring.includes('Junior-Entwickler'), false);
    assert.equal(mentoring.includes('Code-Reviews'), false);
    assert.equal(mentoring.includes('Frontend-Best-Practices'), false);

    const published = JSON.stringify({ english, slovenian, german }).toLowerCase();
    assert.equal(published.includes('biotech'), false);
    assert.equal(published.includes('biotechnolog'), false);
  });

  test('uses round image marks for consulting and Opteryx', () => {
    const mark = readFileSync(
      path.join(repoRoot, 'src/components/UI/WorkExperienceSection/ExperienceMark.tsx'),
      'utf8',
    );
    const avatar = readFileSync(
      path.join(
        repoRoot,
        'src/components/UI/WorkExperienceSection/WorkExperienceSection.module.scss',
      ),
      'utf8',
    );
    const card = readFileSync(
      path.join(
        repoRoot,
        'src/components/UI/WorkExperienceSection/WorkExperienceCard/WorkExperienceCard.module.scss',
      ),
      'utf8',
    );

    assert.equal(mark.includes('data-mark="monogram"'), false);
    assert.equal(avatar.includes('avatarRing'), false);
    assert.equal(avatar.includes("data-mark='monogram'"), false);
    assert.match(avatar, /\.avatarImg[\s\S]*border-radius:\s*50%/);
    assert.equal(card.includes("data-mark='monogram'"), false);
    assert.match(card, /\.logoCard[\s\S]*border-radius:\s*50%/);
  });
});
