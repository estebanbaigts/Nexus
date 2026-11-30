import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { live } from '../lib/store';

gsap.registerPlugin(ScrollTrigger);

/** Wraps each word in a mask so it can rise into view. Screen readers get the original text. */
export function splitWords(el: HTMLElement): HTMLElement[] {
  if (el.dataset.split === '1') return Array.from(el.querySelectorAll<HTMLElement>('.w__i'));
  const text = el.textContent ?? '';
  el.setAttribute('aria-label', text);
  el.textContent = '';
  const inners: HTMLElement[] = [];
  text.split(' ').forEach((word, i, arr) => {
    const outer = document.createElement('span');
    outer.className = 'w';
    outer.setAttribute('aria-hidden', 'true');
    const inner = document.createElement('span');
    inner.className = 'w__i';
    inner.textContent = word;
    outer.appendChild(inner);
    el.appendChild(outer);
    if (i < arr.length - 1) el.appendChild(document.createTextNode(' '));
    inners.push(inner);
  });
  el.dataset.split = '1';
  return inners;
}

/** Scroll-linked entrance for a section's [data-reveal] content. Returns a cleanup. */
export function revealSection(section: HTMLElement): () => void {
  if (live.reduced) return () => {};
  const ctx = gsap.context(() => {
    const tl = gsap.timeline({
      scrollTrigger: { trigger: section, start: 'top 45%', toggleActions: 'play none none reverse' },
    });
    section.querySelectorAll<HTMLElement>('[data-reveal="words"]').forEach((el, i) => {
      tl.from(splitWords(el), { yPercent: 115, rotate: 4, duration: 1.1, ease: 'power4.out', stagger: 0.05 }, i * 0.1);
    });
    tl.from(section.querySelectorAll('[data-reveal="fade"]'), { y: 24, autoAlpha: 0, duration: 0.9, ease: 'power3.out', stagger: 0.08 }, 0.25);
    // gentle parallax on the copy block while the world moves behind it
    section.querySelectorAll<HTMLElement>('[data-parallax]').forEach((el) => {
      gsap.to(el, {
        yPercent: Number(el.dataset.parallax),
        ease: 'none',
        scrollTrigger: { trigger: section, start: 'top top', end: 'bottom bottom', scrub: true },
      });
    });
  }, section);
  return () => ctx.revert();
}
