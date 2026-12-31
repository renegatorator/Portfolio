import { useDocumentMotionPause } from '@/utils/hooks/useDocumentMotionPause';

import classes from './AmbientField.module.scss';

/**
 * Soft, page-wide light that keeps the studio ground alive without interaction.
 * Decorative only — paused when the tab is hidden and removed for reduced motion.
 */
const AmbientField = () => {
  useDocumentMotionPause();

  return (
    <div className={classes.field} aria-hidden="true">
      <span className={`${classes.orb} ${classes.orbA}`} />
      <span className={`${classes.orb} ${classes.orbB}`} />
      <span className={`${classes.orb} ${classes.orbC}`} />
    </div>
  );
};

export default AmbientField;
