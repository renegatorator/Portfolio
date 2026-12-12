import { Trans, useTranslation } from 'next-i18next';

import ScreenshotCarousel from '@/components/UI/ScreenshotCarousel/ScreenshotCarousel';
import { Project } from '@/constants/projects';
import { ProjectRichItem } from '@/types/projects';
import { formatIndex } from '@/utils/format';
import { getTranslationArray } from '@/utils/translations';

import ArchitectureSnapshot from './ArchitectureSnapshot';
import ProjectDecisions from './ProjectDecisions';
import ProjectHeader from './ProjectHeader';
import ProjectHighlights from './ProjectHighlights';
import classes from './ProjectShowcase.module.scss';
import ProjectTechStack from './ProjectTechStack';

interface ProjectShowcaseProps {
  project: Project;
}

const ProjectShowcase = ({ project }: ProjectShowcaseProps) => {
  const { t } = useTranslation();

  const pk = project.projectKey;
  const architectureSnapshot = getTranslationArray<ProjectRichItem>(
    t(`projects.data.${pk}.architectureSnapshot`, { returnObjects: true }),
  );
  const decisions = Array.isArray(project.decisions) ? project.decisions : [];
  const featuredIndex = project.screenshots.findIndex((shot) => shot.src === project.featuredImage);
  const demoHost = project.demoUrl
    ? project.demoUrl.replace(/^https?:\/\//, '').replace(/\/$/, '')
    : undefined;

  let sectionNumber = 0;
  const nextSection = (): string => formatIndex(++sectionNumber);

  return (
    <article className={classes.showcase}>
      <ProjectHeader project={project} />

      <section className={classes.panel}>
        <p className={classes.description}>
          <Trans
            i18nKey={`projects.data.${pk}.description`}
            components={{ highlight: <span className={classes.descriptionEm} /> }}
          />
        </p>
      </section>

      {decisions.length > 0 && (
        <ProjectDecisions
          projectKey={pk}
          projectTitle={project.title}
          decisions={decisions}
          sectionNumber={nextSection()}
        />
      )}

      <ScreenshotCarousel
        screenshots={project.screenshots}
        initialIndex={featuredIndex >= 0 ? featuredIndex : 0}
        urlBase={demoHost}
      />

      <ProjectHighlights projectKey={pk} sectionNumber={nextSection()} />

      {architectureSnapshot.length > 0 && (
        <ArchitectureSnapshot items={architectureSnapshot} sectionNumber={nextSection()} />
      )}

      <ProjectTechStack
        projectKey={pk}
        techCategories={project.techCategories}
        sectionNumber={nextSection()}
      />
    </article>
  );
};

export default ProjectShowcase;
