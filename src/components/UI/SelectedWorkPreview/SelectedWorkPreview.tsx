import { Typography } from '@mui/material';
import Image from 'next/image';
import Link from 'next/link';
import { useRouter } from 'next/router';
import { useTranslation } from 'next-i18next';

import Reveal from '@/components/UI/Reveal/Reveal';
import Section from '@/components/UI/Section/Section';
import { projects } from '@/constants/projects';
import { Routes } from '@/constants/routes';

import classes from './SelectedWorkPreview.module.scss';

const SelectedWorkPreview = () => {
  const { t } = useTranslation();
  const router = useRouter();
  const project = projects.find((item) => item.id === 'ops-tracker');

  if (!project) {
    return null;
  }

  const shot =
    project.screenshots.find((item) => item.src === project.featuredImage) ??
    project.screenshots[0];
  const points = t('projects.data.opsTracker.keyProps', { returnObjects: true });
  const engineeringPoints = Array.isArray(points)
    ? points.filter((point): point is string => typeof point === 'string')
    : [];

  return (
    <Section gap={24} alignment="left">
      <Reveal>
        <Typography variant="h3" component="h2" className={classes.title}>
          {t('selectedWork.title')}
        </Typography>
      </Reveal>
      <div className={classes.layout}>
        <div className={classes.copy}>
          <Typography variant="h4" component="h3">
            {project.title}
          </Typography>
          <Typography variant="body1" component="p" className={classes.summary}>
            {t('projects.data.opsTracker.tagline')}
          </Typography>
          <ul className={classes.points}>
            {engineeringPoints.map((point) => (
              <li key={point}>{point}</li>
            ))}
          </ul>
        </div>
        {shot && (
          <Image
            src={shot.src}
            alt={shot.alt}
            width={1532}
            height={871}
            sizes="(max-width: 1024px) 100vw, 560px"
            className={classes.shot}
          />
        )}
      </div>
      <Link href={Routes.PROJECTS} locale={router.locale} className={classes.more}>
        {t('nav.projects')}
      </Link>
    </Section>
  );
};

export default SelectedWorkPreview;
