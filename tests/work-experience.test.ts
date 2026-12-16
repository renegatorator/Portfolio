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
  test('lists one current consulting entry and keeps the historical dates', () => {
    assert.deepEqual(
      workExperiences.map((experience) => experience.id),
      ['consulting', 'equaleyes', 'margento', 'direct4me'],
    );

    const [consulting, equaleyes, margento, direct4me] = workExperiences;
    assert.equal(consulting.current, true);
    assert.equal(consulting.startDate, '07/2026');
    assert.equal(consulting.companyUrl, undefined);
    assert.equal(consulting.logo, '/images/logo/logo-initials.png');
    assert.equal(consulting.logoDark, '/images/logo/logo-initials-dark.png');
    assert.equal(consulting.company, 'Independent consulting');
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

    assert.deepEqual(Object.keys(english), ['consulting', 'equaleyes', 'margento', 'direct4me']);
    assert.deepEqual(Object.keys(slovenian), Object.keys(english));
    assert.deepEqual(Object.keys(german), Object.keys(english));
    assert.equal(english.consulting.role, 'Senior Frontend Engineer');
    assert.equal(english.consulting.company, 'Independent consulting');
    assert.equal(slovenian.consulting.company, 'Samostojno svetovanje');
    assert.equal(german.consulting.company, 'Selbstständige Beratung');
    assert.equal(english.consulting.location, 'Remote');
    assert.equal(slovenian.consulting.location, 'na daljavo');
    assert.equal(german.consulting.location, 'Remote');
    assert.equal(JSON.stringify(english.consulting).includes('Opteryx'), false);
    assert.equal(JSON.stringify(slovenian.consulting).includes('Opteryx'), false);
    assert.equal(JSON.stringify(german.consulting).includes('Opteryx'), false);
    assert.equal(english.opteryx, undefined);
    assert.equal(JSON.stringify(english).includes('Opteryx'), false);
    assert.equal(JSON.stringify(slovenian).includes('Opteryx'), false);
    assert.equal(JSON.stringify(german).includes('Opteryx'), false);
    assert.equal(JSON.stringify(english).includes('San Francisco'), false);
    assert.deepEqual(english.consulting.highlights, [
      'I design and build the interface of a business application for a technology company in the US.',
      'I break requirements into steps the team can ship, and agree with backend engineers how the parts of the application connect.',
      'I modernize existing code and introduce shared rules for development and testing.',
    ]);
    assert.equal(
      english.equaleyes.highlights[2],
      'During a student internship I mentored one student, who finished a project, graduated, and continued working at Equaleyes.',
    );
    assert.equal(
      slovenian.equaleyes.highlights[2],
      'Med praktičnim usposabljanjem sem mentoriral študenta, ki je po diplomi nadaljeval delo pri podjetju Equaleyes.',
    );
    assert.equal(
      german.equaleyes.highlights[2],
      'Während eines Praktikums habe ich einen Studenten begleitet, der ein Projekt abgeschlossen, das Studium beendet und danach bei Equaleyes weitergearbeitet hat.',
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

  test('renders a text timeline without the current-client logo', () => {
    const section = readFileSync(
      path.join(repoRoot, 'src/components/UI/WorkExperienceSection/WorkExperienceSection.tsx'),
      'utf8',
    );
    const card = readFileSync(
      path.join(
        repoRoot,
        'src/components/UI/WorkExperienceSection/WorkExperienceCard/WorkExperienceCard.tsx',
      ),
      'utf8',
    );

    assert.equal(section.includes('id="experience"'), true);
    assert.equal(card.includes('ExperienceMark'), true);
    assert.equal(card.includes('logoDark'), true);
    assert.equal(card.includes('!current'), false);
    assert.equal(card.includes('opteryx.png'), false);
    assert.equal(card.includes('currentBadge'), false);
  });
});
