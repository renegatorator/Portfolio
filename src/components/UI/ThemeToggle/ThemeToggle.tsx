import { DarkMode, LightMode } from '@mui/icons-material';
import { IconButton, Tooltip } from '@mui/material';
import { useTranslation } from 'next-i18next';

import { useTheme } from '@/utils/hooks/useTheme';

const ThemeToggle = () => {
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
        {isDark ? (
          <LightMode sx={{ fontSize: 20 }} aria-hidden="true" />
        ) : (
          <DarkMode sx={{ fontSize: 20 }} aria-hidden="true" />
        )}
      </IconButton>
    </Tooltip>
  );
};

export default ThemeToggle;
