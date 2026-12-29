import { useTranslation } from 'next-i18next';

import DownloadCV from '@/components/UI/DownloadCV/DownloadCV';
import { workExperiences } from '@/constants/rene';

import WorkExperienceCard from './WorkExperienceCard/WorkExperienceCard';
import classes from './WorkExperienceSection.module.scss';

const WorkExperienceSection = () => {
  const { t } = useTranslation();

  return (
    <section
      className={classes.shell}
      id="experience"
      tabIndex={-1}
      aria-labelledby="experience-title"
    >
      <header className={classes.header}>
        <h2 data-enter="section" id="experience-title">
          {t('workExperience.title')}
        </h2>
        <a className={`text-link ${classes.aboutLink}`} href="#about">
          {t('nav.about')}
        </a>
        <DownloadCV variant="text" />
      </header>
      <div className={classes.timelineWrap}>
        <span className={classes.progress} aria-hidden="true" />
        <ol className={classes.timeline}>
          {workExperiences.map((experience) => (
            <WorkExperienceCard key={experience.id} experience={experience} />
          ))}
        </ol>
      </div>
    </section>
  );
};

export default WorkExperienceSection;
