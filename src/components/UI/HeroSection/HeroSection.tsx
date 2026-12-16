import { faArrowRight } from '@fortawesome/free-solid-svg-icons';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { Button } from '@mui/material';
import Image from 'next/image';
import Link from 'next/link';
import { useRouter } from 'next/router';
import { useTranslation } from 'next-i18next';
import { useRef } from 'react';

import { InquiryTopics } from '@/constants/inquiryTopics';
import { reneKrajnc } from '@/constants/rene';
import { Routes } from '@/constants/routes';
import { useViewportPose } from '@/utils/hooks/useViewportPose';

import classes from './HeroSection.module.scss';

type HeroSectionProps = {
  experienceYears: number;
};

const HeroSection = ({ experienceYears }: HeroSectionProps) => {
  const { t } = useTranslation();
  const router = useRouter();
  const heroRef = useRef<HTMLElement>(null);
  const portraitRef = useRef<HTMLDivElement>(null);
  useViewportPose(portraitRef, { pointerRoot: heroRef, range: 280 });

  return (
    <section className={classes.heroSection} ref={heroRef}>
      <div className={classes.heroGrid}>
        <div className={classes.heroContent}>
          <h1 className={classes.heroName}>{reneKrajnc}</h1>
          <p className={classes.heroRole}>{t('role')}</p>
          <p className={classes.heroTagline}>{t('hero.headline')}</p>
          <p className={classes.heroSupport}>{t('hero.support')}</p>
          <div className={classes.heroActions}>
            <Button
              component={Link}
              href={`${Routes.CONTACT}?service=${InquiryTopics.TEAM}`}
              locale={router.locale}
              variant="contained"
              className={classes.primaryCta}
              endIcon={<FontAwesomeIcon icon={faArrowRight} aria-hidden="true" />}
            >
              {t('hero.cta.contact')}
            </Button>
            <Button
              component={Link}
              href={Routes.SERVICES}
              locale={router.locale}
              variant="text"
              className={classes.secondaryCta}
              endIcon={<FontAwesomeIcon icon={faArrowRight} aria-hidden="true" />}
            >
              {t('hero.cta.services')}
            </Button>
          </div>
          <ul className={classes.proof}>
            <li>{t('hero.proof.years', { count: experienceYears })}</li>
            <li>{t('hero.proof.collaboration')}</li>
            <li>{t('hero.stack')}</li>
          </ul>
        </div>
        <div className={classes.heroPortraitWrap} ref={portraitRef} data-portrait="home">
          <div className={classes.registration} aria-hidden="true">
            <span data-corner="tl" />
            <span data-corner="tr" />
            <span data-corner="bl" />
            <span data-corner="br" />
          </div>
          <div className={classes.edgeLight} aria-hidden="true" />
          <div className={classes.portraitClip}>
            <Image
              src="/images/rene-profile.jpg"
              alt={t('hero.portraitAlt')}
              width={708}
              height={593}
              priority
              fetchPriority="high"
              decoding="sync"
              sizes="(max-width: 900px) 220px, 320px"
              className={classes.heroPortrait}
            />
          </div>
        </div>
      </div>
    </section>
  );
};

export default HeroSection;
