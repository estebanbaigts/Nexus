import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { planetVertex, planetFragment, atmosphereVertex, atmosphereFragment, ringVertex, ringFragment } from '../shaders/planet';
import { live } from '../lib/store';

export interface PlanetProps {
  radius: number;
  palette: { deep: string; glow: string; band: string };
  seed?: number;
  ring?: boolean;
  lightDir?: [number, number, number];
  /** 0 → 1 dissolve-in. Read every frame. */
  reveal?: () => number;
  /** 0 → 1 hover glow target. */
  hover?: number;
  spin?: number;
  atmosphere?: number;
}

/** Reusable shader planet: surface + additive atmosphere + optional ring. */
export function Planet({
  radius,
  palette,
  seed = 1,
  ring = false,
  lightDir = [-0.6, 0.5, 0.6],
  reveal,
  hover = 0,
  spin = 0.03,
  atmosphere = 1,
}: PlanetProps) {
  const surface = useRef<THREE.Mesh>(null);
  const segments = live.tier === 'high' ? 128 : 64;

  // Materials are built once: palette, seed and light direction are static per planet.
  // Everything that changes over time (time, reveal, hover) goes through uniforms in useFrame.

  const surfaceMat = useMemo(
    () =>
      new THREE.ShaderMaterial({
        vertexShader: planetVertex,
        fragmentShader: planetFragment,
        uniforms: {
          uTime: { value: 0 },
          uReveal: { value: reveal ? 0 : 1 },
          uHover: { value: 0 },
          uSeed: { value: seed },
          uDeep: { value: new THREE.Color(palette.deep) },
          uGlow: { value: new THREE.Color(palette.glow) },
          uBand: { value: new THREE.Color(palette.band) },
          uLightDir: { value: new THREE.Vector3(...lightDir) },
        },
      }),
    [],
  );

  const atmoMat = useMemo(
    () =>
      new THREE.ShaderMaterial({
        vertexShader: atmosphereVertex,
        fragmentShader: atmosphereFragment,
        uniforms: {
          uColor: { value: new THREE.Color(palette.glow) },
          uLightDir: { value: new THREE.Vector3(...lightDir) },
          uStrength: { value: 0 },
        },
        transparent: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
      }),
    [],
  );

  const ringMat = useMemo(
    () =>
      new THREE.ShaderMaterial({
        vertexShader: ringVertex,
        fragmentShader: ringFragment,
        uniforms: {
          uColor: { value: new THREE.Color(palette.glow) },
          uInner: { value: radius * 1.45 },
          uOuter: { value: radius * 2.25 },
          uOpacity: { value: 0 },
        },
        transparent: true,
        depthWrite: false,
        side: THREE.DoubleSide,
        blending: THREE.AdditiveBlending,
      }),
    [],
  );

  useFrame((state, dt) => {
    const r = reveal ? reveal() : 1;
    const u = surfaceMat.uniforms;
    u.uTime.value = state.clock.elapsedTime;
    u.uReveal.value = r;
    u.uHover.value = THREE.MathUtils.damp(u.uHover.value, hover, 6, dt);
    atmoMat.uniforms.uStrength.value = atmosphere * Math.max(0, (r - 0.55) / 0.45) * (1 + u.uHover.value * 0.8);
    ringMat.uniforms.uOpacity.value = 0.55 * Math.max(0, (r - 0.7) / 0.3);
    if (surface.current && !live.reduced) surface.current.rotation.y += dt * spin;
  });

  return (
    <group>
      <mesh ref={surface} material={surfaceMat}>
        <sphereGeometry args={[radius, segments, segments / 2]} />
      </mesh>
      <mesh material={atmoMat} scale={1.16}>
        <sphereGeometry args={[radius, 64, 32]} />
      </mesh>
      {ring && (
        <mesh material={ringMat} rotation={[Math.PI / 2.35, 0.25, 0]}>
          <ringGeometry args={[radius * 1.45, radius * 2.25, 160, 1]} />
        </mesh>
      )}
    </group>
  );
}
