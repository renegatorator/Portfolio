import { useTranslation } from 'next-i18next';

import { WorkExperience } from '@/constants/rene';
import { formatMonthYear } from '@/utils/format';
import { useTheme } from '@/utils/hooks/useTheme';

import ExperienceMark from '../ExperienceMark';
import classes from './WorkExperienceCard.module.scss';

interface WorkExperienceCardProps {
  experience: WorkExperience;
}

const WorkExperienceCard = ({ experience }: WorkExperienceCardProps) => {
  const { t, i18n } = useTranslation();
  const { isDark } = useTheme();
  const { id, company, logo, logoDark, startDate, endDate, current } = experience;
  const markSrc = logo ? (isDark && logoDark ? logoDark : logo) : undefined;
  const companyLabel = t(`workExperience.experiences.${id}.company`, { defaultValue: company });
  const role = t(`workExperience.experiences.${id}.role`);
  const location = t(`workExperience.experiences.${id}.location`);
  const translatedHighlights = t(`workExperience.experiences.${id}.highlights`, {
    returnObjects: true,
    defaultValue: [],
  });
  const highlights = Array.isArray(translatedHighlights) ? translatedHighlights : [];
  const formatExperienceDate = (value: string) => formatMonthYear(i18n.language, value);
  const endLabel =
    current || !endDate ? t('workExperience.present') : formatExperienceDate(endDate);

  return (
    <li className={classes.entry} data-experience={id}>
      <div className={classes.row}>
        <div className={classes.when}>
          <p className={classes.period} data-period>
            <span>{formatExperienceDate(startDate)}</span>{' '}
            <span className={classes.periodEnd}>{endLabel}</span>
          </p>
          <p>{location}</p>
        </div>
        <article className={classes.body}>
          <h3 className={classes.title}>
            {markSrc ? (
              <span className={classes.logoSlot} data-logo>
                {logoDark ? (
                  <span className={classes.logoFrame}>
                    <ExperienceMark
                      logo={logo}
                      company=""
                      width={40}
                      height={40}
                      className={classes.logoMark}
                    />
                  </span>
                ) : (
                  <ExperienceMark
                    logo={markSrc}
                    company=""
                    width={40}
                    height={40}
                    className={classes.logo}
                  />
                )}
              </span>
            ) : null}
            <span className={classes.titleText}>
              {companyLabel}
              <span className={classes.role}> · {role}</span>
            </span>
          </h3>
          <ul>
            {highlights.map((point) => (
              <li key={point}>{point}</li>
            ))}
          </ul>
        </article>
      </div>
    </li>
  );
};

export default WorkExperienceCard;
