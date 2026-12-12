import { useFrame } from '@react-three/fiber';
import { RefObject, useRef } from 'react';

const readScrollProgress = () => {
  const height = window.visualViewport?.height ?? window.innerHeight;

  if (height <= 0) {
    return 0;
  }

  return window.scrollY / height;
};

/**
 * Scroll progress in viewport heights, sampled by the canvas frame.
 * Touch drags update scrollY even when the browser throttles scroll events,
 * and this adds no second animation loop.
 */
export const useScrollParallax = (enabled: boolean): RefObject<number> => {
  const scrollRef = useRef(0);

  useFrame(() => {
    scrollRef.current = enabled ? readScrollProgress() : 0;
  });

  return scrollRef;
};
