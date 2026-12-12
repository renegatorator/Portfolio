import { Typography } from '@mui/material';
import Link from 'next/link';
import { useRouter } from 'next/router';
import { useTranslation } from 'next-i18next';

import DownloadCV from '@/components/UI/DownloadCV/DownloadCV';
import Section from '@/components/UI/Section/Section';
import { EmailAddresses } from '@/constants/rene';
import { Routes } from '@/constants/routes';
import { SocialUrls } from '@/constants/social';

import classes from './ContactBand.module.scss';

const ContactBand = () => {
  const { t } = useTranslation();
  const router = useRouter();

  return (
    <Section gap={16} alignment="left">
      <Typography variant="h3" component="h2" className={classes.title}>
        {t('contact.title')}
      </Typography>
      <Typography variant="body1" component="p" className={classes.invitation}>
        {t('contact.invitation')}
      </Typography>
      <a className={classes.email} href={`mailto:${EmailAddresses.INFO}`}>
        {EmailAddresses.INFO}
      </a>
      <div className={classes.actions}>
        <Link href={Routes.CONTACT} locale={router.locale} className={classes.link}>
          {t('nav.contact')}
        </Link>
        <a
          className={classes.link}
          href={SocialUrls.LINKEDIN}
          target="_blank"
          rel="noopener noreferrer"
        >
          LinkedIn
        </a>
        <DownloadCV variant="outlined" />
      </div>
    </Section>
  );
};

export default ContactBand;
