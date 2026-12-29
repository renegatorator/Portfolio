import { faChartLine, faCodeBranch, faLayerGroup } from '@fortawesome/free-solid-svg-icons';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { useTranslation } from 'next-i18next';

import { engineeringPractices } from '@/constants/rene';

import classes from './TechStack.module.scss';

const icons = { systems: faLayerGroup, data: faChartLine, testing: faCodeBranch };

const TechStack = () => {
  const { t } = useTranslation();
  return (
    <div className={classes.practice}>
      <h2 data-enter="section">{t('about.practiceTitle')}</h2>
      <ul className={classes.examples}>
        {engineeringPractices.map((key) => (
          <li key={key}>
            <FontAwesomeIcon icon={icons[key]} aria-hidden="true" />
            <div>
              <h3>{t(`about.practice.${key}.title`)}</h3>
              <p>{t(`about.practice.${key}.description`)}</p>
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
};
export default TechStack;
