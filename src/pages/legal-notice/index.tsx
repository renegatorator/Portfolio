import { serverSideTranslations } from 'next-i18next/serverSideTranslations';

import LegalNoticePage from '@/components/layouts/LegalNoticePage/LegalNoticePage';
import { i18nConfig } from '@/constants/i18n';

const LegalNotice = () => {
  return <LegalNoticePage />;
};

export default LegalNotice;

export async function getStaticProps({ locale }: { locale: string }) {
  return {
    props: {
      ...(await serverSideTranslations(locale, ['common'], i18nConfig)),
    },
  };
}
