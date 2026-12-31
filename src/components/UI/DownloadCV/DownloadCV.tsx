import FileDownloadOutlinedIcon from '@mui/icons-material/FileDownloadOutlined';
import { Button, SxProps, Theme } from '@mui/material';
import { DE, GB, SI } from 'country-flag-icons/react/3x2';
import { useRouter } from 'next/router';
import { useTranslation } from 'next-i18next';

import { DEFAULT_LOCALE, Locale, SUPPORTED_LOCALES } from '@/constants/locales';

import classes from './DownloadCV.module.scss';

interface DownloadCVProps {
  variant?: 'contained' | 'outlined' | 'text';
  size?: 'small' | 'medium' | 'large';
  className?: string;
  sx?: SxProps<Theme>;
}

const CV_MAP: Record<Locale, string> = {
  en: '/cv/Rene_Krajnc_EN_2026.pdf',
  sl: '/cv/Rene_Krajnc_SL_2026.pdf',
  de: '/cv/Rene_Krajnc_DE_2026.pdf',
};

const FLAG_COMPONENTS: Record<Locale, typeof GB> = { en: GB, sl: SI, de: DE };

const isLocale = (value: string | undefined): value is Locale =>
  (SUPPORTED_LOCALES as readonly string[]).includes(value ?? '');

const DownloadCV = ({ variant = 'outlined', size = 'medium', className, sx }: DownloadCVProps) => {
  const { t } = useTranslation();
  const { locale } = useRouter();
  const resolvedLocale = isLocale(locale) ? locale : DEFAULT_LOCALE;
  const Flag = FLAG_COMPONENTS[resolvedLocale];
  const cvPath = CV_MAP[resolvedLocale];

  return (
    <Button
      variant={variant}
      size={size}
      startIcon={<FileDownloadOutlinedIcon fontSize="small" />}
      endIcon={<Flag className={classes.flag} aria-hidden="true" />}
      component="a"
      href={cvPath}
      download
      aria-label={t('workExperience.downloadCvLabel')}
      className={`${classes.btn}${className ? ` ${className}` : ''}`}
      sx={sx}
    >
      {t('workExperience.downloadCv')}
    </Button>
  );
};

export default DownloadCV;
