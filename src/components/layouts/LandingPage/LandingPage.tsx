import dynamic from 'next/dynamic';

import HeroSection from '@/components/UI/HeroSection/HeroSection';
import { Routes } from '@/constants/routes';

import PageLayout from '../PageLayout/PageLayout';

const CapabilitySection = dynamic(
  () => import('@/components/UI/CapabilitySection/CapabilitySection'),
);
const WorkExperienceSection = dynamic(
  () => import('@/components/UI/WorkExperienceSection/WorkExperienceSection'),
);
const SelectedWorkPreview = dynamic(
  () => import('@/components/UI/SelectedWorkPreview/SelectedWorkPreview'),
);
const AboutSection = dynamic(() => import('@/components/UI/AboutSection/AboutSection'));
const ContactBand = dynamic(() => import('@/components/UI/ContactBand/ContactBand'));

type LandingPageProps = {
  experienceYears: number;
};

const LandingPage = ({ experienceYears }: LandingPageProps) => {
  return (
    <PageLayout route={Routes.LANDING_PAGE}>
      <HeroSection experienceYears={experienceYears} />
      <CapabilitySection />
      <WorkExperienceSection experienceYears={experienceYears} />
      <SelectedWorkPreview />
      <AboutSection />
      <ContactBand />
    </PageLayout>
  );
};

export default LandingPage;
