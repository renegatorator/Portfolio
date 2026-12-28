import classNames from 'classnames';
import { ReactNode, useEffect, useRef, useState } from 'react';

import classes from './OwnershipCard.module.scss';

type OwnershipCardProps = {
  title: string;
  children: ReactNode;
  delayMs?: number;
  className?: string;
};

const OwnershipCard = ({ title, children, delayMs = 0, className }: OwnershipCardProps) => {
  const [isRaised, setIsRaised] = useState(false);
  const cardRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    const currentCard = cardRef.current;

    if (!currentCard) {
      return;
    }

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setIsRaised(true);
          observer.unobserve(entry.target);
        }
      },
      {
        threshold: 0.12,
        rootMargin: '0px 0px -8% 0px',
      },
    );

    observer.observe(currentCard);

    return () => {
      observer.disconnect();
    };
  }, []);

  return (
    <article
      ref={cardRef}
      className={classNames(classes.card, isRaised ? classes.raised : undefined, className)}
      style={{ transitionDelay: `${delayMs}ms` }}
    >
      <h3 className={classes.title}>{title}</h3>
      <div className={classes.body}>{children}</div>
    </article>
  );
};

export default OwnershipCard;
