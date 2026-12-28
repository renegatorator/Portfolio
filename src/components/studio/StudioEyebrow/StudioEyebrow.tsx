import classNames from 'classnames';
import { ReactNode } from 'react';

import classes from './StudioEyebrow.module.scss';

type StudioEyebrowProps = {
  children: ReactNode;
  className?: string;
};

const StudioEyebrow = ({ children, className }: StudioEyebrowProps) => (
  <p className={classNames(classes.eyebrow, className)}>{children}</p>
);

export default StudioEyebrow;
