import { useFrame } from '@react-three/fiber';
import { useMemo, useRef } from 'react';
import * as THREE from 'three';

import {
  AMBIENT_SWAY,
  LAYER_PARALLAX,
  PARALLAX,
  POINTER_SHIFT,
  SCROLL_VELOCITY_DAMPING,
} from '@/constants/background';
import type { BackgroundPalette, BackgroundTierConfig } from '@/types/background';
import { useScrollParallax } from '@/utils/hooks/useScrollParallax';

import DataFlowLayer from './DataFlowLayer';
import HudLayer from './HudLayer';
import MicroDetailLayer from './MicroDetailLayer';
import NetworkLines from './NetworkLines';
import ParticleField from './ParticleField';
import { createParticleSimulation, stepParticleSimulation } from './particleSimulation';
import { usePointerShift } from './usePointerShift';

interface SceneProps {
  config: BackgroundTierConfig;
  palette: BackgroundPalette;
  animated: boolean;
}

const Scene = ({ config, palette, animated }: SceneProps) => {
  const groupRef = useRef<THREE.Group>(null);
  const hudGroupRef = useRef<THREE.Group>(null);
  const microGroupRef = useRef<THREE.Group>(null);
  const scrollRef = useScrollParallax(animated);
  const pointerRef = usePointerShift(animated);
  const previousScrollRef = useRef(0);
  const scrollVelocityRef = useRef(0);
  const settledRef = useRef(false);

  const simulation = useMemo(
    () => createParticleSimulation(config.particleCount),
    [config.particleCount],
  );

  useFrame((state, delta) => {
    const group = groupRef.current;

    if (!animated) {
      if (group && !settledRef.current) {
        group.position.set(0, 0, 0);
        group.rotation.y = 0;
        group.rotation.z = 0;

        if (hudGroupRef.current) {
          hudGroupRef.current.position.y = 0;
        }

        if (microGroupRef.current) {
          microGroupRef.current.position.y = 0;
        }

        settledRef.current = true;
      }

      return;
    }

    settledRef.current = false;
    stepParticleSimulation(simulation, delta);

    const scroll = scrollRef.current;
    const pointer = pointerRef.current;

    // Smoothed scroll velocity (viewport-heights/s) feeds the pulse speed boost.
    const rawVelocity = delta > 0 ? (scroll - previousScrollRef.current) / delta : 0;

    previousScrollRef.current = scroll;
    scrollVelocityRef.current = THREE.MathUtils.damp(
      scrollVelocityRef.current,
      rawVelocity,
      SCROLL_VELOCITY_DAMPING,
      delta,
    );

    if (!group) {
      return;
    }

    const baseOffset = -scroll * PARALLAX.yStrength - pointer.y * POINTER_SHIFT.yStrength;

    group.rotation.z =
      Math.sin(state.clock.elapsedTime * AMBIENT_SWAY.frequency) * AMBIENT_SWAY.amplitude;
    group.position.x = THREE.MathUtils.damp(
      group.position.x,
      -pointer.x * POINTER_SHIFT.xStrength,
      PARALLAX.damping,
      delta,
    );
    group.position.y = THREE.MathUtils.damp(group.position.y, baseOffset, PARALLAX.damping, delta);
    group.rotation.y = THREE.MathUtils.damp(
      group.rotation.y,
      scroll * PARALLAX.rotationStrength - pointer.x * POINTER_SHIFT.rotationStrength,
      PARALLAX.damping,
      delta,
    );

    // Child layers only carry the *difference* from the base parallax — the
    // parent group already moves everything at 1×.
    if (hudGroupRef.current) {
      hudGroupRef.current.position.y = THREE.MathUtils.damp(
        hudGroupRef.current.position.y,
        baseOffset * (LAYER_PARALLAX.hud - 1),
        PARALLAX.damping,
        delta,
      );
    }

    if (microGroupRef.current) {
      microGroupRef.current.position.y = THREE.MathUtils.damp(
        microGroupRef.current.position.y,
        baseOffset * (LAYER_PARALLAX.micro - 1),
        PARALLAX.damping,
        delta,
      );
    }
  });

  return (
    <group ref={groupRef}>
      <ParticleField simulation={simulation} palette={palette} animated={animated} />
      <NetworkLines simulation={simulation} config={config} palette={palette} animated={animated} />
      <DataFlowLayer
        simulation={simulation}
        config={config}
        palette={palette}
        animated={animated}
        scrollVelocityRef={scrollVelocityRef}
      />
      {config.showHud && (
        <group ref={hudGroupRef}>
          <HudLayer palette={palette} animated={animated} scrollRef={scrollRef} />
        </group>
      )}
      {config.showMicroDetails && (
        <group ref={microGroupRef}>
          <MicroDetailLayer palette={palette} />
        </group>
      )}
    </group>
  );
};

export default Scene;
