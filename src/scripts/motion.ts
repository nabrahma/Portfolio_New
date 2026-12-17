// Smooth scroll (Lenis) driving GSAP ScrollTrigger. Off entirely under reduced motion.
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from 'lenis';

gsap.registerPlugin(ScrollTrigger);

export const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
export let lenis: Lenis | null = null;

export function initMotion() {
  if (!reduced) {
    // a soft, weighty glide; touch keeps the phone's own native scrolling
    lenis = new Lenis({ lerp: 0.085, smoothWheel: true, wheelMultiplier: 0.95 });
    ScrollTrigger.config({ ignoreMobileResize: true });
    lenis.on('scroll', ScrollTrigger.update);
    gsap.ticker.add((t) => lenis!.raf(t * 1000));
    gsap.ticker.lagSmoothing(0);

    // in-page links glide instead of jumping
    document.addEventListener('click', (e) => {
      const a = (e.target as Element).closest<HTMLAnchorElement>('a[href*="#"]');
      if (!a || e.metaKey || e.ctrlKey || a.origin !== location.origin || a.pathname !== location.pathname || !a.hash) return;
      const el = document.getElementById(decodeURIComponent(a.hash.slice(1)));
      if (!el) return;
      e.preventDefault();
      const bar = parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--bar-h')) || 64;
      lenis!.scrollTo(el, { offset: a.hash === '#main' || a.hash === '#tickets' ? 0 : -bar + 1, duration: 1.4 });
      history.pushState(null, '', a.hash);
      if (a.hash === '#main' || a.hash === '#contact' || a.hash === '#tickets') return;
      el.setAttribute('tabindex', '-1');
      setTimeout(() => el.focus({ preventScroll: true }), 900);
    });
  }
  const refresh = () => ScrollTrigger.refresh();
  document.fonts?.ready.then(refresh);
  addEventListener('load', refresh, { once: true });
}

export { gsap, ScrollTrigger };
