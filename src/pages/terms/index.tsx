import { serverSideTranslations } from 'next-i18next/serverSideTranslations';

import TermsPage from '@/components/layouts/TermsPage/TermsPage';
import { i18nConfig } from '@/constants/i18n';

const Terms = () => {
  return <TermsPage />;
};

export default Terms;

export async function getStaticProps({ locale }: { locale: string }) {
  return {
    props: {
      ...(await serverSideTranslations(locale, ['common', 'terms'], i18nConfig)),
    },
  };
}
