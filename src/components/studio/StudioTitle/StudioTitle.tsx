import classNames from 'classnames';
import { ReactNode } from 'react';

import classes from './StudioTitle.module.scss';

type StudioTitleProps =
  | { variant: 'name'; children: ReactNode; className?: string }
  | { variant: 'statement' | 'contact'; children: string; className?: string };

const StudioTitle = ({ variant, children, className }: StudioTitleProps) => {
  // The last word carries the accent in each localized statement.
  const split = variant === 'statement' ? children.lastIndexOf(' ') + 1 : 0;
  return (
    <h1 className={classNames(classes.title, classes[variant], className)}>
      <span className={classes.mask}>
        <span className={classes.rise}>
          {variant === 'statement' && split ? (
            <>
              {children.slice(0, split)}
              <span className={classes.accent}>{children.slice(split)}</span>
            </>
          ) : (
            children
          )}
        </span>
      </span>
    </h1>
  );
};

export default StudioTitle;
