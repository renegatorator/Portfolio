import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import path from 'node:path';
import { describe, test } from 'node:test';
import { fileURLToPath } from 'node:url';

import { skillGroupOrder, SkillGroups, skills, skillsByGroup } from '@/constants/rene';

const repoRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

const verifiedLabels = [
  'React',
  'Next.js',
  'TypeScript',
  'JavaScript',
  'SCSS/CSS',
  'Responsive Design',
  'Material-UI',
  'REST API',
  'SQL',
  'Node.js',
  'Git',
  'GitHub',
  'CI/CD',
  'Docker',
  'Jira',
  'Headless CMS',
  'SEO',
];

describe('skill groups', () => {
  test('keeps the verified labels and leaves DotNetNuke out of the model', () => {
    assert.deepEqual(skills.map((skill) => skill.label).sort(), [...verifiedLabels].sort());
    assert.equal(
      skills.some((skill) => skill.label === 'DotNetNuke'),
      false,
    );
  });

  test('puts the core stack first and the quiet tools in the supporting group', () => {
    assert.deepEqual(skillGroupOrder, [
      SkillGroups.CORE,
      SkillGroups.UI,
      SkillGroups.INTEGRATION,
      SkillGroups.DELIVERY,
      SkillGroups.SUPPORTING,
    ]);
    assert.deepEqual(
      skillsByGroup
        .find((entry) => entry.group === SkillGroups.CORE)
        ?.skills.map((skill) => skill.label),
      ['React', 'Next.js', 'TypeScript', 'JavaScript'],
    );
    assert.deepEqual(
      skillsByGroup
        .find((entry) => entry.group === SkillGroups.SUPPORTING)
        ?.skills.map((skill) => skill.label),
      ['Docker', 'Jira', 'Headless CMS', 'SEO'],
    );
    assert.equal(
      skills.some((skill) => skill.group === SkillGroups.CORE && skill.label === 'Node.js'),
      false,
    );
  });

  test('translates every group heading', () => {
    for (const locale of ['en', 'sl', 'de']) {
      const common = JSON.parse(
        readFileSync(path.join(repoRoot, 'public', 'locales', locale, 'common.json'), 'utf8'),
      ) as { about: { skillGroups: Record<string, string> } };
      assert.deepEqual(Object.keys(common.about.skillGroups), [...skillGroupOrder]);
    }

    const english = JSON.parse(
      readFileSync(path.join(repoRoot, 'public', 'locales', 'en', 'common.json'), 'utf8'),
    ) as { about: { skillGroups: Record<string, string> } };
    const slovenian = JSON.parse(
      readFileSync(path.join(repoRoot, 'public', 'locales', 'sl', 'common.json'), 'utf8'),
    ) as { about: { skillGroups: Record<string, string> } };
    const german = JSON.parse(
      readFileSync(path.join(repoRoot, 'public', 'locales', 'de', 'common.json'), 'utf8'),
    ) as { about: { skillGroups: Record<string, string> } };

    for (const group of skillGroupOrder) {
      assert.notEqual(slovenian.about.skillGroups[group], english.about.skillGroups[group]);
      if (group !== SkillGroups.INTEGRATION) {
        assert.notEqual(german.about.skillGroups[group], english.about.skillGroups[group]);
      }
    }
  });
});
