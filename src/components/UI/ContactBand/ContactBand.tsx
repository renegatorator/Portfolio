import { faArrowRight, faEnvelope } from '@fortawesome/free-solid-svg-icons';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import Link from 'next/link';
import { useRouter } from 'next/router';
import { useTranslation } from 'next-i18next';

import { EmailAddresses } from '@/constants/rene';
import { Routes } from '@/constants/routes';

import classes from './ContactBand.module.scss';

const ContactBand = () => {
  const { t } = useTranslation();
  const router = useRouter();

  return (
    <section className={classes.band} aria-labelledby="home-contact-title">
      <h2 id="home-contact-title">{t('contact.title')}</h2>
      <p>{t('contact.homeInvitation')}</p>
      <div className={classes.actions}>
        <Link href={Routes.CONTACT} locale={router.locale} className={classes.button}>
          {t('hero.cta.contact')}
          <FontAwesomeIcon icon={faArrowRight} aria-hidden="true" />
        </Link>
        <a className={`text-link ${classes.mail}`} href={`mailto:${EmailAddresses.INFO}`}>
          <FontAwesomeIcon icon={faEnvelope} aria-hidden="true" />
          {EmailAddresses.INFO}
        </a>
      </div>
    </section>
  );
};

export default ContactBand;
