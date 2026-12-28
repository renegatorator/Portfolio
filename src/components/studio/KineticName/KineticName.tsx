import classNames from 'classnames';

import classes from './KineticName.module.scss';

type KineticNameProps = {
  givenName: string;
  familyName: string;
  className?: string;
};

const KineticName = ({ givenName, familyName, className }: KineticNameProps) => (
  <h1 className={classNames(classes.name, className)}>
    <span className={classes.line}>
      <span className={classes.rise}>{givenName}</span>
    </span>
    <span className={classes.line}>
      <span className={classes.rise}>{familyName}</span>
    </span>
  </h1>
);

export default KineticName;
