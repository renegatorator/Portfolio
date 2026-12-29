import { useRef } from 'react';

import { useViewportPose } from '@/utils/hooks/useViewportPose';

import classes from './ReviewSketch.module.scss';

type ReviewKind = 'accessibility' | 'performance' | 'nextjs';

type ReviewSketchProps = {
  kind: ReviewKind;
  playing: boolean;
};

const ReviewSketch = ({ kind, playing }: ReviewSketchProps) => {
  const ref = useRef<HTMLDivElement>(null);
  useViewportPose(ref);
  return (
    <div
      ref={ref}
      className={classes.sketch}
      data-kind={kind}
      data-playing={playing ? 'true' : 'false'}
      aria-hidden="true"
    >
      {kind === 'accessibility' ? <AccessibilityArt /> : null}
      {kind === 'performance' ? <PerformanceArt /> : null}
      {kind === 'nextjs' ? <UpgradeArt /> : null}
    </div>
  );
};

const AccessibilityArt = () => (
  <>
    <svg viewBox="0 0 280 150" className={classes.base}>
      <rect x="18" y="28" width="64" height="34" rx="8" className={classes.control} />
      <rect x="108" y="28" width="64" height="34" rx="8" className={classes.control} />
      <rect x="198" y="28" width="64" height="34" rx="8" className={classes.control} />
      <rect x="108" y="104" width="64" height="28" rx="6" className={classes.keyWell} />
    </svg>
    <span className={classes.focusRing} />
    <span className={classes.keyCap} />
  </>
);

const PerformanceArt = () => (
  <>
    <svg viewBox="0 0 280 150" className={classes.base}>
      {[0, 1, 2, 3, 4, 5].map((column) => (
        <line
          key={column}
          x1={28 + column * 42}
          y1="18"
          x2={28 + column * 42}
          y2="132"
          className={classes.gridLine}
        />
      ))}
    </svg>
    {[0, 1, 2, 3].map((index) => (
      <span key={index} className={classes.bar} style={{ ['--i' as string]: index }} />
    ))}
  </>
);

const UpgradeArt = () => (
  <>
    <svg viewBox="0 0 280 150" className={classes.base}>
      <path d="M48 96 H132" className={classes.faintPath} />
      <path d="M48 96 C90 96 110 54 168 48 H228" className={classes.faintRoute} />
      <path d="M48 96 C90 96 110 54 168 48 H228" className={classes.route} />
      <circle cx="48" cy="96" r="5" className={classes.node} />
      <circle cx="228" cy="48" r="5" className={classes.node} />
    </svg>
    <span className={classes.module} />
  </>
);

export default ReviewSketch;
