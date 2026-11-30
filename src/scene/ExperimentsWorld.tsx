import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { Html } from '@react-three/drei';
import * as THREE from 'three';
import { PROJECTS, EXPERIMENTS_CENTER, type ProjectData, type ProjectShape } from '../lib/content';
import { holoVertex, holoFragment } from '../shaders/fx';
import { useHover } from './useHover';
import { live, setUI, useUI } from '../lib/store';
import { labelLayer } from '../lib/store';
import { sectorWeight } from './WorldGate';

const HEIGHT = 4.6;

function geometryFor(shape: ProjectShape): THREE.BufferGeometry {
  switch (shape) {
    case 'slab':
      return new THREE.BoxGeometry(1.5, HEIGHT, 0.32);
    case 'prism':
      return new THREE.CylinderGeometry(1, 1, HEIGHT, 3, 1);
    case 'tower':
      return new THREE.CylinderGeometry(0.62, 0.95, HEIGHT, 6, 1);
    case 'gate':
    default:
      return new THREE.TorusGeometry(1.7, 0.16, 12, 6);
  }
}

/** Particles drifting upward inside each structure. */
function Motes({ color }: { color: string }) {
  const { geometry, material } = useMemo(() => {
    const n = live.tier === 'high' ? 140 : 60;
    const p = new Float32Array(n * 3);
    for (let i = 0; i < n; i++) {
      p[i * 3] = (Math.random() - 0.5) * 2.2;
      p[i * 3 + 1] = (Math.random() - 0.5) * HEIGHT;
      p[i * 3 + 2] = (Math.random() - 0.5) * 2.2;
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(p, 3));
    const m = new THREE.PointsMaterial({ color, size: 0.05, transparent: true, opacity: 0.7, depthWrite: false, blending: THREE.AdditiveBlending });
    return { geometry: g, material: m };
  }, [color]);
  useFrame((_, dt) => {
    if (live.reduced) return;
    const a = geometry.attributes.position as THREE.BufferAttribute;
    for (let i = 0; i < a.count; i++) {
      let y = a.getY(i) + dt * 0.35;
      if (y > HEIGHT / 2) y = -HEIGHT / 2;
      a.setY(i, y);
    }
    a.needsUpdate = true;
  });
  return <points geometry={geometry} material={material} />;
}

function Structure({ data, index }: { data: ProjectData; index: number }) {
  const group = useRef<THREE.Group>(null);
  const label = useRef<HTMLDivElement>(null);
  const { hovered, bind } = useHover();
  const focusId = useUI((s) => s.focus?.id);
  const active = hovered || focusId === data.id;
  const geometry = useMemo(() => geometryFor(data.shape), [data.shape]);
  const edges = useMemo(() => new THREE.EdgesGeometry(geometry, 20), [geometry]);
  const material = useMemo(
    () =>
      new THREE.ShaderMaterial({
        vertexShader: holoVertex,
        fragmentShader: holoFragment,
        uniforms: {
          uColor: { value: new THREE.Color('#1a2d6b') },
          uAccent: { value: new THREE.Color(index % 2 ? '#8b6bff' : '#4f8bff') },
          uTime: { value: 0 },
          uHover: { value: 0 },
          uHeight: { value: HEIGHT },
        },
        transparent: true,
        depthWrite: false,
        side: THREE.DoubleSide,
        blending: THREE.AdditiveBlending,
      }),
    [index],
  );
  const edgeMat = useMemo(() => new THREE.LineBasicMaterial({ color: index % 2 ? '#a48bff' : '#7aa5ff', transparent: true, opacity: 0.6 }), [index]);

  useFrame((state, dt) => {
    const t = live.reduced ? 0 : state.clock.elapsedTime;
    material.uniforms.uTime.value = t;
    const h = THREE.MathUtils.damp(material.uniforms.uHover.value, active ? 1 : 0, 6, dt);
    material.uniforms.uHover.value = h;
    edgeMat.opacity = 0.35 + h * 0.65;
    if (label.current) label.current.style.opacity = String(sectorWeight(3, 1.6));
    const g = group.current;
    if (!g) return;
    g.position.y = data.position[1] + h * 0.45 + Math.sin(t * 0.5 + index * 2) * 0.12;
    g.rotation.y = data.rotationY + (data.shape === 'gate' ? t * 0.15 : Math.sin(t * 0.2 + index) * 0.08);
  });

  const isGate = data.shape === 'gate';

  return (
    <group ref={group} position={data.position}>
      <group
        {...bind}
        onClick={(e) => {
          e.stopPropagation();
          setUI({ focus: { kind: 'project', id: data.id, position: data.position, distance: 8.5 } });
        }}
        rotation={isGate ? [0, 0, Math.PI / 6] : [0, 0, 0]}
      >
        <mesh geometry={geometry} material={material} />
        <lineSegments geometry={edges} material={edgeMat} />
        <mesh visible={false}>
          <boxGeometry args={[2.6, HEIGHT + 0.6, 2.6]} />
        </mesh>
      </group>
      <Motes color={index % 2 ? '#b3a0ff' : '#9fbcff'} />
      <Html position={[0, -HEIGHT / 2 - 0.7, 0]} center zIndexRange={[20, 0]} portal={labelLayer} style={{ pointerEvents: 'none' }}>
        <div ref={label} className={`exp-label${active ? ' is-active' : ''}`} style={{ opacity: 0 }}>
          <span>{data.code}</span>
          {data.name}
        </div>
      </Html>
    </group>
  );
}

/** Sector 03: four experiments as holographic structures standing on a reflective floor line. */
export function ExperimentsWorld() {
  const horizon = useMemo(() => {
    const g = new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(-14, 0, 0), new THREE.Vector3(14, 0, 0)]);
    return new THREE.Line(g, new THREE.LineBasicMaterial({ color: '#3d7dff', toneMapped: false }));
  }, []);
  return (
    <group>
      <group position={[EXPERIMENTS_CENTER[0], -HEIGHT / 2 - 0.15, EXPERIMENTS_CENTER[2] + 1]}>
        <gridHelper args={[30, 30, '#22356e', '#111a33']} position={[0, 0, -2]} />
        <primitive object={horizon} />
      </group>
      {PROJECTS.map((p, i) => (
        <Structure key={p.id} data={p} index={i} />
      ))}
    </group>
  );
}
