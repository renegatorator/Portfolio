import { useEffect } from 'react';

type MagneticState = {
  element: HTMLElement;
  x: number;
  y: number;
  goalX: number;
  goalY: number;
};

const FINE_POINTER_QUERY = '(hover: hover) and (pointer: fine)';
const REDUCED_MOTION_QUERY = '(prefers-reduced-motion: reduce)';
const MAX_PULL_X = 8;
const MAX_PULL_Y = 6;
const LERP = 0.18;
const REST_EPSILON = 0.02;

const targets = new Set<MagneticState>();
let frame = 0;
let pointerX = 0;
let pointerY = 0;
let pointerActive = false;
let listenersAttached = false;
let fineQuery: MediaQueryList | undefined;
let reducedQuery: MediaQueryList | undefined;

const canTrack = () =>
  Boolean(fineQuery?.matches) && !Boolean(reducedQuery?.matches) && !document.hidden;

/** Cover the full viewport so side gutters still lean buttons in the content column. */
const influenceRadius = () => {
  if (typeof window === 'undefined') {
    return 1600;
  }
  return Math.hypot(window.innerWidth, window.innerHeight) * 0.72;
};

const writePull = (target: MagneticState) => {
  target.element.style.setProperty('--pull-x', `${target.x.toFixed(2)}px`);
  target.element.style.setProperty('--pull-y', `${target.y.toFixed(2)}px`);
};

const resetTarget = (target: MagneticState) => {
  target.goalX = 0;
  target.goalY = 0;
  target.x = 0;
  target.y = 0;
  writePull(target);
};

const aimTarget = (target: MagneticState) => {
  if (!pointerActive || !canTrack()) {
    target.goalX = 0;
    target.goalY = 0;
    return;
  }

  const rect = target.element.getBoundingClientRect();
  if (rect.width < 1 || rect.height < 1) {
    target.goalX = 0;
    target.goalY = 0;
    return;
  }

  const centerX = rect.left + rect.width / 2;
  const centerY = rect.top + rect.height / 2;
  const offsetX = pointerX - centerX;
  const offsetY = pointerY - centerY;
  const distance = Math.hypot(offsetX, offsetY);
  const radius = influenceRadius();
  const falloff = Math.max(0, 1 - distance / radius);
  // Gentler than squared so distant gutters still produce a readable lean.
  const strength = falloff * Math.sqrt(falloff);
  const ratioX = Math.max(-1, Math.min(1, offsetX / Math.max(rect.width * 0.5, 1)));
  const ratioY = Math.max(-1, Math.min(1, offsetY / Math.max(rect.height * 0.5, 1)));

  target.goalX = ratioX * MAX_PULL_X * strength;
  target.goalY = ratioY * MAX_PULL_Y * strength;
};

const tick = () => {
  frame = 0;
  let needsAnotherFrame = false;

  targets.forEach((target) => {
    aimTarget(target);
    const nextX =
      Math.abs(target.goalX - target.x) < REST_EPSILON
        ? target.goalX
        : target.x + (target.goalX - target.x) * LERP;
    const nextY =
      Math.abs(target.goalY - target.y) < REST_EPSILON
        ? target.goalY
        : target.y + (target.goalY - target.y) * LERP;

    if (nextX !== target.x || nextY !== target.y) {
      target.x = nextX;
      target.y = nextY;
      writePull(target);
    }

    if (target.x !== target.goalX || target.y !== target.goalY) {
      needsAnotherFrame = true;
    }
  });

  if (needsAnotherFrame && targets.size > 0) {
    frame = requestAnimationFrame(tick);
  }
};

const schedule = () => {
  if (!frame && targets.size > 0) {
    frame = requestAnimationFrame(tick);
  }
};

const onPointerMove = (event: PointerEvent) => {
  if (event.pointerType !== 'mouse' || !canTrack()) {
    return;
  }
  pointerActive = true;
  // Viewport coordinates — independent of any content-column wrapper.
  pointerX = event.clientX;
  pointerY = event.clientY;
  schedule();
};

const onPointerLeaveWindow = (event: PointerEvent) => {
  // Only clear when the pointer truly leaves the window, not a child subtree.
  if (event.relatedTarget === null) {
    pointerActive = false;
    schedule();
  }
};

const onBlur = () => {
  pointerActive = false;
  schedule();
};

const onVisibility = () => {
  if (!canTrack()) {
    pointerActive = false;
    targets.forEach(resetTarget);
  }
  schedule();
};

const ensureListeners = () => {
  if (listenersAttached || typeof window === 'undefined') {
    return;
  }

  fineQuery ??= window.matchMedia(FINE_POINTER_QUERY);
  reducedQuery ??= window.matchMedia(REDUCED_MOTION_QUERY);
  // Capture on window so gutters, header, and footer always update aim.
  window.addEventListener('pointermove', onPointerMove, { passive: true, capture: true });
  window.addEventListener('pointerout', onPointerLeaveWindow, { capture: true });
  window.addEventListener('blur', onBlur);
  document.addEventListener('visibilitychange', onVisibility);
  fineQuery.addEventListener('change', onVisibility);
  reducedQuery.addEventListener('change', onVisibility);
  listenersAttached = true;
};

const releaseListeners = () => {
  if (!listenersAttached || targets.size > 0 || typeof window === 'undefined') {
    return;
  }

  window.removeEventListener('pointermove', onPointerMove, { capture: true });
  window.removeEventListener('pointerout', onPointerLeaveWindow, { capture: true });
  window.removeEventListener('blur', onBlur);
  document.removeEventListener('visibilitychange', onVisibility);
  fineQuery?.removeEventListener('change', onVisibility);
  reducedQuery?.removeEventListener('change', onVisibility);
  cancelAnimationFrame(frame);
  frame = 0;
  listenersAttached = false;
};

const registerMagneticElement = (element: HTMLElement) => {
  ensureListeners();
  const state: MagneticState = { element, x: 0, y: 0, goalX: 0, goalY: 0 };
  writePull(state);
  targets.add(state);
  schedule();

  return () => {
    targets.delete(state);
    element.style.removeProperty('--pull-x');
    element.style.removeProperty('--pull-y');
    releaseListeners();
  };
};

/**
 * Soft magnetic lean toward the page cursor for fine pointers.
 * Aim uses viewport coordinates from a window-level listener so side gutters count.
 */
export const useMagneticField = (element: HTMLElement | null, enabled: boolean) => {
  useEffect(() => {
    if (!enabled || !element) {
      return;
    }
    return registerMagneticElement(element);
  }, [enabled, element]);
};
