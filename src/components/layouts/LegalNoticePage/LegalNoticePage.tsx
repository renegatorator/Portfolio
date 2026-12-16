import { useTranslation } from 'next-i18next';

import PageLayout from '@/components/layouts/PageLayout/PageLayout';
import { EmailAddresses, reneKrajnc } from '@/constants/rene';
import { Routes } from '@/constants/routes';

import classes from './LegalNoticePage.module.scss';

// TODO: Full registered business name stays unpublished until Rene supplies it.
// TODO: Postal address stays unpublished until Rene supplies it.
// TODO: Registration number stays unpublished until Rene supplies it.
// TODO: VAT ID stays unpublished until Rene supplies it.

const LegalNoticePage = () => {
  const { t } = useTranslation();

  return (
    <PageLayout route={Routes.LEGAL_NOTICE}>
      <article className={classes.shell}>
        <h1 className={classes.title}>{t('legalNotice.title')}</h1>
        <p className={classes.intro}>{t('legalNotice.intro')}</p>
        <dl className={classes.facts}>
          <dt>{t('legalNotice.businessLabel')}</dt>
          <dd>{reneKrajnc} s.p.</dd>
          <dt>{t('legalNotice.placeLabel')}</dt>
          <dd>{t('legalNotice.place')}</dd>
          <dt>{t('legalNotice.emailLabel')}</dt>
          <dd>
            <a className={classes.mail} href={`mailto:${EmailAddresses.INFO}`}>
              {EmailAddresses.INFO}
            </a>
          </dd>
          <dt>{t('legalNotice.responsibleLabel')}</dt>
          <dd>{reneKrajnc}</dd>
        </dl>
        <p className={classes.odr}>{t('legalNotice.odr')}</p>
      </article>
    </PageLayout>
  );
};

export default LegalNoticePage;
