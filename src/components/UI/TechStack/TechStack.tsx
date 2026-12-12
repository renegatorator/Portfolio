import { faMinus, faPlus } from '@fortawesome/free-solid-svg-icons';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { Button, Typography } from '@mui/material';
import { useTranslation } from 'next-i18next';
import { useState } from 'react';

import Section from '@/components/UI/Section/Section';
import { SkillGroups, skillsByGroup } from '@/constants/rene';
import { useBreakpoint } from '@/utils/hooks/useBreakpoint';

import classes from './TechStack.module.scss';

const TechStack = () => {
  const { t } = useTranslation();
  const [showAllSkills, setShowAllSkills] = useState(false);
  const isSmallScreen = useBreakpoint('sm');
  const visibleGroups =
    isSmallScreen && !showAllSkills
      ? skillsByGroup.filter((entry) => entry.group === SkillGroups.CORE)
      : skillsByGroup;

  return (
    <Section gap={32} alignment="center">
      <Typography variant="h3" component="h2">
        {t('about.techStack')}
      </Typography>
      <div className={classes.techGroups}>
        {visibleGroups.map((entry) => (
          <div
            key={entry.group}
            className={`${classes.techGroup} ${
              entry.group === SkillGroups.CORE ? classes.techGroupCore : ''
            } ${entry.group === SkillGroups.SUPPORTING ? classes.techGroupSupporting : ''}`}
          >
            <Typography variant="h4" component="h3" className={classes.techGroupTitle}>
              {t(`about.skillGroups.${entry.group}`)}
            </Typography>
            <div className={classes.techStack}>
              {entry.skills.map((skill) => (
                <div key={skill.label} className={classes.techBadge}>
                  <FontAwesomeIcon icon={skill.icon} />
                  <Typography variant="body2" component="span">
                    {skill.label}
                  </Typography>
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>
      {isSmallScreen && (
        <Button
          variant="outlined"
          onClick={() => setShowAllSkills(!showAllSkills)}
          className={classes.showMoreButton}
          startIcon={<FontAwesomeIcon icon={showAllSkills ? faMinus : faPlus} />}
        >
          {showAllSkills ? t('showLess') : t('showMore')}
        </Button>
      )}
    </Section>
  );
};

export default TechStack;
