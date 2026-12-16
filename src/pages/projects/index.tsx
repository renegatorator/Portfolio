import { serverSideTranslations } from 'next-i18next/serverSideTranslations';

import ProjectsPage from '@/components/layouts/ProjectsPage/ProjectsPage';
import { i18nConfig } from '@/constants/i18n';
import { publicProjectsVisible } from '@/constants/publicSite';

const Projects = () => {
  return <ProjectsPage />;
};

export default Projects;

export async function getStaticProps({ locale }: { locale: string }) {
  // A redirect from getStaticProps fails the production build. Middleware sends
  // the public URL to the experience section while this flag is off.
  if (!publicProjectsVisible) {
    return { notFound: true };
  }

  return {
    props: {
      ...(await serverSideTranslations(locale, ['common'], i18nConfig)),
    },
  };
}
