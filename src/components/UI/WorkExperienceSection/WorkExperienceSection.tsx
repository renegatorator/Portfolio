import { Typography } from '@mui/material';
import { useTranslation } from 'next-i18next';

import DownloadCV from '@/components/UI/DownloadCV/DownloadCV';
import Reveal from '@/components/UI/Reveal/Reveal';
import { workExperiences } from '@/constants/rene';

import ExperienceMark from './ExperienceMark';
import WorkExperienceCard from './WorkExperienceCard/WorkExperienceCard';
import classes from './WorkExperienceSection.module.scss';

type WorkExperienceSectionProps = {
  experienceYears: number;
};

const WorkExperienceSection = ({ experienceYears }: WorkExperienceSectionProps) => {
  const { t } = useTranslation();

  return (
    <section className={classes.shell}>
      <Reveal>
        <header className={classes.header}>
          <div className={classes.headerLeft}>
            <Typography variant="h3" component="h2" className={classes.title}>
              {t('workExperience.title')}
            </Typography>
            <Typography variant="subtitle1" component="p" className={classes.subtitle}>
              {t('workExperience.subtitle', { count: experienceYears })}
            </Typography>
          </div>
          <DownloadCV variant="outlined" />
        </header>
      </Reveal>

      <div className={classes.timeline}>
        {workExperiences.map((experience, index) => (
          <div key={experience.id} className={classes.entry}>
            <div className={classes.timelineLeft}>
              <div
                className={`${classes.avatar} ${experience.current ? classes.avatarCurrent : ''}`}
              >
                {experience.current && <div className={classes.avatarRing} />}
                <ExperienceMark
                  logo={experience.logo}
                  company={t(`workExperience.experiences.${experience.id}.company`, {
                    defaultValue: experience.company,
                  })}
                  width={56}
                  height={56}
                  className={classes.avatarImg}
                />
              </div>
            </div>

            <Reveal delayMs={index * 140} className={classes.cardReveal}>
              <WorkExperienceCard experience={experience} />
            </Reveal>
          </div>
        ))}
      </div>
    </section>
  );
};

export default WorkExperienceSection;
