import { Planet } from './Planet';
import { Beam } from './Beam';
import { live } from '../lib/store';

const revealPlanet = () => Math.min(1, Math.max(0, (live.introT - 0.08) / 0.8));
const beamFade = () => live.introT * (1 - Math.min(1, live.t * 1.4));

/** Sector 00: a planet rising under the title, lit from behind like a sunrise seen from orbit. */
export function IntroWorld() {
  return (
    <group>
      <group position={[0, -3.35, -1]}>
        <Planet
          radius={3.4}
          palette={{ deep: '#020613', glow: '#3d7dff', band: '#16306e' }}
          seed={3.3}
          lightDir={[0.15, 1, -0.55]}
          reveal={revealPlanet}
          spin={0.02}
          atmosphere={1.4}
        />
      </group>
      <Beam position={[-1.5, 14, -7]} rotation={[0.25, 0, 0.12]} length={22} radius={5.5} color="#3d7dff" intensity={0.28} fade={beamFade} />
      <Beam position={[3, 15, -9]} rotation={[0.2, 0, -0.18]} length={24} radius={4} color="#7b5cff" intensity={0.16} fade={beamFade} />
    </group>
  );
}
