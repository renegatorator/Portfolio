import { Button, Typography } from '@mui/material';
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
        <Button
          component={Link}
          href={Routes.CONTACT}
          locale={router.locale}
          variant="contained"
          className={classes.contactButton}
        >
          {t('nav.contact')}
        </Button>
        <a
          className={classes.link}
          href={SocialUrls.LINKEDIN}
          target="_blank"
          rel="noopener noreferrer"
        >
          LinkedIn
        </a>
        <DownloadCV variant="text" className={classes.link} />
      </div>
    </Section>
  );
};

export default ContactBand;
