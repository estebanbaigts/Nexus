import { useMemo } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { beamVertex, beamFragment } from '../shaders/fx';
import { live } from '../lib/store';
import type { Vec3 } from '../lib/content';

interface BeamProps {
  position: Vec3;
  rotation?: Vec3;
  length?: number;
  radius?: number;
  color?: string;
  intensity?: number;
  /** multiplier read each frame */
  fade?: () => number;
}

/** Fake volumetric light shaft. The cone's apex is the light source. */
export function Beam({ position, rotation = [0, 0, 0], length = 30, radius = 5, color = '#3d7dff', intensity = 0.5, fade }: BeamProps) {
  const material = useMemo(
    () =>
      new THREE.ShaderMaterial({
        vertexShader: beamVertex,
        fragmentShader: beamFragment,
        uniforms: {
          uColor: { value: new THREE.Color(color) },
          uIntensity: { value: 0 },
          uTime: { value: 0 },
        },
        transparent: true,
        depthWrite: false,
        side: THREE.DoubleSide,
        blending: THREE.AdditiveBlending,
      }),
    [color],
  );

  useFrame((state) => {
    material.uniforms.uTime.value = live.reduced ? 0 : state.clock.elapsedTime;
    material.uniforms.uIntensity.value = intensity * (fade ? fade() : 1);
  });

  return (
    <group position={position} rotation={rotation}>
      {/* translate so the apex (top, uv.y = 1) sits at the group origin */}
      <mesh material={material} position={[0, -length / 2, 0]}>
        <cylinderGeometry args={[0.05, radius, length, 48, 1, true]} />
      </mesh>
    </group>
  );
}
