import { useCallback, useEffect, useRef, useState } from 'react';

interface UseScreenshotCarouselOptions {
  total: number;
  initialIndex: number;
}

// Manual navigation only. The slides do not advance on a timer.
export const useScreenshotCarousel = ({ total, initialIndex }: UseScreenshotCarouselOptions) => {
  const [currentIndex, setCurrentIndex] = useState(initialIndex);
  const [isAnimating, setIsAnimating] = useState(false);
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);

  const stateRef = useRef({ currentIndex, isAnimating, total, lightboxIndex });
  useEffect(() => {
    stateRef.current = { currentIndex, isAnimating, total, lightboxIndex };
  });

  const animTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    return () => {
      if (animTimeoutRef.current) clearTimeout(animTimeoutRef.current);
    };
  }, []);

  const goTo = useCallback(
    (index: number) => {
      if (stateRef.current.total === 0) return false;
      if (stateRef.current.isAnimating) return false;
      const clamped = ((index % total) + total) % total;
      if (clamped === stateRef.current.currentIndex) return false;
      setCurrentIndex(clamped);
      const reduceMotion =
        typeof window !== 'undefined' &&
        window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      if (!reduceMotion) {
        setIsAnimating(true);
        if (animTimeoutRef.current) clearTimeout(animTimeoutRef.current);
        animTimeoutRef.current = setTimeout(() => setIsAnimating(false), 340);
      }
      return true;
    },
    [total],
  );

  const openLightbox = useCallback((idx: number) => {
    setLightboxIndex(idx);
  }, []);

  const closeLightbox = useCallback(() => {
    setLightboxIndex(null);
  }, []);

  const lightboxPrev = useCallback(() => {
    setLightboxIndex((prevIdx) => {
      if (prevIdx === null) return prevIdx;
      const nextIdx = (((prevIdx - 1) % total) + total) % total;
      goTo(nextIdx);
      return nextIdx;
    });
  }, [goTo, total]);

  const lightboxNext = useCallback(() => {
    setLightboxIndex((prevIdx) => {
      if (prevIdx === null) return prevIdx;
      const nextIdx = (prevIdx + 1) % total;
      goTo(nextIdx);
      return nextIdx;
    });
  }, [goTo, total]);

  useEffect(() => {
    if (lightboxIndex === null) return;
    const html = document.documentElement;
    const previous = html.style.overflow;
    html.style.overflow = 'hidden';
    return () => {
      html.style.overflow = previous;
    };
  }, [lightboxIndex]);

  const handleLightboxKeyDown = useCallback(
    (e: React.KeyboardEvent) => {
      if (total <= 1) return;
      if (e.key === 'ArrowLeft') {
        e.preventDefault();
        lightboxPrev();
      }
      if (e.key === 'ArrowRight') {
        e.preventDefault();
        lightboxNext();
      }
    },
    [lightboxPrev, lightboxNext, total],
  );

  return {
    currentIndex,
    lightboxIndex,
    openLightbox,
    closeLightbox,
    handleManualGoTo: goTo,
    lightboxPrev,
    lightboxNext,
    handleLightboxKeyDown,
  };
};
