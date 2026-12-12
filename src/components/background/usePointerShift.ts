import { RefObject, useEffect, useRef } from 'react';

export interface PointerShift {
  x: number;
  y: number;
}

const REST: PointerShift = { x: 0, y: 0 };

const readPointer = (event: PointerEvent): PointerShift => {
  const width = window.innerWidth || 1;
  const height = window.innerHeight || 1;
  const x = Math.min(1, Math.max(-1, (event.clientX / width) * 2 - 1));
  const y = Math.min(1, Math.max(-1, -((event.clientY / height) * 2 - 1)));

  return { x, y };
};

/**
 * Latest pointer, including touch, in normalized device coordinates.
 * Events update a ref. The canvas frame consumes it. The layer itself
 * stays pointer-events: none so the page still receives clicks.
 */
export const usePointerShift = (enabled: boolean): RefObject<PointerShift> => {
  const pointerRef = useRef<PointerShift>({ ...REST });

  useEffect(() => {
    if (!enabled) {
      pointerRef.current = { ...REST };
      return;
    }

    const onMove = (event: PointerEvent) => {
      pointerRef.current = readPointer(event);
    };

    const onRelease = (event: PointerEvent) => {
      if (event.pointerType === 'mouse') {
        return;
      }

      pointerRef.current = { ...REST };
    };

    const onLeaveWindow = (event: PointerEvent) => {
      if (event.relatedTarget !== null) {
        return;
      }

      pointerRef.current = { ...REST };
    };

    window.addEventListener('pointermove', onMove, { passive: true });
    window.addEventListener('pointerup', onRelease, { passive: true });
    window.addEventListener('pointercancel', onRelease, { passive: true });
    window.addEventListener('pointerout', onLeaveWindow);

    return () => {
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', onRelease);
      window.removeEventListener('pointercancel', onRelease);
      window.removeEventListener('pointerout', onLeaveWindow);
    };
  }, [enabled]);

  return pointerRef;
};
