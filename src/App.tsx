import { lazy, Suspense, useEffect, useRef, useState } from 'react';
import { Loader } from './ui/Loader';
import { Hud } from './ui/Hud';
import { Cursor } from './ui/Cursor';
import { FocusPanel } from './ui/FocusPanel';
import { Fallback } from './ui/Fallback';
import { IntroSection, UniverseSection, TechSection, ExperimentsSection, ContactSection } from './ui/Sections';
import { hasWebGL } from './lib/device';
import { initSectionTriggers, initSmoothScroll, lockScroll } from './lib/scroll';
import { live, labelLayer } from './lib/store';

// The 3D bundle (three, R3F, postprocessing) loads in parallel with the loader screen.
const Experience = lazy(() => import('./scene/Experience').then((m) => ({ default: m.Experience })));

/**
 * Layers, back to front: 3D canvas → 3D labels → scrolling HTML sections → HUD → panels → loader.
 * The sections only provide scroll length and copy; the canvas stays fixed behind them.
 */
export default function App() {
  const [webgl] = useState(hasWebGL);
  // Non-null ref: the div exists before the lazily loaded canvas mounts.
  const root = useRef<HTMLDivElement>(null!);

  useEffect(() => {
    if (!webgl) return;
    if ('scrollRestoration' in history) history.scrollRestoration = 'manual';
    window.scrollTo(0, 0);
    const stopScroll = initSmoothScroll(!live.reduced);
    lockScroll(true);
    const stopTriggers = initSectionTriggers();
    const onMove = (e: PointerEvent) => {
      live.mouse.x = (e.clientX / window.innerWidth) * 2 - 1;
      live.mouse.y = -((e.clientY / window.innerHeight) * 2 - 1);
    };
    window.addEventListener('pointermove', onMove, { passive: true });
    return () => {
      stopTriggers();
      stopScroll();
      window.removeEventListener('pointermove', onMove);
    };
  }, [webgl]);

  if (!webgl) return <Fallback />;

  return (
    <div ref={root} className="app">
      <div
        className="label-layer"
        aria-hidden="true"
        ref={(el) => {
          if (el) labelLayer.current = el;
        }}
      />
      <Suspense fallback={null}>
        <Experience eventSource={root} />
      </Suspense>
      <main className="track">
        <IntroSection />
        <UniverseSection />
        <TechSection />
        <ExperimentsSection />
        <ContactSection />
      </main>
      <Hud />
      <FocusPanel />
      {live.tier === 'high' && !live.reduced && <Cursor />}
      <Loader />
    </div>
  );
}
