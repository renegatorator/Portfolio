import classNames from 'classnames';
import { ReactNode } from 'react';

import classes from './StudioShell.module.scss';

type StudioShellProps = {
  copy: ReactNode;
  portrait: ReactNode;
  className?: string;
};

const StudioShell = ({ copy, portrait, className }: StudioShellProps) => (
  <div className={classNames(classes.shell, className)}>
    <div className={classes.copy}>{copy}</div>
    <div className={classes.portrait}>{portrait}</div>
  </div>
);

export default StudioShell;
