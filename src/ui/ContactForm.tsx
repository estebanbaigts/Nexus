import { useState, type FormEvent } from 'react';
import { CONTACT_ENDPOINT, CONTACT_EMAIL } from '../lib/content';

type Status = { kind: 'idle' | 'error' | 'sending' | 'sent' | 'demo'; msg?: string };

/**
 * Contact form with client-side validation.
 * Without CONTACT_ENDPOINT it says plainly that nothing was sent (demo mode).
 */
export function ContactForm() {
  const [status, setStatus] = useState<Status>({ kind: 'idle' });
  const [copied, setCopied] = useState(false);

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const data = new FormData(e.currentTarget);
    const name = String(data.get('name') ?? '').trim();
    const email = String(data.get('email') ?? '').trim();
    const message = String(data.get('message') ?? '').trim();
    if (!name) return setStatus({ kind: 'error', msg: 'Indiquez votre nom.' });
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return setStatus({ kind: 'error', msg: 'Indiquez une adresse e-mail valide, par exemple nom@domaine.com.' });
    if (message.length < 10) return setStatus({ kind: 'error', msg: 'Décrivez votre projet en quelques mots (10 caractères minimum).' });

    if (!CONTACT_ENDPOINT) {
      setStatus({ kind: 'demo', msg: `Formulaire en mode démo : aucun serveur n'est branché, rien n'a été envoyé. Écrivez-nous à ${CONTACT_EMAIL}.` });
      return;
    }
    setStatus({ kind: 'sending' });
    try {
      const res = await fetch(CONTACT_ENDPOINT, { method: 'POST', headers: { 'Content-Type': 'application/json', Accept: 'application/json' }, body: JSON.stringify({ name, email, message }) });
      if (!res.ok) throw new Error(String(res.status));
      setStatus({ kind: 'sent', msg: 'Message envoyé. Réponse sous 48 h.' });
      e.currentTarget.reset();
    } catch {
      setStatus({ kind: 'error', msg: `L'envoi a échoué. Réessayez ou écrivez directement à ${CONTACT_EMAIL}.` });
    }
  }

  async function copy() {
    try {
      await navigator.clipboard.writeText(CONTACT_EMAIL);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      /* clipboard refused: the address stays selectable */
    }
  }

  return (
    <form className="contact-form interactive" onSubmit={onSubmit} noValidate data-reveal="fade">
      <div className="field">
        <input id="c-name" name="name" type="text" placeholder=" " autoComplete="name" />
        <label htmlFor="c-name">Nom</label>
      </div>
      <div className="field">
        <input id="c-email" name="email" type="email" placeholder=" " autoComplete="email" />
        <label htmlFor="c-email">E-mail</label>
      </div>
      <div className="field">
        <textarea id="c-message" name="message" rows={3} placeholder=" " />
        <label htmlFor="c-message">Votre projet</label>
      </div>
      <div className="contact-form__foot">
        <button type="submit" className="btn" disabled={status.kind === 'sending'}>
          <span>{status.kind === 'sending' ? 'Transmission…' : 'Transmettre'}</span>
        </button>
        <button type="button" className="email-copy mono" onClick={copy}>
          {CONTACT_EMAIL} <span>{copied ? 'Copié' : 'Copier'}</span>
        </button>
      </div>
      <p className={`contact-form__status is-${status.kind}`} role="status">{status.msg}</p>
    </form>
  );
}
