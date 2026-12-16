import ArrowOutwardIcon from '@mui/icons-material/ArrowOutward';
import { Button, Typography } from '@mui/material';
import Image from 'next/image';
import Link from 'next/link';
import { useRouter } from 'next/router';
import { useTranslation } from 'next-i18next';

import AvailabilityChip from '@/components/UI/AvailabilityChip/AvailabilityChip';
import DownloadCV from '@/components/UI/DownloadCV/DownloadCV';
import Reveal from '@/components/UI/Reveal/Reveal';
import Section from '@/components/UI/Section/Section';
import { reneKrajnc } from '@/constants/rene';
import { Routes } from '@/constants/routes';

import classes from './HeroSection.module.scss';

const ctaButtonSx = {
  borderRadius: '999px',
  minHeight: 44,
  px: 3,
  py: 1,
  fontWeight: 700,
  textTransform: 'none',
};

type HeroSectionProps = {
  experienceYears: number;
};

const HeroSection = ({ experienceYears }: HeroSectionProps) => {
  const { t } = useTranslation();
  const router = useRouter();

  return (
    <Section
      alignment="center"
      background="default"
      shadow="large"
      gap={24}
      className={classes.heroSection}
    >
      <div className={classes.heroGrid}>
        <div className={classes.heroContent}>
          <Reveal>
            <Typography variant="h2" component="p" className={classes.heroRole}>
              {t('role')}
            </Typography>
            <Typography variant="h1" component="h1" className={classes.heroName}>
              {reneKrajnc}
            </Typography>
          </Reveal>

          <Reveal delayMs={80}>
            <Typography variant="subtitle1" component="p" className={classes.heroTagline}>
              {t('hero.headline')}
            </Typography>
            <Typography variant="body1" component="p" className={classes.heroSupport}>
              {t('hero.support')}
            </Typography>
          </Reveal>

          <Reveal delayMs={140}>
            <AvailabilityChip />
          </Reveal>

          <Reveal delayMs={180} className={classes.heroActions}>
            <Button
              component={Link}
              href={Routes.CONTACT}
              locale={router.locale}
              variant="contained"
              endIcon={<ArrowOutwardIcon />}
              className={classes.primaryCta}
              sx={ctaButtonSx}
            >
              {t('hero.cta.contact')}
            </Button>
            <Button
              component={Link}
              href={Routes.SERVICES}
              locale={router.locale}
              variant="text"
              className={classes.tertiaryCta}
              sx={ctaButtonSx}
            >
              {t('hero.cta.services')}
            </Button>
            <Button
              component={Link}
              href={Routes.PROJECTS}
              locale={router.locale}
              variant="outlined"
              endIcon={<ArrowOutwardIcon />}
              className={classes.secondaryCta}
              sx={ctaButtonSx}
            >
              {t('hero.cta.projects')}
            </Button>
            <DownloadCV variant="text" className={classes.tertiaryCta} sx={ctaButtonSx} />
          </Reveal>

          <p className={classes.techLine}>{t('hero.stack')}</p>
          <ul className={classes.proofList}>
            <li>{t('hero.proof.years', { count: experienceYears })}</li>
            <li>{t('hero.proof.product')}</li>
            <li>{t('hero.proof.collaboration')}</li>
          </ul>
        </div>

        {/* After the text in document order so a phone reaches the name and
            primary action before the photograph. Desktop places this block
            back in the first column. */}
        <div className={classes.heroPortraitWrap}>
          <Image
            src="/images/rene-profile.jpg"
            alt={t('hero.portraitAlt')}
            width={708}
            height={593}
            priority
            fetchPriority="high"
            decoding="sync"
            sizes="(max-width: 1024px) 168px, 280px"
            className={classes.heroPortrait}
          />
        </div>
      </div>
    </Section>
  );
};

export default HeroSection;
