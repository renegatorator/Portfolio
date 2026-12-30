import { Tooltip } from '@mui/material';
import classNames from 'classnames';
import { useTranslation } from 'next-i18next';
import { useId, useState } from 'react';

import { useMagneticField } from '@/utils/hooks/useMagneticField';
import { useReducedMotion } from '@/utils/hooks/useReducedMotion';
import { useTheme } from '@/utils/hooks/useTheme';

import classes from './ThemeToggle.module.scss';

const ThemeToggle = () => {
  const maskId = useId();
  const { isDark, toggleTheme } = useTheme();
  const { t } = useTranslation();
  const label = isDark ? t('theme.switchToLight') : t('theme.switchToDark');
  const prefersReducedMotion = useReducedMotion();
  const [node, setNode] = useState<HTMLButtonElement | null>(null);
  useMagneticField(node, !prefersReducedMotion);

  return (
    <Tooltip title={label} describeChild={false}>
      <button
        ref={setNode}
        type="button"
        className={classes.toggle}
        onClick={toggleTheme}
        aria-label={label}
        aria-pressed={isDark}
      >
        <svg
          className={classNames(classes.icon, !isDark && classes.moon)}
          width="22"
          height="22"
          viewBox="0 0 24 24"
          aria-hidden="true"
          focusable="false"
        >
          <defs>
            <mask id={maskId}>
              <rect width="24" height="24" fill="white" />
              <circle className={classes.shadow} cx="16" cy="8" r="8" fill="black" />
            </mask>
          </defs>
          <g className={classes.core}>
            <circle
              className={classes.disc}
              cx="12"
              cy="12"
              r="9"
              fill="currentColor"
              mask={`url(#${maskId})`}
            />
          </g>
          <g className={classes.rays} stroke="currentColor" strokeWidth="1.7" strokeLinecap="round">
            {Array.from({ length: 8 }, (_, i) => (
              <g key={i} transform={`rotate(${i * 45} 12 12)`}>
                <path className={classes.ray} d="M12 1.35v2.55" />
              </g>
            ))}
          </g>
        </svg>
      </button>
    </Tooltip>
  );
};

export default ThemeToggle;
