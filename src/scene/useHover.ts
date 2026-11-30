import { useCallback, useState } from 'react';
import type { ThreeEvent } from '@react-three/fiber';
import { setUI } from '../lib/store';

/** Pointer hover state for a 3D object that also drives the custom cursor. */
export function useHover() {
  const [hovered, setHovered] = useState(false);
  const onPointerOver = useCallback((e: ThreeEvent<PointerEvent>) => {
    e.stopPropagation();
    setHovered(true);
    setUI({ hovering: true });
    document.body.style.cursor = 'pointer';
  }, []);
  const onPointerOut = useCallback(() => {
    setHovered(false);
    setUI({ hovering: false });
    document.body.style.cursor = '';
  }, []);
  return { hovered, bind: { onPointerOver, onPointerOut } };
}
