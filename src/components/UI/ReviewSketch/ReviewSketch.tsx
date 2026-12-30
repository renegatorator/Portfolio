import { useRef } from 'react';

import { useViewportPose } from '@/utils/hooks/useViewportPose';

import classes from './ReviewSketch.module.scss';

type ReviewKind = 'accessibility' | 'performance' | 'nextjs';

export type ReviewSketchCopy = {
  emailLabel: string;
  emailValue: string;
  vagueError: string;
  fieldError: string;
  submit: string;
  requestLabel: string;
  slowLabel: string;
  readyLabel: string;
  currentLabel: string;
  upgradedLabel: string;
};

type ReviewSketchProps = {
  kind: ReviewKind;
  playing: boolean;
  copy: ReviewSketchCopy;
};

const ReviewSketch = ({ kind, playing, copy }: ReviewSketchProps) => {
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
      {kind === 'accessibility' ? <AccessibilityArt copy={copy} /> : null}
      {kind === 'performance' ? <PerformanceArt copy={copy} /> : null}
      {kind === 'nextjs' ? <UpgradeArt copy={copy} /> : null}
    </div>
  );
};

type ArtProps = {
  copy: ReviewSketchCopy;
};

const AccessibilityArt = ({ copy }: ArtProps) => (
  <div className={classes.formScene}>
    <p className={classes.errorBanner}>{copy.vagueError}</p>
    <div className={classes.field}>
      <span className={classes.fieldLabel}>{copy.emailLabel}</span>
      <span className={classes.fieldInput}>{copy.emailValue}</span>
      <span className={classes.fieldMessage}>{copy.fieldError}</span>
    </div>
    <span className={classes.submit}>{copy.submit}</span>
    <span className={classes.errorLink} />
  </div>
);

const PerformanceArt = ({ copy }: ArtProps) => (
  <div className={classes.dashboardScene}>
    <div className={classes.dashboardHead}>
      <span className={classes.chip} data-state="slow">
        {copy.slowLabel}
      </span>
      <span className={classes.chip} data-state="ready">
        {copy.readyLabel}
      </span>
    </div>
    <div className={classes.requestRow}>
      {[0, 1, 2].map((index) => (
        <span
          key={index}
          className={classes.requestBar}
          style={{ ['--i' as string]: index }}
          data-label={copy.requestLabel}
        />
      ))}
    </div>
    <div className={classes.chart}>
      {[0, 1, 2, 3].map((index) => (
        <span key={index} className={classes.chartBar} style={{ ['--i' as string]: index }} />
      ))}
    </div>
  </div>
);

const UpgradeArt = ({ copy }: ArtProps) => (
  <div className={classes.upgradeScene}>
    <div className={classes.routeCard} data-state="current">
      <span className={classes.routeTag}>{copy.currentLabel}</span>
      <span className={classes.routePath}>/dashboard</span>
    </div>
    <span className={classes.routeArrow} />
    <div className={classes.routeCard} data-state="next">
      <span className={classes.routeTag}>{copy.upgradedLabel}</span>
      <span className={classes.routePath}>/dashboard</span>
      <span className={classes.routeCheck} />
    </div>
  </div>
);

export default ReviewSketch;
