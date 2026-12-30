import { IconDefinition } from '@fortawesome/fontawesome-svg-core';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import classNames from 'classnames';
import { m } from 'motion/react';
import { ReactNode, useEffect, useRef, useSyncExternalStore } from 'react';

import { useReducedMotion } from '@/utils/hooks/useReducedMotion';
import { useViewportPose } from '@/utils/hooks/useViewportPose';

import classes from './OwnershipCard.module.scss';
import Study, { type StudyKind } from './Study';

type OwnershipCardProps = {
  study: StudyKind;
  title: string;
  children: ReactNode;
  icon?: IconDefinition;
  delayMs?: number;
  className?: string;
};

const subscribeToNothing = () => () => undefined;

const OwnershipCard = ({
  study,
  title,
  children,
  icon,
  delayMs = 0,
  className,
}: OwnershipCardProps) => {
  const art = useRef<HTMLDivElement>(null);
  useViewportPose(art);
  const prefersReducedMotion = useReducedMotion();
  const canAnimate = useSyncExternalStore(
    subscribeToNothing,
    () => true,
    () => false,
  );
  const animateRise = canAnimate && !prefersReducedMotion;

  useEffect(() => {
    const target = art.current;
    if (!target) {
      return;
    }
    const observer = new IntersectionObserver(([entry]) => {
      target.toggleAttribute('data-inview', entry.isIntersecting);
    });
    observer.observe(target);
    return () => observer.disconnect();
  }, []);

  return (
    <m.article
      className={classNames(classes.card, className)}
      initial={animateRise ? { y: 18 } : false}
      whileInView={animateRise ? { y: 0 } : undefined}
      viewport={{ once: true, amount: 0.2 }}
      transition={{
        duration: 0.55,
        delay: delayMs / 1000,
        ease: [0.2, 0.8, 0.2, 1],
      }}
      style={{ opacity: 1 }}
    >
      <div ref={art} className={classes.art} data-study={study}>
        <Study kind={study} />
        {icon ? (
          <span className={classes.mark} aria-hidden="true">
            <FontAwesomeIcon icon={icon} />
          </span>
        ) : null}
      </div>
      <h3 className={classes.title}>{title}</h3>
      <div className={classes.body}>{children}</div>
    </m.article>
  );
};

export default OwnershipCard;
