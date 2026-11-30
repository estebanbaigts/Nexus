import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { PLANETS, PROJECTS } from '../lib/content';
import { live, setUI, useUI } from '../lib/store';

/** Detail card for the planet or experiment the camera is focused on. */
export function FocusPanel() {
  const focus = useUI((s) => s.focus);
  const focusId = focus?.id;
  const el = useRef<HTMLDivElement>(null);

  // Replay the entrance each time a different object is focused.
  useEffect(() => {
    if (!focusId || !el.current || live.reduced) return;
    gsap.fromTo(el.current, { x: 40, autoAlpha: 0 }, { x: 0, autoAlpha: 1, duration: 0.8, ease: 'power3.out', delay: 0.15 });
    gsap.fromTo(el.current.querySelectorAll('.panel__row'), { y: 12, autoAlpha: 0 }, { y: 0, autoAlpha: 1, stagger: 0.05, duration: 0.6, delay: 0.3 });
  }, [focusId]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setUI({ focus: null });
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  if (!focus) return null;
  const planet = focus.kind === 'planet' ? PLANETS.find((p) => p.id === focus.id) : undefined;
  const project = focus.kind === 'project' ? PROJECTS.find((p) => p.id === focus.id) : undefined;
  const item = planet ?? project;
  if (!item) return null;

  return (
    <aside ref={el} className="panel interactive" aria-label={item.name}>
      <button type="button" className="panel__close" onClick={() => setUI({ focus: null })} aria-label="Fermer et revenir à la vue d'ensemble">
        Fermer <span className="mono">ESC</span>
      </button>
      <p className="panel__row mono panel__code">
        {item.code} · {planet ? 'Catégorie' : 'Expérience'}
      </p>
      <h3 className="panel__row panel__title">{item.name}</h3>
      {planet && <p className="panel__row panel__tagline">{planet.tagline}</p>}
      <p className="panel__row panel__desc">{item.description}</p>
      <dl className="panel__row panel__meta">
        {planet && (
          <div><dt>Projets</dt><dd>{planet.count}</dd></div>
        )}
        {project && (
          <>
            <div><dt>Année</dt><dd>{project.year}</dd></div>
            <div><dt>Stack</dt><dd>{project.stack}</dd></div>
            <div><dt>Statut</dt><dd>{project.status}</dd></div>
          </>
        )}
      </dl>
    </aside>
  );
}
