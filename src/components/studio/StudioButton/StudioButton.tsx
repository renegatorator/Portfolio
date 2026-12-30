import { IconDefinition } from '@fortawesome/fontawesome-svg-core';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import classNames from 'classnames';
import { m } from 'motion/react';
import Link from 'next/link';
import { ButtonHTMLAttributes, ReactNode, useState, useSyncExternalStore } from 'react';

import { useMagneticField } from '@/utils/hooks/useMagneticField';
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
  const [magneticNode, setMagneticNode] = useState<HTMLElement | null>(null);
  // Proximity magnetism is reserved for primary CTAs only.
  const magnetic = variant === 'primary' && !prefersReducedMotion;
  useMagneticField(magneticNode, magnetic);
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
      <Link className={sharedClassName} href={href} locale={locale} ref={setMagneticNode}>
        {content}
      </Link>
    ) : (
      <a className={sharedClassName} href={href} ref={setMagneticNode}>
        {content}
      </a>
    )
  ) : (
    <button className={sharedClassName} type={type} ref={setMagneticNode} {...buttonProps}>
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
