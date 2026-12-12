import Image from 'next/image';
import { useId } from 'react';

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
  const filterId = `rk-mark-${useId().replace(/:/g, '')}`;

  if (logo) {
    return <Image src={logo} alt={company} width={width} height={height} className={className} />;
  }

  const tone = isDark ? '1' : '0';

  return (
    <svg
      data-mark="monogram"
      className={className}
      width={width}
      height={height}
      viewBox="0 0 310 215"
      role="img"
      aria-label={company}
    >
      <filter id={filterId} colorInterpolationFilters="sRGB">
        <feComponentTransfer>
          <feFuncR type="discrete" tableValues={tone} />
          <feFuncG type="discrete" tableValues={tone} />
          <feFuncB type="discrete" tableValues={tone} />
          <feFuncA type="discrete" tableValues="0 0 1 1" />
        </feComponentTransfer>
      </filter>
      <image
        href={rkMonogramSrc(false)}
        width="310"
        height="215"
        filter={`url(#${filterId})`}
        preserveAspectRatio="xMidYMid meet"
      />
    </svg>
  );
};

export default ExperienceMark;
