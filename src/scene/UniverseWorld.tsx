import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { Html } from '@react-three/drei';
import * as THREE from 'three';
import { Planet } from './Planet';
import { Beam } from './Beam';
import { useHover } from './useHover';
import { PLANETS, UNIVERSE_CENTER, type PlanetData } from '../lib/content';
import { live, setUI, useUI } from '../lib/store';
import { labelLayer } from '../lib/store';
import { sectorWeight } from './WorldGate';

function OrbitLine({ radius, tilt, opacity }: { radius: number; tilt: [number, number, number]; opacity: number }) {
  // Built as a THREE.Line object: the JSX <line> tag would clash with SVG's <line>.
  const line = useMemo(() => {
    const pts: THREE.Vector3[] = [];
    for (let i = 0; i <= 256; i++) {
      const a = (i / 256) * Math.PI * 2;
      pts.push(new THREE.Vector3(Math.cos(a) * radius, 0, Math.sin(a) * radius));
    }
    const geometry = new THREE.BufferGeometry().setFromPoints(pts);
    const material = new THREE.LineBasicMaterial({ color: '#6f8fd8', transparent: true, opacity, depthWrite: false });
    return new THREE.Line(geometry, material);
  }, [radius, opacity]);
  return <primitive object={line} rotation={tilt} />;
}

function CategoryPlanet({ data, index }: { data: PlanetData; index: number }) {
  const group = useRef<THREE.Group>(null);
  const label = useRef<HTMLDivElement>(null);
  const { hovered, bind } = useHover();
  const focusId = useUI((s) => s.focus?.id);
  const active = hovered || focusId === data.id;

  useFrame((state) => {
    if (!group.current) return;
    const t = live.reduced ? 0 : state.clock.elapsedTime;
    group.current.position.y = data.position[1] + Math.sin(t * 0.4 + index * 1.7) * 0.25;
    if (label.current) label.current.style.opacity = String(sectorWeight(1, 1.6));
  });

  return (
    <group ref={group} position={data.position}>
      <group
        {...bind}
        onClick={(e) => {
          e.stopPropagation();
          setUI({ focus: { kind: 'planet', id: data.id, position: data.position, distance: data.radius * 4.2 } });
        }}
      >
        <Planet radius={data.radius} palette={data.palette} seed={data.seed} ring={data.ring} hover={active ? 1 : 0} spin={0.05 + index * 0.01} />
        {/* larger invisible hit area for small planets */}
        <mesh visible={false}>
          <sphereGeometry args={[data.radius * 1.35, 16, 16]} />
        </mesh>
      </group>
      <Html position={[data.radius * 1.15, data.radius * 1.05, 0]} center={false} zIndexRange={[20, 0]} portal={labelLayer} style={{ pointerEvents: 'none' }}>
        <div ref={label} className={`planet-label${active ? ' is-active' : ''}`} style={{ opacity: 0 }}>
          <span className="planet-label__code">{data.code}</span>
          <span className="planet-label__name">{data.name}</span>
        </div>
      </Html>
    </group>
  );
}

const beamFade = () => Math.max(0, 1 - Math.abs(live.t - 1) * 1.2);

/** Sector 01: five category planets around a shared barycentre. */
export function UniverseWorld() {
  return (
    <group>
      <group position={UNIVERSE_CENTER}>
        <OrbitLine radius={6.2} tilt={[0.18, 0, 0.06]} opacity={0.16} />
        <OrbitLine radius={9.4} tilt={[0.22, 0.3, -0.05]} opacity={0.1} />
        <OrbitLine radius={13} tilt={[0.12, -0.2, 0.08]} opacity={0.07} />
        <mesh>
          <sphereGeometry args={[0.12, 16, 16]} />
          <meshBasicMaterial color="#cfdcff" />
        </mesh>
      </group>
      {PLANETS.map((p, i) => (
        <CategoryPlanet key={p.id} data={p} index={i} />
      ))}
      <Beam position={[-10, 16, -46]} rotation={[0.1, 0, 0.45]} length={30} radius={6} color="#3d7dff" intensity={0.2} fade={beamFade} />
    </group>
  );
}
