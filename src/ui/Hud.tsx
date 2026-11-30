import { scrollToSection, SECTION_IDS } from '../lib/scroll';
import { useUI } from '../lib/store';

const LABELS = ['Intro', 'Universe', 'Technologies', 'Experiments', 'Contact'];

/** Fixed interface frame: logo, sector navigation, live camera depth and progress ticks. */
export function Hud() {
  const section = useUI((s) => s.section);
  const entered = useUI((s) => s.entered);
  const ready = useUI((s) => s.ready);
  return (
    <div className={`hud${ready ? ' is-ready' : ''}`}>
      <a className="hud__logo interactive" href="#intro" onClick={(e) => { e.preventDefault(); if (entered) scrollToSection('intro', 3); }}>
        NEXUS<span>/ The Digital Universe</span>
      </a>
      <nav className={`hud__nav${entered ? ' is-on' : ''}`} aria-label="Secteurs">
        {SECTION_IDS.map((id, i) => (
          <button
            key={id}
            type="button"
            className={`interactive${section === i ? ' is-active' : ''}`}
            aria-current={section === i ? 'true' : undefined}
            disabled={!entered}
            onClick={() => scrollToSection(id, 2.4 + Math.abs(section - i) * 0.4)}
          >
            <span className="mono">0{i}</span>
            {LABELS[i]}
          </button>
        ))}
      </nav>
      <div className="hud__readout mono" aria-hidden="true">
        <span>SECTOR 0{section}</span>
        <span>Z <b id="hud-depth">−000.0</b></span>
      </div>
      <div className="hud__progress" aria-hidden="true">
        {SECTION_IDS.map((id, i) => (
          <i key={id} className={section >= i ? 'is-on' : ''} />
        ))}
      </div>
    </div>
  );
}
