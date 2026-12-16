import { faCode, faGaugeHigh, faLayerGroup } from '@fortawesome/free-solid-svg-icons';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import Link from 'next/link';
import { useRouter } from 'next/router';
import { useTranslation } from 'next-i18next';

import classes from './CapabilitySection.module.scss';

const capabilityCards = [
  { key: 'design', icon: faLayerGroup },
  { key: 'modernization', icon: faCode },
  { key: 'quality', icon: faGaugeHigh },
] as const;

const CapabilitySection = () => {
  const { t } = useTranslation();
  const router = useRouter();

  return (
    <section className={classes.section} aria-labelledby="capabilities-title">
      <div className={classes.heading}>
        <h2 id="capabilities-title">{t('about.capabilitiesTitle')}</h2>
        <Link href="/services#collaboration" locale={router.locale} className="text-link">
          {t('about.collaborationLink')}
        </Link>
      </div>
      <div className={classes.grid}>
        {capabilityCards.map((card) => (
          <article key={card.key} className={classes.item}>
            <FontAwesomeIcon icon={card.icon} aria-hidden="true" />
            <h3>{t(`about.capabilities.${card.key}.title`)}</h3>
            <p>{t(`about.capabilities.${card.key}.description`)}</p>
          </article>
        ))}
      </div>
    </section>
  );
};

export default CapabilitySection;
