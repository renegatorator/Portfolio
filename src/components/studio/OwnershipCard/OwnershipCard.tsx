import { IconDefinition } from '@fortawesome/fontawesome-svg-core';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import classNames from 'classnames';
import { m } from 'motion/react';
import { ReactNode, useSyncExternalStore } from 'react';

import { useReducedMotion } from '@/utils/hooks/useReducedMotion';

import classes from './OwnershipCard.module.scss';

type OwnershipCardProps = {
  title: string;
  children: ReactNode;
  icon?: IconDefinition;
  delayMs?: number;
  className?: string;
};

const subscribeToNothing = () => () => undefined;

const OwnershipCard = ({ title, children, icon, delayMs = 0, className }: OwnershipCardProps) => {
  const prefersReducedMotion = useReducedMotion();
  const canAnimate = useSyncExternalStore(
    subscribeToNothing,
    () => true,
    () => false,
  );
  const animateRise = canAnimate && !prefersReducedMotion;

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
      {icon ? (
        <span className={classes.mark} aria-hidden="true">
          <FontAwesomeIcon icon={icon} />
        </span>
      ) : null}
      <h3 className={classes.title}>{title}</h3>
      <div className={classes.body}>{children}</div>
    </m.article>
  );
};

export default OwnershipCard;
