import {
  faArrowRight,
  faCode,
  faMagnifyingGlass,
  faSitemap,
} from '@fortawesome/free-solid-svg-icons';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import Link from 'next/link';
import { useRouter } from 'next/router';
import { useTranslation } from 'next-i18next';

import OwnershipCard from '@/components/studio/OwnershipCard/OwnershipCard';

import classes from './CapabilitySection.module.scss';

const capabilityCards = [
  { key: 'design', icon: faSitemap },
  { key: 'modernization', icon: faCode },
  { key: 'quality', icon: faMagnifyingGlass },
] as const;

const CapabilitySection = () => {
  const { t } = useTranslation();
  const router = useRouter();

  return (
    <section className={classes.section} aria-labelledby="capabilities-title">
      <div className={classes.heading}>
        <h2 data-enter="section" id="capabilities-title">
          {t('about.capabilitiesTitle')}
        </h2>
        <Link href="/services#collaboration" locale={router.locale} className={classes.more}>
          {t('about.collaborationLink')}
          <FontAwesomeIcon icon={faArrowRight} aria-hidden="true" />
        </Link>
      </div>
      <div className={classes.grid}>
        {capabilityCards.map((card, index) => (
          <OwnershipCard
            key={card.key}
            study={card.key}
            title={t(`about.capabilities.${card.key}.title`)}
            icon={card.icon}
            delayMs={index * 90}
          >
            {t(`about.capabilities.${card.key}.description`)}
          </OwnershipCard>
        ))}
      </div>
      <p className={classes.evidence}>{t('about.evidence')}</p>
    </section>
  );
};

export default CapabilitySection;
