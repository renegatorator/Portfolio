import { useRouter } from 'next/router';
import { useEffect } from 'react';

import StudioMotion from '@/components/studio/StudioMotion/StudioMotion';
import AboutSection from '@/components/UI/AboutSection/AboutSection';
import CapabilitySection from '@/components/UI/CapabilitySection/CapabilitySection';
import ContactBand from '@/components/UI/ContactBand/ContactBand';
import HeroSection from '@/components/UI/HeroSection/HeroSection';
import InterfaceLab from '@/components/UI/InterfaceLab/InterfaceLab';
import WorkExperienceSection from '@/components/UI/WorkExperienceSection/WorkExperienceSection';
import { publicProjectsVisible } from '@/constants/publicSite';
import { Routes } from '@/constants/routes';

import PageLayout from '../PageLayout/PageLayout';

type LandingPageProps = {
  experienceYears: number;
};

const staleProjectHashes = new Set(['#projects', '#selected-work', '#ops-tracker']);

const LandingPage = ({ experienceYears }: LandingPageProps) => {
  const router = useRouter();

  useEffect(() => {
    if (publicProjectsVisible || !staleProjectHashes.has(window.location.hash)) {
      return;
    }

    window.history.replaceState(
      null,
      '',
      `${window.location.pathname}${window.location.search}#experience`,
    );
    document.getElementById('experience')?.scrollIntoView();
  }, [router.asPath]);

  return (
    <StudioMotion>
      <PageLayout route={Routes.LANDING_PAGE}>
        <HeroSection experienceYears={experienceYears} />
        <CapabilitySection />
        <InterfaceLab />
        <WorkExperienceSection />
        <AboutSection />
        <ContactBand />
      </PageLayout>
    </StudioMotion>
  );
};

export default LandingPage;
