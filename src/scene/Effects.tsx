import { EffectComposer, Bloom, Noise, Vignette } from '@react-three/postprocessing';
import { BlendFunction } from 'postprocessing';

/** Bloom carries the "volumetric" glow; noise and vignette add a filmic finish. High tier only. */
export function Effects() {
  return (
    <EffectComposer multisampling={0} enableNormalPass={false}>
      <Bloom mipmapBlur intensity={1.05} luminanceThreshold={0.12} luminanceSmoothing={0.35} radius={0.78} />
      <Noise premultiply blendFunction={BlendFunction.SCREEN} opacity={0.18} />
      <Vignette offset={0.22} darkness={0.82} />
    </EffectComposer>
  );
}
