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

/** Read unitless studio tokens (px magnitudes stored without units). */
const readTokenPx = (name: string, fallback: number) => {
  if (typeof window === 'undefined') {
    return fallback;
  }
  const raw = getComputedStyle(document.documentElement).getPropertyValue(name).trim();
  const value = Number.parseFloat(raw);
  return Number.isFinite(value) ? value : fallback;
};

const LERP = 0.18;
const REST_EPSILON = 0.02;
const OFFSCREEN_PAD = 48;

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

const isOnscreen = (rect: DOMRect) =>
  rect.bottom > -OFFSCREEN_PAD &&
  rect.top < window.innerHeight + OFFSCREEN_PAD &&
  rect.right > -OFFSCREEN_PAD &&
  rect.left < window.innerWidth + OFFSCREEN_PAD;

/**
 * Map pointer distance to pull strength across the full viewport.
 * Far corners still lean ~far px; over the control it reaches ~near px.
 * Uses a soft ease so gutters feel present without snapping.
 */
const aimTarget = (target: MagneticState) => {
  if (!pointerActive || !canTrack()) {
    target.goalX = 0;
    target.goalY = 0;
    return;
  }

  const rect = target.element.getBoundingClientRect();
  if (rect.width < 1 || rect.height < 1 || !isOnscreen(rect)) {
    target.goalX = 0;
    target.goalY = 0;
    return;
  }

  const farPull = readTokenPx('--studio-magnetic-pull-far', 1.5);
  const maxPullX = readTokenPx('--studio-magnetic-pull-x', 5.5);
  const maxPullY = readTokenPx('--studio-magnetic-pull-y', 5);
  const centerX = rect.left + rect.width / 2;
  const centerY = rect.top + rect.height / 2;
  const offsetX = pointerX - centerX;
  const offsetY = pointerY - centerY;
  const distance = Math.hypot(offsetX, offsetY);
  // Diagonal of the viewport is the farthest meaningful pointer distance.
  const reach = Math.hypot(window.innerWidth, window.innerHeight) || 1;
  const proximity = 1 - Math.min(1, distance / reach);
  // Cubic falloff: gutters stay near the far pull (~1–2px); over the control reaches near.
  const curve = proximity * proximity * proximity;
  const pullX = farPull + (maxPullX - farPull) * curve;
  const pullY = farPull + (maxPullY - farPull) * curve;

  if (distance < 0.5) {
    target.goalX = 0;
    target.goalY = 0;
    return;
  }

  const dirX = offsetX / distance;
  const dirY = offsetY / distance;
  target.goalX = dirX * pullX;
  target.goalY = dirY * pullY;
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
  pointerX = event.clientX;
  pointerY = event.clientY;
  schedule();
};

const onPointerLeaveWindow = (event: PointerEvent) => {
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
 * Viewport-wide magnetic lean for primary CTAs.
 * Far gutters still produce a calm 1–2px lean; near the control it reaches ~5–6px.
 * Utility and secondary controls must not call this hook.
 */
export const useMagneticField = (element: HTMLElement | null, enabled: boolean) => {
  useEffect(() => {
    if (!enabled || !element) {
      return;
    }
    return registerMagneticElement(element);
  }, [enabled, element]);
};
