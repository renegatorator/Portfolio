import classes from './OwnershipCard.module.scss';

export type StudyKind = 'design' | 'modernization' | 'quality';

// One family of line studies: a stack, a progressive twist and a response curve.
const Study = ({ kind }: { kind: StudyKind }) => (
  <svg
    aria-hidden="true"
    focusable="false"
    className={classes.study}
    data-kind={kind}
    viewBox="-80 -50 160 100"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.1"
  >
    {kind === 'design' && (
      <g className={classes.studyMotion}>
        {Array.from({ length: 7 }, (_, i) => (
          <path
            key={i}
            d="M-59 0 0 -21 59 0 0 21Z"
            transform={`translate(0 ${i * 7 - 21})`}
            strokeOpacity={1 - i * 0.1}
          />
        ))}
      </g>
    )}
    {kind === 'modernization' && (
      <g className={classes.studyMotion}>
        {Array.from({ length: 19 }, (_, i) => (
          <ellipse
            key={i}
            cx="0"
            cy="0"
            rx="18"
            ry="36"
            transform={`translate(${i * 4.5 - 40.5} 0) rotate(${i * 8 - 72})`}
            strokeOpacity={0.95 - Math.abs(i - 9) * 0.055}
          />
        ))}
      </g>
    )}
    {kind === 'quality' && (
      <g className={classes.studyMotion}>
        {Array.from({ length: 15 }, (_, i) => (
          <path
            key={i}
            d={`M-68 ${i * 1.6} C-16 ${i * 1.6} -32 -66 4 ${i * 2 - 6} S39 -31 68 ${i * 1.6 - 22}`}
            strokeOpacity={1 - i * 0.045}
          />
        ))}
      </g>
    )}
  </svg>
);

export default Study;
