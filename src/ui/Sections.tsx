import { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { revealSection, splitWords } from './reveal';
import { ContactForm } from './ContactForm';
import { TECHS } from '../lib/content';
import { live, setUI, useUI } from '../lib/store';
import { lockScroll, scrollToSection } from '../lib/scroll';
import { activeTechIndex } from '../scene/TechWorld';

function useReveal<T extends HTMLElement>() {
  const ref = useRef<T>(null);
  useEffect(() => (ref.current ? revealSection(ref.current) : undefined), []);
  return ref;
}

/* Each section is tall (see styles.css) and holds a sticky 100vh frame.
   The extra height is the scroll distance the camera spends exploring that world. */

export function IntroSection() {
  const ready = useUI((s) => s.ready);
  const entered = useUI((s) => s.entered);
  const root = useRef<HTMLElement>(null);

  // Cinematic intro once the scene is compiled
  useEffect(() => {
    if (!ready || !root.current) return;
    const q = gsap.utils.selector(root);
    if (live.reduced) {
      live.introT = 1;
      gsap.set(q('.intro__fx'), { autoAlpha: 1 });
      return;
    }
    const letters = q('.intro__title .ch');
    const tl = gsap.timeline({ delay: 0.6 });
    tl.to(live, { introT: 1, duration: 4.2, ease: 'power2.inOut' }, 0)
      .fromTo(letters, { autoAlpha: 0, yPercent: 40, filter: 'blur(14px)', letterSpacing: '0.6em' }, { autoAlpha: 1, yPercent: 0, filter: 'blur(0px)', letterSpacing: '0.2em', duration: 2.2, ease: 'expo.out', stagger: { each: 0.09, from: 'center' } }, 1.3)
      .fromTo(q('.intro__kicker'), { autoAlpha: 0, y: 10 }, { autoAlpha: 1, y: 0, duration: 1 }, 1.9)
      .fromTo(splitWords(q('.intro__sub')[0] as HTMLElement), { yPercent: 110 }, { yPercent: 0, duration: 1.1, stagger: 0.05, ease: 'power4.out' }, 2.4)
      .fromTo(q('.intro__cta, .intro__hint'), { autoAlpha: 0, y: 16 }, { autoAlpha: 1, y: 0, duration: 1, stagger: 0.15, ease: 'power3.out' }, 3);
    return () => {
      tl.kill();
    };
  }, [ready]);

  const enter = () => {
    setUI({ entered: true });
    lockScroll(false);
    scrollToSection('universe', 3.6);
  };

  return (
    <section id="intro" ref={root} className="section section--intro" aria-labelledby="intro-title">
      <div className="sticky intro">
        <p className="intro__kicker intro__fx mono">Sector 00 · Transmission ouverte</p>
        <h1 id="intro-title" className="intro__title" aria-label="NEXUS">
          {'NEXUS'.split('').map((c, i) => (
            <span key={i} className="ch intro__fx" aria-hidden="true">{c}</span>
          ))}
        </h1>
        <p className="intro__sub intro__fx">The Digital Universe. Un studio d'expériences 3D, à explorer plutôt qu'à lire.</p>
        <button type="button" className="btn btn--enter intro__cta intro__fx interactive" onClick={enter} disabled={!ready || entered}>
          <span>Enter the universe</span>
          <i aria-hidden="true" />
        </button>
        <p className="intro__hint intro__fx mono">Souris pour orienter la caméra · Scroll pour voyager</p>
      </div>
    </section>
  );
}

export function UniverseSection() {
  const ref = useReveal<HTMLElement>();
  return (
    <section id="universe" ref={ref} className="section section--universe" aria-labelledby="universe-title">
      <div className="sticky layout layout--bl">
        <div className="copy" data-parallax="-12">
          <p className="eyebrow mono" data-reveal="fade">01 — Universe</p>
          <h2 id="universe-title" className="h2" data-reveal="words">Cinq mondes, une seule gravité.</h2>
          <p className="lead" data-reveal="fade">Chaque planète est une discipline du studio. Survolez-les pour les réveiller, cliquez pour vous poser en orbite.</p>
          <p className="hint mono" data-reveal="fade">Clic : se poser · Échap : repartir</p>
        </div>
      </div>
    </section>
  );
}

export function TechSection() {
  const ref = useReveal<HTMLElement>();
  const [active, setActive] = useState(-1);
  // Follow the 3D scene: highlight the object that just materialised.
  // setState bails out when the index is unchanged, so this re-renders only on change.
  useEffect(() => {
    let raf = 0;
    const loop = () => {
      setActive(activeTechIndex());
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, []);
  return (
    <section id="technologies" ref={ref} className="section section--tech" aria-labelledby="tech-title">
      <div className="sticky layout layout--right">
        <div className="copy" data-parallax="-8">
          <p className="eyebrow mono" data-reveal="fade">02 — Technologies</p>
          <h2 id="tech-title" className="h2" data-reveal="words">Les outils de la matière.</h2>
          <ol className="tech-list" data-reveal="fade">
            {TECHS.map((t, i) => (
              <li key={t.id} className={i <= active ? (i === active ? 'is-active' : 'is-on') : ''}>
                <span className="mono">{t.code}</span>
                <strong>{t.name}</strong>
                <em>{t.role}</em>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  );
}

export function ExperimentsSection() {
  const ref = useReveal<HTMLElement>();
  return (
    <section id="experiments" ref={ref} className="section section--exp" aria-labelledby="exp-title">
      <div className="sticky layout layout--tl">
        <div className="copy" data-parallax="-10">
          <p className="eyebrow mono" data-reveal="fade">03 — Experiments</p>
          <h2 id="exp-title" className="h2" data-reveal="words">Prototypes en orbite.</h2>
          <p className="lead" data-reveal="fade">Quatre structures, quatre expériences. Survolez pour les allumer, cliquez pour ouvrir le dossier.</p>
        </div>
      </div>
    </section>
  );
}

export function ContactSection() {
  const ref = useReveal<HTMLElement>();
  return (
    <section id="contact" ref={ref} className="section section--contact" aria-labelledby="contact-title">
      <div className="sticky layout layout--center">
        <div className="copy copy--contact">
          <p className="eyebrow mono" data-reveal="fade">04 — Contact</p>
          <h2 id="contact-title" className="h2" data-reveal="words">Ouvrir un canal.</h2>
          <ContactForm />
        </div>
      </div>
    </section>
  );
}
