import { IconDefinition } from '@fortawesome/fontawesome-svg-core';
import {
  faGit,
  faGithub,
  faJira,
  faJs,
  faNodeJs,
  faReact,
} from '@fortawesome/free-brands-svg-icons';
import { faDocker } from '@fortawesome/free-brands-svg-icons';
import {
  faBox,
  faCode,
  faCubes,
  faDatabase,
  faGears,
  faLayerGroup,
  faMagnifyingGlass,
  faMobileAlt,
  faServer,
  faSitemap,
} from '@fortawesome/free-solid-svg-icons';

export const SkillGroups = {
  CORE: 'core',
  UI: 'ui',
  INTEGRATION: 'integration',
  DELIVERY: 'delivery',
  SUPPORTING: 'supporting',
} as const;

export type SkillGroup = (typeof SkillGroups)[keyof typeof SkillGroups];

export const skillGroupOrder = [
  SkillGroups.CORE,
  SkillGroups.UI,
  SkillGroups.INTEGRATION,
  SkillGroups.DELIVERY,
  SkillGroups.SUPPORTING,
] as const;

export interface Skill {
  label: string;
  icon: IconDefinition;
  group: SkillGroup;
}

export const skills: Skill[] = [
  { label: 'React', icon: faReact, group: SkillGroups.CORE },
  { label: 'Next.js', icon: faSitemap, group: SkillGroups.CORE },
  { label: 'TypeScript', icon: faCode, group: SkillGroups.CORE },
  { label: 'JavaScript', icon: faJs, group: SkillGroups.CORE },
  { label: 'SCSS/CSS', icon: faCubes, group: SkillGroups.UI },
  { label: 'Responsive Design', icon: faMobileAlt, group: SkillGroups.UI },
  { label: 'Material-UI', icon: faLayerGroup, group: SkillGroups.UI },
  { label: 'REST API', icon: faServer, group: SkillGroups.INTEGRATION },
  { label: 'SQL', icon: faDatabase, group: SkillGroups.INTEGRATION },
  { label: 'Node.js', icon: faNodeJs, group: SkillGroups.INTEGRATION },
  { label: 'Git', icon: faGit, group: SkillGroups.DELIVERY },
  { label: 'GitHub', icon: faGithub, group: SkillGroups.DELIVERY },
  { label: 'CI/CD', icon: faGears, group: SkillGroups.DELIVERY },
  { label: 'Docker', icon: faDocker, group: SkillGroups.SUPPORTING },
  { label: 'Jira', icon: faJira, group: SkillGroups.SUPPORTING },
  { label: 'Headless CMS', icon: faBox, group: SkillGroups.SUPPORTING },
  { label: 'SEO', icon: faMagnifyingGlass, group: SkillGroups.SUPPORTING },
];

export const skillsByGroup = skillGroupOrder.map((group) => ({
  group,
  skills: skills.filter((skill) => skill.group === group),
}));

export const EmailAddresses = {
  INFO: 'info@renekrajnc.com',
  ADMIN: 'admin@renekrajnc.com',
  NOREPLY: 'noreply@renekrajnc.com',
  RENE: 'rene@renekrajnc.com',
} as const;

export type EmailAddress = (typeof EmailAddresses)[keyof typeof EmailAddresses];

export const reneKrajnc = 'Rene Krajnc';

type CurrentRole = { current: true; endDate?: never };
type PastRole = { current?: false; endDate: string };

export type WorkExperience = {
  id: string;
  company: string;
  companyUrl?: string;
  logo?: string;
  startDate: string;
  tech: string[];
} & (CurrentRole | PastRole);

export const workExperiences: WorkExperience[] = [
  {
    id: 'consulting',
    company: 'Independent Consulting',
    logo: '/images/consulting-rk.png',
    startDate: '07/2026',
    current: true,
    tech: ['React', 'Next.js', 'TypeScript'],
  },
  {
    id: 'opteryx',
    company: 'Opteryx',
    logo: '/images/opteryx.png',
    startDate: '07/2026',
    current: true,
    tech: ['React', 'Next.js', 'TypeScript'],
  },
  {
    id: 'equaleyes',
    company: 'Equaleyes',
    companyUrl: 'https://equaleyes.com/',
    logo: '/images/eq.png',
    startDate: '08/2023',
    endDate: '08/2026',
    tech: ['React', 'Next.js', 'TypeScript', 'React Query'],
  },
  {
    id: 'margento',
    company: 'Margento',
    companyUrl: 'https://www.margento.com/',
    logo: '/images/margento.png',
    startDate: '01/2022',
    endDate: '08/2023',
    tech: ['React', 'TypeScript', 'REST APIs'],
  },
  {
    id: 'direct4me',
    company: 'Direct4.me',
    companyUrl: 'https://www.direct4me.si/',
    logo: '/images/d4me.png',
    startDate: '09/2019',
    endDate: '12/2021',
    tech: ['React', 'JavaScript', 'REST APIs', 'DotNetNuke'],
  },
];
