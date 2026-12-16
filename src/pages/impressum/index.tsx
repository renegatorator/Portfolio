import { serverSideTranslations } from 'next-i18next/serverSideTranslations';

import LegalNoticePage from '@/components/layouts/LegalNoticePage/LegalNoticePage';
import { i18nConfig } from '@/constants/i18n';

const Impressum = () => {
  return <LegalNoticePage />;
};

export default Impressum;

export async function getStaticProps({ locale }: { locale: string }) {
  return {
    props: {
      ...(await serverSideTranslations(locale, ['common'], i18nConfig)),
    },
  };
}
