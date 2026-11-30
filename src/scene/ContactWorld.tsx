import { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { CONTACT_CENTER } from '../lib/content';
import { Beam } from './Beam';
import { live } from '../lib/store';

const beamFade = () => THREE.MathUtils.smoothstep(live.t, 3.4, 4);

/** Sector 04: almost nothing. One horizon ring, one light, silence. */
export function ContactWorld() {
  const ring = useRef<THREE.Group>(null);
  const pulse = useRef<THREE.Mesh>(null);
  useFrame((state) => {
    const t = live.reduced ? 0 : state.clock.elapsedTime;
    if (ring.current) ring.current.rotation.z = t * 0.03;
    if (pulse.current) {
      const s = 1 + Math.sin(t * 1.4) * 0.25;
      pulse.current.scale.setScalar(s);
    }
  });
  return (
    <group position={CONTACT_CENTER}>
      <group ref={ring} position={[0, -3.4, 0]} rotation={[Math.PI / 2.06, 0, 0]}>
        <mesh>
          <torusGeometry args={[7.5, 0.012, 8, 360]} />
          <meshBasicMaterial color="#5b8cff" toneMapped={false} />
        </mesh>
        <mesh scale={1.18}>
          <torusGeometry args={[7.5, 0.006, 8, 360]} />
          <meshBasicMaterial color="#7b5cff" transparent opacity={0.5} toneMapped={false} />
        </mesh>
      </group>
      <mesh ref={pulse} position={[0, -3.4, 0]}>
        <sphereGeometry args={[0.08, 24, 24]} />
        <meshBasicMaterial color="#e6edff" toneMapped={false} />
      </mesh>
      <Beam position={[0, 14, -2]} length={16} radius={2.6} color="#5b8cff" intensity={0.3} fade={beamFade} />
    </group>
  );
}
