import { useEffect } from 'react';
import { useThree } from '@react-three/fiber';
import { setUI } from '../lib/store';

/** Pre-compiles every shader before the curtain lifts, so the intro never stutters. */
export function SceneReady() {
  const { gl, scene, camera } = useThree();
  useEffect(() => {
    setUI({ loadStage: 1 });
    let raf = 0;
    raf = requestAnimationFrame(() => {
      gl.compile(scene, camera);
      setUI({ loadStage: 2 });
      let frames = 0;
      const wait = () => {
        if (++frames < 4) {
          raf = requestAnimationFrame(wait);
          return;
        }
        const fonts = document.fonts?.ready ?? Promise.resolve();
        fonts.then(() => setUI({ loadStage: 3, ready: true }));
      };
      raf = requestAnimationFrame(wait);
    });
    return () => cancelAnimationFrame(raf);
  }, [gl, scene, camera]);
  return null;
}
