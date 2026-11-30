import { useRef, type ReactNode } from 'react';
import { useFrame } from '@react-three/fiber';
import type { Group } from 'three';
import { live } from '../lib/store';

/** 0 → 1 → 0 as the camera arrives at and leaves sector k. */
export function sectorWeight(k: number, spread = 2.2) {
  return Math.min(1, Math.max(0, 1 - Math.abs(live.t - k) * spread));
}

/** Only renders a world while the camera is near it: fewer draw calls, no distant clutter. */
export function WorldGate({ k, children }: { k: number; children: ReactNode }) {
  const ref = useRef<Group>(null);
  useFrame(() => {
    if (ref.current) ref.current.visible = Math.abs(live.t - k) < 0.94;
  });
  return <group ref={ref}>{children}</group>;
}
