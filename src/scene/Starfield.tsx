import { useMemo } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { starsVertex, starsFragment } from '../shaders/fx';
import { live } from '../lib/store';

// Mostly white stars, a minority tinted with the brand blues and violet.
const PALETTE: Array<[string, number]> = [
  ['#ffffff', 0.38],
  ['#cfdcff', 0.32],
  ['#9fb8ff', 0.12],
  ['#3d7dff', 0.1],
  ['#7b5cff', 0.08],
];

function pickColor(): string {
  let r = Math.random();
  for (const [hex, w] of PALETTE) {
    if ((r -= w) <= 0) return hex;
  }
  return PALETTE[0][0];
}

/** One long corridor of stars spanning every world, so travel between sections reads as real depth. */
export function Starfield({ count }: { count: number }) {
  const { gl } = useThree();

  const { geometry, material } = useMemo(() => {
    const pos = new Float32Array(count * 3);
    const scale = new Float32Array(count);
    const phase = new Float32Array(count);
    const color = new Float32Array(count * 3);
    const c = new THREE.Color();
    for (let i = 0; i < count; i++) {
      // keep a clear tube around the camera path so stars never pop through the lens
      const ang = Math.random() * Math.PI * 2;
      const rad = 7 + Math.pow(Math.random(), 0.7) * 70;
      pos[i * 3] = Math.cos(ang) * rad;
      pos[i * 3 + 1] = Math.sin(ang) * rad * 0.7;
      pos[i * 3 + 2] = 30 - Math.random() * 250;
      // 4 % of stars are large and bright, the rest is fine dust
      scale[i] = Math.random() < 0.04 ? 2.2 + Math.random() * 2 : 0.4 + Math.random() * 1.1;
      phase[i] = Math.random();
      c.set(pickColor());
      color.set([c.r, c.g, c.b], i * 3);
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    g.setAttribute('aScale', new THREE.BufferAttribute(scale, 1));
    g.setAttribute('aPhase', new THREE.BufferAttribute(phase, 1));
    g.setAttribute('aColor', new THREE.BufferAttribute(color, 3));
    const m = new THREE.ShaderMaterial({
      vertexShader: starsVertex,
      fragmentShader: starsFragment,
      uniforms: {
        uTime: { value: 0 },
        uSize: { value: 2.4 },
        uPixelRatio: { value: Math.min(gl.getPixelRatio(), 2) },
        uFade: { value: 0 },
      },
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });
    return { geometry: g, material: m };
  }, [count, gl]);

  useFrame((state) => {
    const u = material.uniforms;
    u.uTime.value = live.reduced ? 0 : state.clock.elapsedTime;
    const contactDim = THREE.MathUtils.smoothstep(live.t, 3.3, 4);
    u.uFade.value = live.introT * (1 - 0.72 * contactDim);
  });

  return <points geometry={geometry} material={material} frustumCulled={false} />;
}
