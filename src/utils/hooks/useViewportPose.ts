import { RefObject, useEffect } from 'react';

type PoseOptions = {
  range?: number;
  pointerRoot?: RefObject<HTMLElement | null>;
};

const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value));

/**
 * Writes scroll progress and a damped fine-pointer offset onto the target.
 * Scroll progress is independent of hover capability so touch can drive it.
 * `--pose` runs from 0 (separated) to 1 (settled). `--px` and `--py` run from -1 to 1.
 */
export const useViewportPose = (
  targetRef: RefObject<HTMLElement | null>,
  { range = 280, pointerRoot }: PoseOptions = {},
) => {
  useEffect(() => {
    const target = targetRef.current;
    if (!target) {
      return;
    }

    const pointerEl = pointerRoot?.current ?? target;
    const reducedQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    const fineQuery = window.matchMedia('(hover: hover) and (pointer: fine)');

    let scrollFrame = 0;
    let pointerFrame = 0;
    let currentX = 0;
    let currentY = 0;
    let goalX = 0;
    let goalY = 0;
    let visible = true;

    const writePointer = (x: number, y: number) => {
      target.style.setProperty('--px', x.toFixed(4));
      target.style.setProperty('--py', y.toFixed(4));
    };

    const measure = () => {
      const width = target.clientWidth;
      if (width > 0) {
        target.style.setProperty('--sw', `${width}px`);
      }

      if (reducedQuery.matches) {
        target.dataset.reduced = 'true';
        target.style.setProperty('--pose', '0');
        writePointer(0, 0);
        return;
      }

      delete target.dataset.reduced;
      const rect = target.getBoundingClientRect();
      const viewport = window.innerHeight || 1;
      const docTop = rect.top + window.scrollY;
      const pose =
        docTop < viewport * 0.62
          ? clamp(window.scrollY / range, 0, 1)
          : clamp((viewport * 0.82 - rect.top) / range, 0, 1);
      target.style.setProperty('--pose', pose.toFixed(4));
    };

    const requestMeasure = () => {
      if (scrollFrame || document.hidden || !visible) {
        return;
      }
      scrollFrame = window.requestAnimationFrame(() => {
        scrollFrame = 0;
        measure();
      });
    };

    const damp = () => {
      pointerFrame = 0;
      if (reducedQuery.matches || !fineQuery.matches) {
        currentX = 0;
        currentY = 0;
        goalX = 0;
        goalY = 0;
        writePointer(0, 0);
        return;
      }

      currentX += (goalX - currentX) * 0.16;
      currentY += (goalY - currentY) * 0.16;
      if (Math.abs(goalX - currentX) < 0.012) {
        currentX = goalX;
      }
      if (Math.abs(goalY - currentY) < 0.012) {
        currentY = goalY;
      }
      writePointer(currentX, currentY);
      if (currentX !== goalX || currentY !== goalY) {
        pointerFrame = window.requestAnimationFrame(damp);
      }
    };

    const onPointerMove = (event: PointerEvent) => {
      if (event.pointerType === 'touch' || reducedQuery.matches || !fineQuery.matches) {
        return;
      }
      const box = pointerEl.getBoundingClientRect();
      if (box.width === 0 || box.height === 0) {
        return;
      }
      goalX = clamp(((event.clientX - box.left) / box.width) * 2 - 1, -1, 1);
      goalY = clamp(((event.clientY - box.top) / box.height) * 2 - 1, -1, 1);
      if (!pointerFrame) {
        pointerFrame = window.requestAnimationFrame(damp);
      }
    };

    const onPointerLeave = () => {
      goalX = 0;
      goalY = 0;
      if (!pointerFrame) {
        pointerFrame = window.requestAnimationFrame(damp);
      }
    };

    const onMotionChange = () => {
      if (reducedQuery.matches) {
        goalX = 0;
        goalY = 0;
        currentX = 0;
        currentY = 0;
      }
      measure();
    };

    const observer = new IntersectionObserver(
      (entries) => {
        visible = entries.some((entry) => entry.isIntersecting);
        if (visible) {
          requestMeasure();
        }
      },
      { rootMargin: '120px' },
    );

    target.dataset.motion = 'ready';
    measure();
    observer.observe(target);
    window.addEventListener('scroll', requestMeasure, { passive: true });
    window.addEventListener('resize', requestMeasure);
    document.addEventListener('visibilitychange', requestMeasure);
    reducedQuery.addEventListener('change', onMotionChange);
    fineQuery.addEventListener('change', onMotionChange);
    pointerEl.addEventListener('pointermove', onPointerMove);
    pointerEl.addEventListener('pointerleave', onPointerLeave);

    return () => {
      observer.disconnect();
      window.removeEventListener('scroll', requestMeasure);
      window.removeEventListener('resize', requestMeasure);
      document.removeEventListener('visibilitychange', requestMeasure);
      reducedQuery.removeEventListener('change', onMotionChange);
      fineQuery.removeEventListener('change', onMotionChange);
      pointerEl.removeEventListener('pointermove', onPointerMove);
      pointerEl.removeEventListener('pointerleave', onPointerLeave);
      if (scrollFrame) {
        window.cancelAnimationFrame(scrollFrame);
      }
      if (pointerFrame) {
        window.cancelAnimationFrame(pointerFrame);
      }
    };
  }, [pointerRoot, range, targetRef]);
};
