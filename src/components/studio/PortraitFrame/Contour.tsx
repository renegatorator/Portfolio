import classes from './PortraitFrame.module.scss';

const terminals = [-132, -42, 48, 138];

const Contour = () => (
  <svg
    viewBox="-250 -250 500 500"
    className={classes.contour}
    aria-hidden="true"
    focusable="false"
    fill="none"
    stroke="currentColor"
  >
    <g className={classes.traces}>
      {terminals.map((angle) => (
        <g key={angle} transform={`rotate(${angle})`}>
          <path d="M-78 -188 -46 -220H6L18 -232H74L86 -220H110" opacity=".58" />
          <path d="M-74 -184 -44 -214H11L23 -226H70L82 -214H95" opacity=".35" />
          <path d="M-30 -204H20L35 -219H66L78 -207" strokeWidth="1.6" />
          <circle cx="113" cy="-220" r="3" />
          <circle cx="78" cy="-207" r="3.3" fill="currentColor" />
          <path d="M-35 -229H-8M-30 -234H-3" strokeWidth="2" opacity=".8" />
        </g>
      ))}
    </g>
    <g className={classes.dial}>
      <circle r="208" strokeDasharray="255 32 20 20" opacity=".45" />
      {/* Short and long ticks share the same scale without one DOM node per tick. */}
      <circle r="201" pathLength="1200" strokeDasharray="1 9" strokeWidth="4" opacity=".55" />
      <circle r="198" pathLength="1200" strokeDasharray="2 48" strokeWidth="10" />
      <circle r="190" opacity=".36" />
      <circle r="185" strokeWidth="3" strokeDasharray="108 26 12 16 114 14.6" />
      <circle r="179" strokeWidth="1.4" strokeDasharray="3 5.033" opacity=".6" />
      <path d="M-6 -211H6L0 -202ZM-6 211H6L0 202Z" fill="currentColor" />
    </g>
    <g className={classes.orbit}>
      <circle r="219" strokeWidth="1.2" strokeDasharray="127 217" opacity=".72" />
      <circle r="224" strokeWidth="5" strokeDasharray="38 314" />
      <circle r="228" strokeDasharray="8 3 8 3 8 328" strokeWidth="2" opacity=".76" />
      <circle r="199" strokeWidth="8" strokeDasharray="27 598" opacity=".54" />
      <circle r="171" strokeWidth="2" strokeDasharray="92 12 13 420" />
    </g>
  </svg>
);
export default Contour;
