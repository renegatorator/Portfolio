import { IconButton, Tooltip } from '@mui/material';
import { useTranslation } from 'next-i18next';
import { useId } from 'react';

import { useTheme } from '@/utils/hooks/useTheme';

import classes from './ThemeToggle.module.scss';

const ThemeToggle = () => {
  const maskId = useId();
  const { isDark, toggleTheme } = useTheme();
  const { t } = useTranslation();
  const label = isDark ? t('theme.switchToLight') : t('theme.switchToDark');

  return (
    <Tooltip title={label} describeChild={false}>
      <IconButton
        onClick={toggleTheme}
        aria-label={label}
        sx={{
          color: 'var(--studio-text)',
          backgroundColor: 'var(--studio-bg-elevated)',
          border: '1px solid var(--studio-border)',
          '&:hover': {
            backgroundColor: 'var(--hover-primary)',
            borderColor: 'var(--studio-accent)',
            color: 'var(--studio-accent)',
          },
          '&:focus': {
            outline: 'none',
          },
          '&:focus-visible': {
            outline: '3px solid var(--studio-focus)',
            outlineOffset: '4px',
          },
          transition:
            'background-color 0.2s ease-in-out, border-color 0.2s ease-in-out, color 0.2s ease-in-out',
          '@media (prefers-reduced-motion: reduce)': {
            transition: 'none',
          },
          width: 44,
          height: 44,
        }}
      >
        <svg
          className={classes.icon}
          data-moon={!isDark}
          width="22"
          height="22"
          viewBox="0 0 24 24"
          aria-hidden="true"
          focusable="false"
        >
          <mask id={maskId}>
            <rect width="24" height="24" fill="white" />
            <circle className={classes.shadow} cx="16" cy="8" r="8" fill="black" />
          </mask>
          <circle
            className={classes.disc}
            cx="12"
            cy="12"
            r="9"
            fill="currentColor"
            mask={`url(#${maskId})`}
          />
          <g stroke="currentColor" strokeWidth="1.8" strokeLinecap="round">
            {Array.from({ length: 8 }, (_, i) => (
              <g key={i} transform={`rotate(${i * 45} 12 12)`}>
                <path className={classes.ray} d="M12 1.5v2.3" />
              </g>
            ))}
          </g>
        </svg>
      </IconButton>
    </Tooltip>
  );
};

export default ThemeToggle;
