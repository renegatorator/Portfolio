import { useEffect } from 'react';

/**
 * Pauses decorative CSS animations while the tab is hidden by toggling
 * `data-motion-paused` on the document element. Reduced motion stays a
 * media-query concern so static alternatives remain available.
 */
export const useDocumentMotionPause = () => {
  useEffect(() => {
    const root = document.documentElement;
    const sync = () => {
      if (document.hidden) {
        root.setAttribute('data-motion-paused', '');
      } else {
        root.removeAttribute('data-motion-paused');
      }
    };

    sync();
    document.addEventListener('visibilitychange', sync);
    return () => {
      document.removeEventListener('visibilitychange', sync);
      root.removeAttribute('data-motion-paused');
    };
  }, []);
};
