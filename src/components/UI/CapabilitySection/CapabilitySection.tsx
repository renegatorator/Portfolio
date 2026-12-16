import {
  faClipboardCheck,
  faLayerGroup,
  faRobot,
  faShieldHalved,
} from '@fortawesome/free-solid-svg-icons';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { Typography } from '@mui/material';
import Link from 'next/link';
import { useTranslation } from 'next-i18next';

import Reveal from '@/components/UI/Reveal/Reveal';
import Section from '@/components/UI/Section/Section';
import { Routes } from '@/constants/routes';

import classes from './CapabilitySection.module.scss';

const capabilityCards = [
  { key: 'architecture', icon: faLayerGroup },
  { key: 'ownership', icon: faClipboardCheck },
  { key: 'quality', icon: faShieldHalved },
  { key: 'ai', icon: faRobot },
] as const;

const CapabilitySection = () => {
  const { t } = useTranslation();

  return (
    <Section gap={24} alignment="left">
      <Reveal>
        <Typography variant="h3" component="h2" className={classes.title}>
          {t('about.capabilitiesTitle')}
        </Typography>
      </Reveal>
      <div className={classes.grid}>
        {capabilityCards.map((card, index) => (
          <Reveal key={card.key} delayMs={index * 80}>
            <article className={classes.item}>
              <span className={classes.icon} aria-hidden="true">
                <FontAwesomeIcon icon={card.icon} />
              </span>
              <Typography variant="h4" component="h3">
                {t(`about.capabilities.${card.key}.title`)}
              </Typography>
              <Typography variant="body1" component="p">
                {t(`about.capabilities.${card.key}.description`)}
              </Typography>
              {card.key === 'quality' && (
                <Link href={Routes.SERVICES} className={classes.more}>
                  {t('hero.cta.services')}
                </Link>
              )}
            </article>
          </Reveal>
        ))}
      </div>
    </Section>
  );
};

export default CapabilitySection;
