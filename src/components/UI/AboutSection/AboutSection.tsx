import { Typography } from '@mui/material';
import { useTranslation } from 'next-i18next';

import Reveal from '@/components/UI/Reveal/Reveal';
import Section from '@/components/UI/Section/Section';
import TechStack from '@/components/UI/TechStack/TechStack';

import classes from './AboutSection.module.scss';

const AboutSection = () => {
  const { t } = useTranslation();

  return (
    <Section gap={24} alignment="left" className={classes.aboutSection}>
      <Reveal>
        <Typography variant="h3" component="h2" className={classes.aboutTitle}>
          {t('about.title')}
        </Typography>
      </Reveal>
      <Reveal delayMs={120}>
        <Typography variant="subtitle1" component="p">
          {t('about.headline')}
        </Typography>
      </Reveal>
      <Reveal delayMs={200}>
        <Typography variant="body1" component="p" className={classes.aboutDescription}>
          {t('about.description')}
        </Typography>
      </Reveal>
      <Reveal delayMs={240}>
        <Typography variant="body1" component="p" className={classes.aboutDescription}>
          {t('about.military')}
        </Typography>
      </Reveal>
      <Reveal delayMs={280}>
        <Typography variant="body1" component="p" className={classes.aboutDescription}>
          {t('about.methodology')}
        </Typography>
      </Reveal>
      <TechStack />
    </Section>
  );
};

export default AboutSection;
