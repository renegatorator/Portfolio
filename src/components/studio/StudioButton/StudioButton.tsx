import classNames from 'classnames';
import Link from 'next/link';
import { ButtonHTMLAttributes, ReactNode } from 'react';

import classes from './StudioButton.module.scss';

type StudioButtonVariant = 'primary' | 'secondary';

type StudioButtonProps = {
  children: ReactNode;
  href?: string;
  locale?: string;
  variant?: StudioButtonVariant;
  sheen?: boolean;
  className?: string;
} & Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'className' | 'children'>;

const StudioButton = ({
  children,
  href,
  locale,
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
    if (locale) {
      return (
        <Link className={sharedClassName} href={href} locale={locale}>
          {children}
        </Link>
      );
    }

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
