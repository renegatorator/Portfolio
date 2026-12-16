import { serverSideTranslations } from 'next-i18next/serverSideTranslations';

import ServicesPage from '@/components/layouts/ServicesPage/ServicesPage';
import { i18nConfig } from '@/constants/i18n';

const Services = () => {
  return <ServicesPage />;
};

export default Services;

export async function getStaticProps({ locale }: { locale: string }) {
  return {
    props: {
      ...(await serverSideTranslations(locale, ['common'], i18nConfig)),
    },
  };
}
