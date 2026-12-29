import { useTranslation } from 'next-i18next';

import TechStack from '@/components/UI/TechStack/TechStack';

import classes from './AboutSection.module.scss';

const AboutSection = () => {
  const { t } = useTranslation();

  return (
    <section className={classes.aboutSection} id="about" aria-labelledby="about-title">
      <div className={classes.aboutCopy}>
        <h2 data-enter="section" id="about-title">
          {t('about.title')}
        </h2>
        <div className={classes.copy}>
          <p>{t('about.military')}</p>
          <p>{t('about.description')}</p>
          <p>{t('about.methodology')}</p>
        </div>
      </div>
      <TechStack />
    </section>
  );
};

export default AboutSection;
