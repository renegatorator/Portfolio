import classNames from 'classnames';
import { ButtonHTMLAttributes, ReactNode } from 'react';

import classes from './StudioButton.module.scss';

type StudioButtonVariant = 'primary' | 'secondary';

type StudioButtonProps = {
  children: ReactNode;
  href?: string;
  variant?: StudioButtonVariant;
  sheen?: boolean;
  className?: string;
} & Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'className' | 'children'>;

const StudioButton = ({
  children,
  href,
  variant = 'primary',
  sheen = variant === 'primary',
  className,
  type = 'button',
  ...buttonProps
}: StudioButtonProps) => {
  const sharedClassName = classNames(
    classes.button,
    classes[variant],
    sheen && variant === 'primary' ? classes.sheen : undefined,
    className,
  );

  if (href) {
    return (
      <a className={sharedClassName} href={href}>
        {children}
      </a>
    );
  }

  return (
    <button className={sharedClassName} type={type} {...buttonProps}>
      {children}
    </button>
  );
};

export default StudioButton;
