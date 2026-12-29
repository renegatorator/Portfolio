export const engineeringPractices = ['systems', 'data', 'testing'] as const;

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
  logoDark?: string;
  startDate: string;
  tech: string[];
} & (CurrentRole | PastRole);

export const workExperiences: WorkExperience[] = [
  {
    id: 'consulting',
    company: 'Independent consulting',
    logo: '/images/logo/logo-initials.png',
    logoDark: '/images/logo/logo-initials-dark.png',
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
