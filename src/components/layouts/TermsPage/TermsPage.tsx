import { useTranslation } from 'next-i18next';

import PageLayout from '@/components/layouts/PageLayout/PageLayout';
import { Routes } from '@/constants/routes';

import classes from './TermsPage.module.scss';

// Draft terms for legal review. Do not treat this page as a lawyer-approved contract.
// TODO: Payment terms stay unpublished until Rene confirms them. Do not render a payment-terms section.

const sectionIds = [
  'scope',
  'extraWork',
  'vat',
  'ai',
  'access',
  'limits',
  'audits',
  'liability',
  'law',
] as const;

const TermsPage = () => {
  const { t } = useTranslation();

  return (
    <PageLayout route={Routes.TERMS}>
      <article className={classes.shell}>
        <h1 className={classes.title}>{t('terms.title')}</h1>
        <p className={classes.lead}>{t('terms.lead')}</p>
        {sectionIds.map((id) => (
          <section key={id} className={classes.section} aria-labelledby={`terms-${id}`}>
            <h2 id={`terms-${id}`}>{t(`terms.sections.${id}.title`)}</h2>
            <p>{t(`terms.sections.${id}.body`)}</p>
          </section>
        ))}
      </article>
    </PageLayout>
  );
};

export default TermsPage;
