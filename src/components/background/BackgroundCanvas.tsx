import { PerformanceMonitor } from '@react-three/drei';
import { Canvas, useThree } from '@react-three/fiber';
import { useEffect, useState } from 'react';

import { BACKGROUND_PALETTES, CAMERA, DPR_RANGE } from '@/constants/background';
import { useBackgroundConfig } from '@/utils/hooks/useBackgroundConfig';
import { useReducedMotion } from '@/utils/hooks/useReducedMotion';
import { useTheme } from '@/utils/hooks/useTheme';

import Scene from './Scene';

const ResumeStillFrame = ({ paint }: { paint: boolean }) => {
  const invalidate = useThree((state) => state.invalidate);

  useEffect(() => {
    if (paint) {
      invalidate();
    }
  }, [invalidate, paint]);

  return null;
};

const BackgroundCanvas = () => {
  const prefersReducedMotion = useReducedMotion();
  const config = useBackgroundConfig();
  const { theme } = useTheme();
  const [dpr, setDpr] = useState<number>(DPR_RANGE.max);
  const [hidden, setHidden] = useState(
    () => typeof document !== 'undefined' && document.visibilityState === 'hidden',
  );

  useEffect(() => {
    const sync = () => setHidden(document.visibilityState === 'hidden');

    sync();
    document.addEventListener('visibilitychange', sync);

    return () => document.removeEventListener('visibilitychange', sync);
  }, []);

  const frameloop = hidden ? 'never' : prefersReducedMotion ? 'demand' : 'always';

  return (
    <Canvas
      dpr={dpr}
      camera={{
        position: CAMERA.position,
        fov: CAMERA.fov,
        near: CAMERA.near,
        far: CAMERA.far,
      }}
      frameloop={frameloop}
      gl={{ alpha: true, antialias: false, powerPreference: 'high-performance' }}
      flat
    >
      <PerformanceMonitor
        onDecline={() => setDpr(DPR_RANGE.min)}
        onIncline={() => setDpr(DPR_RANGE.max)}
      >
        <Scene
          config={config}
          palette={BACKGROUND_PALETTES[theme]}
          animated={!prefersReducedMotion}
        />
      </PerformanceMonitor>
      <ResumeStillFrame paint={!hidden && prefersReducedMotion} />
    </Canvas>
  );
};

export default BackgroundCanvas;
