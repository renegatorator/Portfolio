import classes from './StaticField.module.scss';

const StaticField = () => (
  <div className={classes.field} aria-hidden="true">
    <svg
      className={classes.network}
      viewBox="0 0 1200 800"
      preserveAspectRatio="xMidYMid slice"
      focusable="false"
    >
      <g className={classes.lines}>
        <line x1="48" y1="168" x2="372" y2="292" />
        <line x1="372" y1="292" x2="736" y2="148" />
        <line x1="372" y1="292" x2="548" y2="572" />
        <line x1="736" y1="148" x2="1144" y2="404" />
        <line x1="548" y1="572" x2="996" y2="656" />
        <line className={classes.trace} pathLength={1} x1="48" y1="168" x2="1144" y2="404" />
      </g>
    </svg>
  </div>
);

export default StaticField;
