import { faEnvelope } from '@fortawesome/free-solid-svg-icons';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { useRouter } from 'next/router';
import { useTranslation } from 'next-i18next';

import StudioButton from '@/components/studio/StudioButton/StudioButton';
import { EmailAddresses } from '@/constants/rene';
import { Routes } from '@/constants/routes';

import classes from './ContactBand.module.scss';

const ContactBand = () => {
  const { t } = useTranslation();
  const router = useRouter();

  return (
    <section className={classes.band} aria-labelledby="home-contact-title">
      <h2 data-enter="section" id="home-contact-title">
        {t('contact.title')}
      </h2>
      <p>{t('contact.homeInvitation')}</p>
      <div className={classes.actions}>
        <StudioButton href={Routes.CONTACT} locale={router.locale} icon={faEnvelope}>
          {t('hero.cta.contact')}
        </StudioButton>
        <a className={`text-link ${classes.mail}`} href={`mailto:${EmailAddresses.INFO}`}>
          <FontAwesomeIcon icon={faEnvelope} aria-hidden="true" />
          {EmailAddresses.INFO}
        </a>
      </div>
    </section>
  );
};

export default ContactBand;
