import Image from 'next/image';

type ExperienceMarkProps = {
  logo?: string;
  company: string;
  width: number;
  height: number;
  className?: string;
};

const ExperienceMark = ({ logo, company, width, height, className }: ExperienceMarkProps) => {
  if (!logo) {
    return null;
  }

  return <Image src={logo} alt={company} width={width} height={height} className={className} />;
};

export default ExperienceMark;
