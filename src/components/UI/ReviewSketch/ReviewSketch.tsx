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
      {kind === 'accessibility' ? <AccessibilityArt playing={playing} copy={copy} /> : null}
      {kind === 'performance' ? <PerformanceArt playing={playing} copy={copy} /> : null}
      {kind === 'nextjs' ? <UpgradeArt playing={playing} copy={copy} /> : null}
    </div>
  );
};

type ArtProps = {
  playing: boolean;
  copy: ReviewSketchCopy;
};

const AccessibilityArt = ({ playing, copy }: ArtProps) => (
  <div className={classes.formScene}>
    <p className={classes.errorBanner} data-linked={playing ? 'true' : 'false'}>
      {playing ? copy.fieldError : copy.vagueError}
    </p>
    <div className={classes.field} data-invalid={playing ? 'true' : 'false'}>
      <span className={classes.fieldLabel}>{copy.emailLabel}</span>
      <span className={classes.fieldInput}>{copy.emailValue}</span>
      {playing ? <span className={classes.fieldMessage}>{copy.fieldError}</span> : null}
    </div>
    <span className={classes.submit}>{copy.submit}</span>
    {playing ? <span className={classes.errorLink} /> : null}
  </div>
);

const PerformanceArt = ({ playing, copy }: ArtProps) => (
  <div className={classes.dashboardScene}>
    <div className={classes.dashboardHead}>
      <span className={classes.chip}>{playing ? copy.readyLabel : copy.slowLabel}</span>
    </div>
    <div className={classes.requestRow} data-mode={playing ? 'parallel' : 'serial'}>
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

const UpgradeArt = ({ playing, copy }: ArtProps) => (
  <div className={classes.upgradeScene}>
    <div className={classes.routeCard} data-state="current">
      <span className={classes.routeTag}>{copy.currentLabel}</span>
      <span className={classes.routePath}>/dashboard</span>
    </div>
    <span className={classes.routeArrow} data-complete={playing ? 'true' : 'false'} />
    <div className={classes.routeCard} data-state={playing ? 'upgraded' : 'waiting'}>
      <span className={classes.routeTag}>{copy.upgradedLabel}</span>
      <span className={classes.routePath}>/dashboard</span>
      {playing ? <span className={classes.routeCheck} /> : null}
    </div>
  </div>
);

export default ReviewSketch;
