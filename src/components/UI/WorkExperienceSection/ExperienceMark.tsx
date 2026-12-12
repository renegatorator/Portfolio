import Image from 'next/image';

import { rkMonogramSrc } from '@/components/UI/Logo/Logo';
import { useTheme } from '@/utils/hooks/useTheme';

type ExperienceMarkProps = {
  logo?: string;
  company: string;
  width: number;
  height: number;
  className?: string;
};

const ExperienceMark = ({ logo, company, width, height, className }: ExperienceMarkProps) => {
  const { isDark } = useTheme();

  return (
    <Image
      src={logo ?? rkMonogramSrc(isDark)}
      alt={company}
      width={width}
      height={height}
      className={className}
    />
  );
};

export default ExperienceMark;
