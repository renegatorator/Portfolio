import { Typography } from '@mui/material';
import Image from 'next/image';
import Link from 'next/link';
import { useTranslation } from 'next-i18next';

import ContactForm from '@/components/forms/ContactForm/ContactForm';
import AvailabilityChip from '@/components/UI/AvailabilityChip/AvailabilityChip';
import DownloadCV from '@/components/UI/DownloadCV/DownloadCV';
import Reveal from '@/components/UI/Reveal/Reveal';
import { EmailAddresses } from '@/constants/rene';
import { Routes } from '@/constants/routes';
import { SocialUrls } from '@/constants/social';

import PageLayout from '../PageLayout/PageLayout';
import classes from './ContactPage.module.scss';

const ContactPage = () => {
  const { t } = useTranslation();

  return (
    <PageLayout route={Routes.CONTACT}>
      <section className={classes.contactShell}>
        <header className={classes.header}>
          <Typography variant="h1" className={classes.title}>
            {t('contact.title')}
          </Typography>
          <Typography variant="body1" component="p" className={classes.description}>
            {t('contact.invitation')}
          </Typography>
          <Link href={Routes.SERVICES} className={classes.servicesLink}>
            {t('hero.cta.services')}
          </Link>
        </header>

        <div className={classes.content}>
          <Reveal direction="left" delayMs={120} className={classes.formReveal}>
            <ContactForm className={classes.contactForm} title={t('contact.formTitle')} fullWidth />
          </Reveal>

          <Reveal direction="right" delayMs={180} className={classes.connectReveal}>
            <aside className={classes.connectCard}>
              <AvailabilityChip />
              <div className={classes.profileBlock}>
                <Image
                  src="/images/rene-profile.jpg"
                  alt={t('hero.portraitAlt')}
                  width={708}
                  height={593}
                  sizes="132px"
                  className={classes.profileImage}
                />
                <div className={classes.profileCopy}>
                  <Typography variant="h4" component="h2">
                    {t('contact.socialMedia.title')}
                  </Typography>
                  <Typography variant="body1" component="p">
                    {t('contact.socialMedia.description')}
                  </Typography>
                </div>
              </div>

              <a className={classes.email} href={`mailto:${EmailAddresses.INFO}`}>
                {EmailAddresses.INFO}
              </a>
              <div className={classes.links}>
                <a href={SocialUrls.GITHUB} target="_blank" rel="noopener noreferrer">
                  GitHub
                </a>
                <a href={SocialUrls.LINKEDIN} target="_blank" rel="noopener noreferrer">
                  LinkedIn
                </a>
              </div>
              <DownloadCV variant="outlined" />
            </aside>
          </Reveal>
        </div>
      </section>
    </PageLayout>
  );
};

export default ContactPage;
