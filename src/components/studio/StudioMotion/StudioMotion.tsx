import { domAnimation, LazyMotion } from 'motion/react';
import { ReactNode } from 'react';

type StudioMotionProps = {
  children: ReactNode;
};

const StudioMotion = ({ children }: StudioMotionProps) => (
  <LazyMotion features={domAnimation}>{children}</LazyMotion>
);

export default StudioMotion;
