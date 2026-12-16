import { Button } from '@mui/material';
import Image from 'next/image';
import Link from 'next/link';
import { useRouter } from 'next/router';
import { useTranslation } from 'next-i18next';

import { reneKrajnc } from '@/constants/rene';
import { Routes } from '@/constants/routes';

import classes from './HeroSection.module.scss';

type HeroSectionProps = {
  experienceYears: number;
};

const HeroSection = ({ experienceYears }: HeroSectionProps) => {
  const { t } = useTranslation();
  const router = useRouter();

  return (
    <section className={classes.heroSection}>
      <div className={classes.heroGrid}>
        <div className={classes.heroContent}>
          <h1 className={classes.heroName}>{reneKrajnc}</h1>
          <p className={classes.heroRole}>{t('role')}</p>
          <p className={classes.stack}>{t('hero.stack')}</p>
          <p className={classes.heroTagline}>{t('hero.headline')}</p>
          <p className={classes.heroSupport}>{t('hero.support')}</p>
          <div className={classes.heroActions}>
            <Button
              component={Link}
              href={Routes.CONTACT}
              locale={router.locale}
              variant="contained"
              className={classes.primaryCta}
            >
              {t('hero.cta.contact')}
            </Button>
            <Button
              component={Link}
              href={Routes.SERVICES}
              locale={router.locale}
              variant="text"
              className={classes.secondaryCta}
            >
              {t('hero.cta.services')}
            </Button>
          </div>
          <p className={classes.availability}>{t('availability')}</p>
          <p className={classes.proof}>
            <span>{t('hero.proof.years', { count: experienceYears })}</span>
            <span>{t('hero.proof.collaboration')}</span>
          </p>
        </div>
        <div className={classes.heroPortraitWrap}>
          <Image
            src="/images/rene-profile.jpg"
            alt={t('hero.portraitAlt')}
            width={708}
            height={593}
            priority
            fetchPriority="high"
            decoding="sync"
            sizes="(max-width: 1024px) 168px, 320px"
            className={classes.heroPortrait}
          />
        </div>
      </div>
    </section>
  );
};

export default HeroSection;
