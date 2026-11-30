import Lenis from 'lenis';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { live, setUI } from './store';

gsap.registerPlugin(ScrollTrigger);

let lenis: Lenis | null = null;

export const SECTION_IDS = ['intro', 'universe', 'technologies', 'experiments', 'contact'] as const;

/** Lenis drives the scroll, GSAP's ticker drives Lenis, ScrollTrigger listens to Lenis. */
export function initSmoothScroll(smooth: boolean): () => void {
  if (!smooth) return () => {};
  lenis = new Lenis({ lerp: 0.085, wheelMultiplier: 0.9 });
  lenis.on('scroll', ScrollTrigger.update);
  const tick = (time: number) => lenis?.raf(time * 1000);
  gsap.ticker.add(tick);
  gsap.ticker.lagSmoothing(0);
  return () => {
    gsap.ticker.remove(tick);
    lenis?.destroy();
    lenis = null;
  };
}

export function lockScroll(lock: boolean) {
  document.documentElement.classList.toggle('is-locked', lock);
  if (lenis) {
    if (lock) lenis.stop();
    else lenis.start();
  }
}

export function scrollToSection(id: string, duration = 2.6) {
  const el = document.getElementById(id);
  if (!el) return;
  if (lenis && !live.reduced) {
    lenis.scrollTo(el, { duration, easing: (x: number) => 1 - Math.pow(1 - x, 4) });
  } else {
    window.scrollTo({ top: el.offsetTop, behavior: 'auto' });
  }
}

/**
 * Maps the document scroll to the camera track.
 * travel[i]: 0→1 while section i slides in (camera flies between worlds)
 * inner[i]:  0→1 while section i is pinned (camera explores the world)
 */
export function initSectionTriggers(): () => void {
  const triggers: ScrollTrigger[] = [];
  SECTION_IDS.forEach((id, i) => {
    const el = document.getElementById(id);
    if (!el) return;
    if (i > 0) {
      triggers.push(
        ScrollTrigger.create({
          trigger: el,
          start: 'top bottom',
          end: 'top top',
          onUpdate: (s) => {
            live.travel[i] = s.progress;
            live.t = live.travel.reduce((a, b) => a + b, 0);
          },
        }),
      );
    }
    triggers.push(
      ScrollTrigger.create({
        trigger: el,
        start: 'top top',
        end: 'bottom bottom',
        onUpdate: (s) => {
          live.inner[i] = s.progress;
        },
      }),
    );
    triggers.push(
      ScrollTrigger.create({
        trigger: el,
        start: 'top 55%',
        end: 'bottom 55%',
        onToggle: (s) => {
          if (s.isActive) setUI({ section: i, focus: null });
        },
      }),
    );
  });
  return () => triggers.forEach((t) => t.kill());
}
