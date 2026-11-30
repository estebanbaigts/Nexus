import { PLANETS, PROJECTS, TECHS, CONTACT_EMAIL } from '../lib/content';
import { ContactForm } from './ContactForm';

/** Shown only when WebGL is unavailable: the same content, readable, without the 3D. */
export function Fallback() {
  return (
    <main className="fallback">
      <div className="fallback__planet" aria-hidden="true" />
      <header className="fallback__hero">
        <p className="mono eyebrow">Sector 00</p>
        <h1 className="intro__title">NEXUS</h1>
        <p className="lead">The Digital Universe. Votre navigateur n'a pas accès à WebGL : voici l'expérience en version texte.</p>
      </header>
      <section>
        <p className="mono eyebrow">01 — Universe</p>
        <ul className="fallback__grid">
          {PLANETS.map((p) => (
            <li key={p.id}><span className="mono">{p.code}</span><strong>{p.name}</strong><p>{p.description}</p></li>
          ))}
        </ul>
      </section>
      <section>
        <p className="mono eyebrow">02 — Technologies</p>
        <ul className="fallback__grid">
          {TECHS.map((t) => (
            <li key={t.id}><span className="mono">{t.code}</span><strong>{t.name}</strong><p>{t.role}</p></li>
          ))}
        </ul>
      </section>
      <section>
        <p className="mono eyebrow">03 — Experiments</p>
        <ul className="fallback__grid">
          {PROJECTS.map((p) => (
            <li key={p.id}><span className="mono">{p.code} · {p.year}</span><strong>{p.name}</strong><p>{p.description}</p></li>
          ))}
        </ul>
      </section>
      <section>
        <p className="mono eyebrow">04 — Contact</p>
        <h2 className="h2">Ouvrir un canal.</h2>
        <ContactForm />
        <p className="mono">{CONTACT_EMAIL}</p>
      </section>
    </main>
  );
}
