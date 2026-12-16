import dynamic from 'next/dynamic';
import { useEffect, useRef, useState } from 'react';

import classes from './TechBackground.module.scss';

// three.js is loaded client-side only, after the page content has painted.
const BackgroundCanvas = dynamic(() => import('./BackgroundCanvas'), { ssr: false });

const TechBackground = () => {
  const rootRef = useRef<HTMLDivElement>(null);
  const [canvasReady, setCanvasReady] = useState(false);

  // The Three.js chunk stays off the first render. It mounts after the load
  // event, once the first paint has had the thread, so the scene still appears.
  useEffect(() => {
    let cancelled = false;
    let idleId = 0;
    let timeoutId = 0;

    const mount = () => {
      if (!cancelled) {
        setCanvasReady(true);
      }
    };

    const schedule = () => {
      // Evaluating three.js is one long task. A short idle timeout still ran
      // inside the load trace and counted that task as blocking time. Wait
      // until the first paint has settled, then mount on the next idle turn.
      // The flat field behind the canvas is already painted.
      const start = () => {
        if (cancelled) {
          return;
        }
        if (typeof window.requestIdleCallback === 'function') {
          idleId = window.requestIdleCallback(mount);
          return;
        }
        mount();
      };
      timeoutId = window.setTimeout(start, 4000);
    };

    if (document.readyState === 'complete') {
      schedule();
    } else {
      window.addEventListener('load', schedule, { once: true });
    }

    return () => {
      cancelled = true;
      window.removeEventListener('load', schedule);
      if (idleId && typeof window.cancelIdleCallback === 'function') {
        window.cancelIdleCallback(idleId);
      }
      if (timeoutId) {
        window.clearTimeout(timeoutId);
      }
    };
  }, []);

  // Keep the fixed canvas aligned with the visual viewport — inset: 0 tracks
  // the layout viewport and leaves a gap when the URL bar hides on mobile.
  useEffect(() => {
    const root = rootRef.current;
    const viewport = window.visualViewport;

    if (!root || !viewport) {
      return;
    }

    const sync = () => {
      root.style.height = `${viewport.height}px`;
      root.style.transform = `translateY(${viewport.offsetTop}px)`;
    };

    sync();
    // passive: true lets the compositor skip waiting for JS before scrolling.
    viewport.addEventListener('resize', sync, { passive: true });
    viewport.addEventListener('scroll', sync, { passive: true });

    return () => {
      viewport.removeEventListener('resize', sync);
      viewport.removeEventListener('scroll', sync);
    };
  }, []);

  return (
    <div ref={rootRef} className={classes.background} aria-hidden="true">
      {canvasReady && <BackgroundCanvas />}
      <div className={classes.scrim} />
    </div>
  );
};

export default TechBackground;
