import { IconDefinition } from '@fortawesome/fontawesome-svg-core';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import classNames from 'classnames';
import { m } from 'motion/react';
import Link from 'next/link';
import { ButtonHTMLAttributes, PointerEvent, ReactNode, useSyncExternalStore } from 'react';

import { useReducedMotion } from '@/utils/hooks/useReducedMotion';

import classes from './StudioButton.module.scss';

type StudioButtonVariant = 'primary' | 'secondary';

type StudioButtonProps = {
  children: ReactNode;
  href?: string;
  locale?: string;
  variant?: StudioButtonVariant;
  sheen?: boolean;
  icon?: IconDefinition;
  animate?: boolean;
  delayMs?: number;
  className?: string;
} & Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'className' | 'children'>;

const subscribeToNothing = () => () => undefined;

// Measure the stationary link. Only its interior moves, keeping the hit area stable.
const followPointer = ({
  currentTarget,
  pointerType,
  clientX,
  clientY,
}: PointerEvent<HTMLAnchorElement>) => {
  if (pointerType !== 'mouse') return;
  const { left, top, width, height } = currentTarget.getBoundingClientRect();
  currentTarget.style.setProperty('--pull-x', `${((clientX - left) / width - 0.5) * 6}px`);
  currentTarget.style.setProperty('--pull-y', `${((clientY - top) / height - 0.5) * 4}px`);
};

const StudioButton = ({
  children,
  href,
  locale,
  variant = 'primary',
  sheen = variant === 'primary',
  icon,
  animate = false,
  delayMs = 0,
  className,
  type = 'button',
  ...buttonProps
}: StudioButtonProps) => {
  const prefersReducedMotion = useReducedMotion();
  const canAnimate = useSyncExternalStore(
    subscribeToNothing,
    () => true,
    () => false,
  );

  const sharedClassName = classNames(
    classes.button,
    classes[variant],
    sheen && variant === 'primary' ? classes.sheen : undefined,
    className,
  );

  const label = (
    <>
      {icon ? <FontAwesomeIcon icon={icon} aria-hidden="true" /> : null}
      {children}
    </>
  );
  const onPointerMove = variant === 'primary' && !prefersReducedMotion ? followPointer : undefined;
  const content =
    variant === 'primary' ? (
      <span className={classes.surface}>
        <span className={classes.label}>{label}</span>
      </span>
    ) : (
      label
    );

  const control = href ? (
    locale ? (
      <Link className={sharedClassName} href={href} locale={locale} onPointerMove={onPointerMove}>
        {content}
      </Link>
    ) : (
      <a className={sharedClassName} href={href} onPointerMove={onPointerMove}>
        {content}
      </a>
    )
  ) : (
    <button className={sharedClassName} type={type} {...buttonProps}>
      {content}
    </button>
  );

  if (!animate) {
    return control;
  }

  const animateEntrance = canAnimate && !prefersReducedMotion;

  return (
    <m.span
      className={classes.motion}
      initial={animateEntrance ? { y: 10 } : false}
      animate={animateEntrance ? { y: 0 } : undefined}
      transition={{
        duration: 0.45,
        delay: delayMs / 1000,
        ease: [0.2, 0.8, 0.2, 1],
      }}
      style={{ opacity: 1 }}
    >
      {control}
    </m.span>
  );
};

export default StudioButton;
