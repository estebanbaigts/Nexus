import { useMemo, useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { live, getUI } from '../lib/store';

const V = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);

// Camera stations, one per sector. The curve between them is the flight path.
const STATIONS = [V(0, 0.4, 9.5), V(-1.5, 3, -25), V(6.5, 0.8, -73), V(0, 1.6, -116.5), V(0, 0.6, -163)];
const TARGETS = [V(0, 0.4, 0), V(0, 0, -43), V(0, 0, -85), V(0, 0.4, -130), V(0, 0.2, -176)];
const Y_AXIS = V(0, 1, 0);

const smooth = (f: number) => f * f * (3 - 2 * f);
const weight = (t: number, k: number) => Math.max(0, 1 - Math.abs(t - k));

/**
 * Flies the camera. Every frame it combines, in this order:
 * 1. the flight path between sector stations (scroll travel),
 * 2. the exploration move inside the current sector (scroll inner),
 * 3. the intro glide, 4. cursor parallax, 5. focus on a clicked object,
 * then eases the real camera toward that target.
 */
export function CameraRig() {
  const { camera } = useThree();
  const curve = useMemo(() => new THREE.CatmullRomCurve3(STATIONS, false, 'centripetal', 0.5), []);
  const pos = useMemo(() => new THREE.Vector3(), []);
  const look = useMemo(() => new THREE.Vector3(), []);
  const off = useMemo(() => new THREE.Vector3(), []);
  const dir = useMemo(() => new THREE.Vector3(), []);
  const right = useMemo(() => new THREE.Vector3(), []);
  const lookNow = useRef(new THREE.Vector3(0, 0, 0));
  const mouse = useRef({ x: 0, y: 0 });
  const hudTick = useRef(0);
  const hudEl = useRef<HTMLElement | null>(null);

  useFrame((_, rawDt) => {
    const dt = Math.min(rawDt, 0.05);
    const reduced = live.reduced;
    let t = THREE.MathUtils.clamp(live.t, 0, 4);
    if (reduced) t = Math.round(t);

    curve.getPoint(t / 4, pos);
    const i = Math.min(3, Math.floor(t));
    look.lerpVectors(TARGETS[i], TARGETS[i + 1], t >= 4 ? 1 : smooth(t - i));

    // Exploration inside each sector, driven by its pinned scroll
    const w1 = weight(t, 1);
    off.copy(pos).sub(TARGETS[1]).applyAxisAngle(Y_AXIS, (live.inner[1] - 0.5) * 0.9 * w1);
    pos.lerp(off.add(TARGETS[1]), w1);

    const w2 = weight(t, 2);
    off.copy(pos).sub(TARGETS[2]).applyAxisAngle(Y_AXIS, live.inner[2] * 1.4 * w2);
    pos.lerp(off.add(TARGETS[2]), w2);
    pos.y += (live.inner[2] - 0.35) * 3.4 * w2;
    look.y += (live.inner[2] - 0.35) * 3.4 * w2;

    const w3 = weight(t, 3);
    pos.x += (live.inner[3] - 0.5) * 7 * w3;
    look.x += (live.inner[3] - 0.5) * 6 * w3;

    // Cinematic intro: start far and high, glide in
    const k = 1 - live.introT;
    pos.z += k * k * 20;
    pos.y += k * 3;

    // Cursor parallax (smoothed separately so it feels weighty)
    const ml = reduced ? 1 : 1 - Math.exp(-dt * 2.5);
    mouse.current.x += (live.mouse.x - mouse.current.x) * ml;
    mouse.current.y += (live.mouse.y - mouse.current.y) * ml;
    const par = reduced ? 0 : 1;
    pos.x += mouse.current.x * 0.9 * par;
    pos.y += mouse.current.y * 0.55 * par;

    // Focus on a planet or an experiment
    const focus = getUI().focus;
    if (focus) {
      const target = off.set(...focus.position);
      dir.copy(pos).sub(target).normalize();
      pos.copy(target).addScaledVector(dir, focus.distance);
      pos.x += mouse.current.x * 0.3 * par;
      look.copy(target);
      // keep the subject left of centre so the detail panel can sit on the right
      right.crossVectors(dir, Y_AXIS).normalize();
      look.addScaledVector(right, focus.distance * 0.16);
    }

    const lambda = reduced ? 30 : focus ? 2.6 : 3.6;
    const a = 1 - Math.exp(-lambda * dt);
    camera.position.lerp(pos, a);
    lookNow.current.lerp(look, a);
    camera.lookAt(lookNow.current);

    // HUD readout, a few times per second is enough
    if (++hudTick.current % 6 === 0) {
      hudEl.current ??= document.getElementById('hud-depth');
      if (hudEl.current) {
        const z = -camera.position.z;
        hudEl.current.textContent = `${z < 0 ? '−' : '+'}${Math.abs(z).toFixed(1).padStart(5, '0')}`;
      }
    }
  });

  return null;
}
