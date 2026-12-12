import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { Typography } from '@mui/material';
import { useTranslation } from 'next-i18next';

import { SkillGroups, skillsByGroup } from '@/constants/rene';

import classes from './TechStack.module.scss';

const TechStack = () => {
  const { t } = useTranslation();

  return (
    <div className={classes.embedded}>
      <Typography variant="h4" component="h3">
        {t('about.techStack')}
      </Typography>
      <div className={classes.techGroups}>
        {skillsByGroup.map((entry) => (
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
                  <span>{skill.label}</span>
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
