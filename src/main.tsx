import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import 'lenis/dist/lenis.css';
import './styles.css';
import App from './App';
import { live } from './lib/store';
import { detectTier, prefersReducedMotion } from './lib/device';

// Decided once at startup: every module reads these flags from `live`.
live.reduced = prefersReducedMotion();
live.tier = detectTier();
document.documentElement.dataset.tier = live.tier;
if (live.reduced) document.documentElement.classList.add('reduced');

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
