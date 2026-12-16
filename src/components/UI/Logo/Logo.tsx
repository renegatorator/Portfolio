import classNames from 'classnames';
import Image from 'next/image';

import { useTheme } from '@/utils/hooks/useTheme';

import styles from './Logo.module.scss';

interface LogoProps {
  className?: string;
  priority?: boolean;
}

export const rkMonogramSrc = (isDark: boolean): string =>
  isDark ? '/images/logo/logo-initials-dark.png' : '/images/logo/logo-initials.png';

const fullLogo = (isDark: boolean) =>
  isDark
    ? { src: '/images/logo/logo-full-dark.png', width: 823, height: 212 }
    : { src: '/images/logo/logo-full.png', width: 825, height: 214 };

const markLogo = (isDark: boolean) =>
  isDark
    ? { src: rkMonogramSrc(true), width: 316, height: 214 }
    : { src: rkMonogramSrc(false), width: 310, height: 215 };

const Logo = ({ className = '', priority = false }: LogoProps) => {
  const { isDark } = useTheme();
  const full = fullLogo(isDark);
  const mark = markLogo(isDark);

  return (
    <>
      {/* Desktop: Full logo. Width and height match the file so the displayed ratio stays true. */}
      <Image
        src={full.src}
        alt="Rene Krajnc"
        width={full.width}
        height={full.height}
        className={classNames(styles.desktopLogo, className)}
        priority={priority}
        loading={priority ? undefined : 'eager'}
      />
      {/* Mobile: Initials logo */}
      <Image
        src={mark.src}
        alt="Rene Krajnc"
        width={mark.width}
        height={mark.height}
        className={`${styles.mobileLogo} ${className}`}
        priority={priority}
        loading={priority ? undefined : 'eager'}
      />
    </>
  );
};

export default Logo;
