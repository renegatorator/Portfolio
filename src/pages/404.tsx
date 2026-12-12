import { Typography } from '@mui/material';
import type { GetStaticProps } from 'next';
import Link from 'next/link';
import { useRouter } from 'next/router';
import { useTranslation } from 'next-i18next';
import { serverSideTranslations } from 'next-i18next/serverSideTranslations';

import PageLayout from '@/components/layouts/PageLayout/PageLayout';
import { i18nConfig } from '@/constants/i18n';
import { DEFAULT_LOCALE } from '@/constants/locales';
import { Routes } from '@/constants/routes';

import classes from './NotFound.module.scss';

const NotFound = () => {
  const { t } = useTranslation();
  const router = useRouter();

  return (
    <PageLayout
      unlisted
      documentTitle={t('notFound.seo.title')}
      documentDescription={t('notFound.seo.description')}
    >
      <section className={classes.panel}>
        <Typography variant="h1" className={classes.title}>
          {t('notFound.title')}
        </Typography>
        <Typography variant="body1" component="p" className={classes.sentence}>
          {t('notFound.sentence')}
        </Typography>
        <Link href={Routes.LANDING_PAGE} locale={router.locale} className={classes.homeLink}>
          {t('notFound.home')}
        </Link>
      </section>
    </PageLayout>
  );
};

export default NotFound;

export const getStaticProps: GetStaticProps = async ({ locale }) => {
  return {
    props: {
      ...(await serverSideTranslations(locale ?? DEFAULT_LOCALE, ['common'], i18nConfig)),
    },
  };
};
