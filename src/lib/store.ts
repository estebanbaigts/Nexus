import { useSyncExternalStore } from 'react';

export type Tier = 'high' | 'low';
export type FocusKind = 'planet' | 'project';
export interface Focus {
  kind: FocusKind;
  id: string;
  position: [number, number, number];
  distance: number;
}

/** UI state: changes rarely, React components subscribe to it. */
export interface UIState {
  loadStage: number; // 0 context, 1 shaders, 2 calibration, 3 ready
  ready: boolean;
  entered: boolean;
  section: number; // 0 intro … 4 contact
  focus: Focus | null;
  hovering: boolean;
}

const ui: UIState = {
  loadStage: 0,
  ready: false,
  entered: false,
  section: 0,
  focus: null,
  hovering: false,
};

/** Live values: written every frame / scroll tick, read in useFrame. Never trigger React renders. */
export const live = {
  t: 0, // camera track position, 0 (intro) … 4 (contact)
  travel: [0, 0, 0, 0, 0],
  inner: [0, 0, 0, 0, 0], // dwell progress inside each section
  mouse: { x: 0, y: 0 },
  introT: 0, // 0 → 1 cinematic intro
  reduced: false,
  tier: 'high' as Tier,
};

/** Fixed layer that receives every 3D label (drei <Html>), so labels don't scroll with the page. */
// Assigned by App on its first render, before the 3D scene (and its labels) mount.
export const labelLayer: { current: HTMLElement } = { current: document.body };

const listeners = new Set<() => void>();

export function getUI(): UIState {
  return ui;
}

export function setUI(patch: Partial<UIState>) {
  let changed = false;
  for (const key in patch) {
    const k = key as keyof UIState;
    if (ui[k] !== patch[k]) {
      (ui as unknown as Record<string, unknown>)[k] = patch[k];
      changed = true;
    }
  }
  if (changed) listeners.forEach((l) => l());
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

export function useUI<T>(selector: (s: UIState) => T): T {
  return useSyncExternalStore(subscribe, () => selector(ui));
}
