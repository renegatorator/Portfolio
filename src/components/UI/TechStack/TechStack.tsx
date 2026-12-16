import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { Typography } from '@mui/material';
import { useTranslation } from 'next-i18next';

import { SkillGroups, skills, skillsByGroup } from '@/constants/rene';

import classes from './TechStack.module.scss';

const TechStack = () => {
  const { t } = useTranslation();

  return (
    <div className={classes.embedded}>
      <Typography variant="h4" component="h2">
        {t('about.techStack')}
      </Typography>
      <div className={classes.techGroups}>
        {skillsByGroup
          .filter((entry) => entry.group !== SkillGroups.SUPPORTING)
          .map((entry) =>
            entry.group === SkillGroups.DELIVERY
              ? {
                  ...entry,
                  skills: [...entry.skills, ...skills.filter((skill) => skill.label === 'Docker')],
                }
              : entry,
          )
          .map((entry) => (
            <div
              key={entry.group}
              className={`${classes.techGroup} ${
                entry.group === SkillGroups.CORE ? classes.techGroupCore : classes.techGroupQuiet
              }`}
            >
              <Typography variant="h5" component="h4" className={classes.techGroupTitle}>
                {t(`about.skillGroups.${entry.group}`)}
              </Typography>
              <ul className={classes.techStack}>
                {entry.skills.map((skill) => (
                  <li key={skill.label} className={classes.techBadge}>
                    <FontAwesomeIcon icon={skill.icon} aria-hidden="true" />
                    <span>
                      {skill.label === 'Responsive Design'
                        ? t('about.skillLabels.responsive')
                        : skill.label}
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          ))}
      </div>
    </div>
  );
};

export default TechStack;
