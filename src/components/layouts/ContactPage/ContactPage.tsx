import { faGithub, faLinkedin } from '@fortawesome/free-brands-svg-icons';
import { faArrowRight, faDiagramProject } from '@fortawesome/free-solid-svg-icons';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import Image from 'next/image';
import { useRouter } from 'next/router';
import { useTranslation } from 'next-i18next';

import ContactForm from '@/components/forms/ContactForm/ContactForm';
import StudioButton from '@/components/studio/StudioButton/StudioButton';
import StudioTitle from '@/components/studio/StudioTitle/StudioTitle';
import CopyEmailAddress from '@/components/UI/CopyEmailAddress/CopyEmailAddress';
import DownloadCV from '@/components/UI/DownloadCV/DownloadCV';
import { EmailAddresses, reneKrajnc } from '@/constants/rene';
import { Routes } from '@/constants/routes';
import { SocialUrls } from '@/constants/social';

import PageLayout from '../PageLayout/PageLayout';
import classes from './ContactPage.module.scss';

const ContactPage = () => {
  const { t } = useTranslation();
  const router = useRouter();

  return (
    <PageLayout route={Routes.CONTACT}>
      <section className={classes.page}>
        <header className={classes.intro}>
          <StudioTitle variant="contact">{t('contact.title')}</StudioTitle>
          <p data-enter="lead">{t('contact.invitation')}</p>
          <CopyEmailAddress address={EmailAddresses.INFO} className={classes.introEmail} />
        </header>

        <div className={classes.layout}>
          <div className={classes.formColumn}>
            <ContactForm title={t('contact.formTitle')} />
            <div className={classes.servicesCta}>
              <span className={classes.servicesMark} aria-hidden="true">
                <FontAwesomeIcon icon={faDiagramProject} />
              </span>
              <StudioButton
                href={Routes.SERVICES}
                locale={router.locale}
                variant="secondary"
                icon={faArrowRight}
                className={classes.servicesButton}
              >
                {t('contact.servicesLink')}
              </StudioButton>
            </div>
          </div>

          <aside className={classes.aside} aria-label={reneKrajnc}>
            <div className={classes.identity} data-enter="profile">
              <Image
                src="/images/rene-profile.jpg"
                alt=""
                width={708}
                height={593}
                sizes="80px"
                className={classes.portrait}
              />
              <div>
                <h2>{reneKrajnc}</h2>
                <p className={classes.role}>{t('role')}</p>
                <p className={classes.specialty}>{t('contact.aside.specialty')}</p>
              </div>
            </div>

            <ul className={classes.facts} data-enter="detail">
              <li>{t('contact.aside.place')}</li>
              <li>{t('contact.aside.languages')}</li>
            </ul>

            <CopyEmailAddress address={EmailAddresses.INFO} className={classes.asideEmail} />

            <div className={classes.social}>
              <a
                className={classes.socialPrimary}
                href={SocialUrls.LINKEDIN}
                target="_blank"
                rel="noopener noreferrer"
              >
                <FontAwesomeIcon icon={faLinkedin} aria-hidden="true" />
                LinkedIn
              </a>
              <a
                className={classes.socialSecondary}
                href={SocialUrls.GITHUB}
                target="_blank"
                rel="noopener noreferrer"
              >
                <FontAwesomeIcon icon={faGithub} aria-hidden="true" />
                GitHub
              </a>
              <DownloadCV variant="outlined" className={classes.cv} />
            </div>
          </aside>
        </div>
      </section>
    </PageLayout>
  );
};

export default ContactPage;
