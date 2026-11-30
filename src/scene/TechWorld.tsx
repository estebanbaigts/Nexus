import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { Html } from '@react-three/drei';
import * as THREE from 'three';
import { TECHS, TECH_CENTER, type TechData, type TechShape } from '../lib/content';
import { blobVertex, blobFragment } from '../shaders/fx';
import { live } from '../lib/store';
import { labelLayer } from '../lib/store';
import { sectorWeight } from './WorldGate';

/** Scroll position inside the technologies sector, 0 → 1, including the arrival. */
export function techProgress() {
  return Math.min(1, live.travel[2] * 0.12 + live.inner[2] * 0.95);
}

/** 0 → 1 materialisation of tech object i. Objects appear one after another over the scroll. */
function appearFor(i: number) {
  const start = (i / TECHS.length) * 0.82;
  return THREE.MathUtils.smoothstep(techProgress(), start, start + 0.12);
}

/** Index of the last object that has (mostly) appeared, or −1 before the first one. */
export function activeTechIndex() {
  let active = -1;
  for (let i = 0; i < TECHS.length; i++) if (appearFor(i) > 0.5) active = i;
  return active;
}

const metal = () =>
  new THREE.MeshStandardMaterial({ color: '#0b0f1c', metalness: 0.92, roughness: 0.22, envMapIntensity: 1.4 });
const wire = (color: string, opacity = 0.55) =>
  new THREE.MeshBasicMaterial({ color, wireframe: true, transparent: true, opacity, depthWrite: false, blending: THREE.AdditiveBlending });

function Shape({ shape }: { shape: TechShape }) {
  const blob = useMemo(
    () =>
      new THREE.ShaderMaterial({
        vertexShader: blobVertex,
        fragmentShader: blobFragment,
        uniforms: { uTime: { value: 0 }, uA: { value: new THREE.Color('#0a1a5c') }, uB: { value: new THREE.Color('#5b8cff') }, uAppear: { value: 1 } },
      }),
    [],
  );
  const mats = useMemo(() => ({ metal: metal(), blue: wire('#3d7dff'), violet: wire('#7b5cff', 0.45) }), []);
  useFrame((s) => {
    blob.uniforms.uTime.value = live.reduced ? 0 : s.clock.elapsedTime;
  });

  switch (shape) {
    case 'icosa':
      return (
        <group>
          <mesh material={mats.metal}><icosahedronGeometry args={[1.05, 0]} /></mesh>
          <mesh material={mats.blue} scale={1.35}><icosahedronGeometry args={[1.05, 1]} /></mesh>
        </group>
      );
    case 'blob':
      return <mesh material={blob}><icosahedronGeometry args={[1.1, 64]} /></mesh>;
    case 'atom':
      return (
        <group>
          {[0, Math.PI / 3, (2 * Math.PI) / 3].map((r) => (
            <mesh key={r} rotation={[Math.PI / 2, r, 0.35]}>
              <torusGeometry args={[1.35, 0.025, 12, 128]} />
              <meshBasicMaterial color="#8fb0ff" toneMapped={false} />
            </mesh>
          ))}
          <mesh><sphereGeometry args={[0.28, 32, 32]} /><meshBasicMaterial color="#cfdcff" toneMapped={false} /></mesh>
        </group>
      );
    case 'cube':
      return (
        <group>
          <mesh material={mats.metal}><boxGeometry args={[1.4, 1.4, 1.4]} /></mesh>
          <lineSegments>
            <edgesGeometry args={[new THREE.BoxGeometry(1.42, 1.42, 1.42)]} />
            <lineBasicMaterial color="#3d7dff" toneMapped={false} />
          </lineSegments>
        </group>
      );
    case 'knot':
      return (
        <group>
          <mesh material={mats.metal}><torusKnotGeometry args={[0.8, 0.22, 200, 24, 2, 3]} /></mesh>
          <mesh material={mats.violet} scale={1.02}><torusKnotGeometry args={[0.8, 0.22, 80, 8, 2, 3]} /></mesh>
        </group>
      );
    case 'octa':
    default:
      return (
        <group>
          <mesh material={mats.metal}><octahedronGeometry args={[1.15, 0]} /></mesh>
          <mesh material={mats.blue} scale={1.45} rotation={[0, Math.PI / 4, 0]}><octahedronGeometry args={[1.15, 0]} /></mesh>
        </group>
      );
  }
}

function TechObject({ data, index }: { data: TechData; index: number }) {
  const ref = useRef<THREE.Group>(null);
  const label = useRef<HTMLDivElement>(null);
  const angle = index * 1.05 - 1.2;
  const base: [number, number, number] = [
    TECH_CENTER[0] + Math.cos(angle) * 4.6,
    TECH_CENTER[1] + (index - 2.5) * 1.25,
    TECH_CENTER[2] + Math.sin(angle) * 4.6,
  ];

  useFrame((state, dt) => {
    const g = ref.current;
    if (!g) return;
    const a = appearFor(index);
    const s = THREE.MathUtils.damp(g.scale.x, Math.max(0.0001, a), 5, dt);
    g.scale.setScalar(s);
    const t = live.reduced ? 0 : state.clock.elapsedTime;
    g.rotation.y += live.reduced ? 0 : dt * (0.25 + index * 0.04);
    g.rotation.x = Math.sin(t * 0.3 + index) * 0.25;
    g.position.y = base[1] + Math.sin(t * 0.6 + index) * 0.15 + (1 - a) * -1.5;
    if (label.current) label.current.style.opacity = String(a * sectorWeight(2, 1.6));
  });

  return (
    <group ref={ref} position={base} scale={0.0001}>
      <Shape shape={data.shape} />
      <Html position={[0, -1.9, 0]} center zIndexRange={[20, 0]} portal={labelLayer} style={{ pointerEvents: 'none' }}>
        <div ref={label} className="tech-label" style={{ opacity: 0 }}>
          <span>{data.code}</span> {data.name}
        </div>
      </Html>
    </group>
  );
}

/** Sector 02: the stack as a helix of objects that materialise with the scroll. */
export function TechWorld() {
  const core = useRef<THREE.Mesh>(null);
  useFrame((_, dt) => {
    if (core.current && !live.reduced) core.current.rotation.y += dt * 0.1;
  });
  return (
    <group>
      <pointLight position={[TECH_CENTER[0] + 6, 4, TECH_CENTER[2] + 4]} color="#3d7dff" intensity={60} distance={30} />
      <pointLight position={[TECH_CENTER[0] - 6, -3, TECH_CENTER[2] - 2]} color="#7b5cff" intensity={45} distance={30} />
      <mesh ref={core} position={TECH_CENTER}>
        <cylinderGeometry args={[0.015, 0.015, 9, 8]} />
        <meshBasicMaterial color="#3d7dff" toneMapped={false} />
      </mesh>
      {TECHS.map((t, i) => (
        <TechObject key={t.id} data={t} index={i} />
      ))}
    </group>
  );
}
