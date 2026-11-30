import { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { useUI } from '../lib/store';

const STAGES = ['Ouverture du contexte WebGL', 'Compilation des shaders', 'Calibrage de la caméra', 'Signal établi'];

/** Real loading stages from the scene, not a fake percentage. */
export function Loader() {
  const stage = useUI((s) => s.loadStage);
  const ready = useUI((s) => s.ready);
  const root = useRef<HTMLDivElement>(null);
  const [gone, setGone] = useState(false);

  useEffect(() => {
    if (!ready || !root.current) return;
    gsap.to(root.current, { autoAlpha: 0, duration: 1.1, delay: 0.35, ease: 'power2.inOut', onComplete: () => setGone(true) });
  }, [ready]);

  if (gone) return null;
  return (
    <div ref={root} className="loader" role="status" aria-live="polite">
      <div className="loader__mark">NEXUS</div>
      <div className="loader__bar"><span style={{ transform: `scaleX(${(stage + 1) / STAGES.length})` }} /></div>
      <p className="loader__stage">
        <span className="mono">0{stage + 1}/04</span> {STAGES[stage]}
      </p>
    </div>
  );
}
