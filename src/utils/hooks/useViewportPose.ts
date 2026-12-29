import { RefObject, useEffect } from 'react';

const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value));

// Subscribe every layer to the same preference change, even during a layout update.
let motionQuery: MediaQueryList | undefined;
let pointerQuery: MediaQueryList | undefined;

// All artwork shares the viewport as its pointer coordinate system. Scroll is local
// to the time each piece spends on screen, including artwork below the first fold.
export const useViewportPose = (targetRef: RefObject<HTMLElement | null>) => {
  useEffect(() => {
    const target = targetRef.current;
    if (!target) return;

    const reduced = (motionQuery ??= window.matchMedia('(prefers-reduced-motion: reduce)'));
    const fine = (pointerQuery ??= window.matchMedia('(any-hover: hover) and (any-pointer: fine)'));
    let frame = 0;
    let visible = false;
    let measure = true;
    let x = 0;
    let y = 0;
    let goalX = 0;
    let goalY = 0;

    const write = () => {
      target.style.setProperty('--px', x.toFixed(4));
      target.style.setProperty('--py', y.toFixed(4));
    };

    const update = () => {
      frame = 0;
      if (!visible || document.hidden || reduced.matches) return;
      if (measure) {
        measure = false;
        const rect = target.getBoundingClientRect();
        // Heroes start at rest. Later illustrations start as they enter the viewport.
        const top = rect.top + window.scrollY;
        const start = Math.max(0, top - window.innerHeight);
        const travel = Math.max(1, top + rect.height - start);
        const progress = clamp((window.scrollY - start) / travel, 0, 1);
        target.style.setProperty('--pose', progress.toFixed(4));
      }
      if (x === goalX && y === goalY) return;
      x = Math.abs(goalX - x) < 0.006 ? goalX : x + (goalX - x) * 0.16;
      y = Math.abs(goalY - y) < 0.006 ? goalY : y + (goalY - y) * 0.16;
      write();
      if (x !== goalX || y !== goalY) frame = requestAnimationFrame(update);
    };

    const schedule = () => {
      if (!frame && visible && !document.hidden && !reduced.matches) {
        frame = requestAnimationFrame(update);
      }
    };
    const refresh = () => {
      measure = true;
      schedule();
    };
    const move = (event: PointerEvent) => {
      if (event.pointerType === 'touch' || reduced.matches || !fine.matches) return;
      goalX = clamp((2 * event.clientX) / window.innerWidth - 1, -1, 1);
      goalY = clamp((2 * event.clientY) / window.innerHeight - 1, -1, 1);
      schedule();
    };
    const leave = () => {
      goalX = goalY = 0;
      schedule();
    };
    const preferences = () => {
      if (reduced.matches || !fine.matches) {
        x = y = goalX = goalY = 0;
        write();
      }
      if (reduced.matches) {
        target.style.setProperty('--pose', '0');
      }
      refresh();
    };
    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      refresh();
    });
    const resize = new ResizeObserver(([entry]) => {
      target.style.setProperty('--sw', `${entry.contentRect.width}px`);
      refresh();
    });
    observer.observe(target);
    resize.observe(target);
    preferences();
    window.addEventListener('scroll', refresh, { passive: true });
    window.addEventListener('resize', refresh);
    window.addEventListener('pointermove', move, { passive: true });
    window.addEventListener('blur', leave);
    document.documentElement.addEventListener('pointerleave', leave);
    document.addEventListener('visibilitychange', refresh);
    reduced.addEventListener('change', preferences);
    fine.addEventListener('change', preferences);
    return () => {
      observer.disconnect();
      resize.disconnect();
      cancelAnimationFrame(frame);
      window.removeEventListener('scroll', refresh);
      window.removeEventListener('resize', refresh);
      window.removeEventListener('pointermove', move);
      window.removeEventListener('blur', leave);
      document.documentElement.removeEventListener('pointerleave', leave);
      document.removeEventListener('visibilitychange', refresh);
      reduced.removeEventListener('change', preferences);
      fine.removeEventListener('change', preferences);
    };
  }, [targetRef]);
};
