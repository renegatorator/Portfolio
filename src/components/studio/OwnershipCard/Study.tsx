import classes from './OwnershipCard.module.scss';

export type StudyKind = 'design' | 'modernization' | 'quality';

const architectureLayers = [0, 1, 2, 3, 4] as const;
const modernizationSteps = [0, 1, 2, 3] as const;
const signalBands = [0, 1, 2, 3, 4] as const;

/**
 * Capability line studies. Each kind has its own continuous motion vocabulary:
 * assembling layers, stepwise replacement, and a signal that settles and flows.
 */
const Study = ({ kind }: { kind: StudyKind }) => (
  <svg
    aria-hidden="true"
    focusable="false"
    className={classes.study}
    data-kind={kind}
    viewBox="-88 -52 176 104"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.15"
    strokeLinecap="round"
    strokeLinejoin="round"
  >
    {kind === 'design' ? <ArchitectureArt /> : null}
    {kind === 'modernization' ? <ModernizationArt /> : null}
    {kind === 'quality' ? <QualityArt /> : null}
  </svg>
);

const ArchitectureArt = () => (
  <g className={classes.architecture}>
    {architectureLayers.map((i) => {
      const y = i * 9 - 18;
      const opacity = 1 - i * 0.1;
      return (
        <g
          key={i}
          className={classes.archLayer}
          style={{ ['--i' as string]: i }}
          strokeOpacity={opacity}
        >
          <path d={`M-48 ${y} L0 ${y - 14} L48 ${y} L0 ${y + 14}Z`} />
          <path d={`M-18 ${y + 3} L0 ${y - 3} L18 ${y + 3}`} strokeOpacity={opacity * 0.5} />
          <circle cx="0" cy={y} r="1.6" fill="currentColor" stroke="none" opacity={0.55} />
        </g>
      );
    })}
    <path className={classes.archSpine} d="M0 -32 V32" strokeOpacity="0.28" />
    <path
      className={classes.archBrace}
      d="M-36 -8 L-22 0 L-36 8 M36 -8 L22 0 L36 8"
      strokeOpacity="0.35"
    />
  </g>
);

const ModernizationArt = () => (
  <g className={classes.modernization}>
    <path className={classes.modernTrack} d="M-58 0 H58" strokeOpacity="0.2" />
    <path
      className={classes.modernRail}
      d="M0 -30 V30"
      strokeOpacity="0.16"
      strokeDasharray="2 4"
    />
    {modernizationSteps.map((i) => {
      const y = i * 14 - 21;
      return (
        <g key={i} className={classes.modernStep} style={{ ['--i' as string]: i }}>
          <rect
            className={classes.legacyBlock}
            x="-52"
            y={y - 5}
            width="44"
            height="10"
            rx="2.5"
            strokeDasharray="3.5 2.5"
            strokeOpacity="0.75"
          />
          <path className={classes.stepArrow} d={`M-4 ${y} H4`} strokeOpacity="0.4" />
          <rect
            className={classes.nextBlock}
            x="8"
            y={y - 5}
            width="44"
            height="10"
            rx="2.5"
            strokeOpacity="0.95"
          />
          <circle
            className={classes.nextNode}
            cx="52"
            cy={y}
            r="2.4"
            fill="currentColor"
            stroke="none"
          />
        </g>
      );
    })}
  </g>
);

const QualityArt = () => (
  <g className={classes.quality}>
    {signalBands.map((i) => {
      const y = i * 6 - 12;
      const amp = 14 - i * 1.5;
      const rough = `M-68 ${y} C-48 ${y - amp} -36 ${y + amp} -18 ${y - amp * 0.6} S8 ${y + amp * 0.8} 28 ${y - amp * 0.35} S52 ${y + amp * 0.45} 68 ${y}`;
      const smooth = `M-68 ${y} C-42 ${y - 3} -22 ${y + 2} -2 ${y - 1.5} S38 ${y + 2} 68 ${y}`;
      return (
        <g key={i} className={classes.signalGroup} style={{ ['--i' as string]: i }}>
          <path className={classes.signalRough} d={rough} strokeOpacity={0.88 - i * 0.08} />
          <path className={classes.signalSmooth} d={smooth} strokeOpacity={0.9 - i * 0.08} />
        </g>
      );
    })}
    <path
      className={classes.signalFlow}
      d="M-68 16 C-36 -4 -8 20 20 4 S52 18 68 6"
      strokeOpacity="0.55"
    />
  </g>
);

export default Study;
