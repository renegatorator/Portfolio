import { spawn } from 'node:child_process';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const repoRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const suite = path.join(repoRoot, 'tests', 'contact-security', 'suite.test.ts');
const experienceYears = path.join(repoRoot, 'src', 'utils', 'experienceYears.test.ts');
const workExperience = path.join(repoRoot, 'tests', 'work-experience.test.ts');
const positioningCopy = path.join(repoRoot, 'tests', 'positioning-copy.test.ts');
const skillGroups = path.join(repoRoot, 'tests', 'skill-groups.test.ts');
const metadataSocial = path.join(repoRoot, 'tests', 'metadata-social.test.ts');
const opsTrackerFraming = path.join(repoRoot, 'tests', 'ops-tracker-framing.test.ts');
const technicalBackground = path.join(repoRoot, 'tests', 'technical-background.test.ts');
const homepageOrder = path.join(repoRoot, 'tests', 'homepage-order.test.ts');
const heroSection = path.join(repoRoot, 'tests', 'hero-section.test.ts');
const sectionPresentation = path.join(repoRoot, 'tests', 'section-presentation.test.ts');
const aboutContact = path.join(repoRoot, 'tests', 'about-contact.test.ts');
const projectsContact = path.join(repoRoot, 'tests', 'projects-contact.test.ts');
const accessibility = path.join(repoRoot, 'tests', 'accessibility.test.ts');
const deadCode = path.join(repoRoot, 'tests', 'dead-code.test.ts');
const notFound = path.join(repoRoot, 'tests', 'not-found.test.ts');
const servicesPage = path.join(repoRoot, 'tests', 'services-page.test.ts');
const contactInquiry = path.join(repoRoot, 'tests', 'contact-inquiry.test.ts');
const contactFormState = path.join(repoRoot, 'tests', 'contact-form-state.test.ts');
const inquiryPath = path.join(repoRoot, 'tests', 'inquiry-path.test.ts');
const followUpStructure = path.join(repoRoot, 'tests', 'follow-up-structure.test.ts');
const designFoundations = path.join(repoRoot, 'tests', 'design-foundations.test.ts');
const studioHomepage = path.join(repoRoot, 'tests', 'studio-homepage.test.ts');
const aliveMotion = path.join(repoRoot, 'tests', 'alive-motion.test.ts');
const i18nSketchCopy = path.join(repoRoot, 'tests', 'i18n-sketch-copy.test.ts');
const defaultLocaleRedirect = path.join(repoRoot, 'tests', 'default-locale-redirect.test.ts');

const allowed = new Set([
  'path',
  'pathext',
  'systemroot',
  'windir',
  'comspec',
  'temp',
  'tmp',
  'tmpdir',
  'userprofile',
  'appdata',
  'localappdata',
  'homedrive',
  'homepath',
  'home',
  'programfiles',
  'programfiles(x86)',
  'commonprogramfiles',
  'commonprogramfiles(x86)',
  'processor_architecture',
  'systemdrive',
  'lang',
  'lc_all',
]);

const env = {};
for (const name of allowed) {
  const variants = [name, name.toUpperCase()];
  for (const key of variants) {
    const value = process.env[key];
    if (typeof value === 'string' && value && !env[key]) {
      env[key] = value;
    }
  }
}

const child = spawn(
  process.execPath,
  [
    '--import',
    'tsx',
    '--test',
    '--test-reporter',
    'spec',
    suite,
    experienceYears,
    workExperience,
    positioningCopy,
    skillGroups,
    metadataSocial,
    opsTrackerFraming,
    technicalBackground,
    homepageOrder,
    heroSection,
    sectionPresentation,
    aboutContact,
    projectsContact,
    accessibility,
    deadCode,
    notFound,
    servicesPage,
    contactInquiry,
    contactFormState,
    inquiryPath,
    followUpStructure,
    designFoundations,
    studioHomepage,
    aliveMotion,
    i18nSketchCopy,
    defaultLocaleRedirect,
  ],
  {
    cwd: repoRoot,
    env,
    stdio: 'inherit',
  },
);

child.on('exit', (code, signal) => {
  if (signal) {
    process.kill(process.pid, signal);
    return;
  }

  process.exit(code ?? 1);
});

child.on('error', () => {
  process.exit(1);
});
