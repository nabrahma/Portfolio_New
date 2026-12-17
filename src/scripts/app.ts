// Every page: smooth scroll + ScrollTrigger, the nav (hide on scroll down, reading progress),
// section spy, light reveals, and fitting big titles. Page-specific code loads lazily.
import { initMotion, gsap, reduced } from './motion';
import { initTransitions, enterDelay } from './transition';
import { initDrag } from './drag';

const $ = <T extends Element = HTMLElement>(s: string, r: ParentNode = document) => r.querySelector<T>(s);
const $$ = <T extends Element = HTMLElement>(s: string, r: ParentNode = document) => Array.from(r.querySelectorAll<T>(s));

export async function boot() {
  initMotion();
  initTransitions();
  initNav();
  initNavSpy();
  initRv();
  initFitMax();

  const page = document.documentElement.dataset.page;
  if (page === 'case') enterCase();
  if (page === 'home') (await import('./home')).initHome();
  if ($('[data-pond]')) (await import('./contact')).initContact();
  initDrag();
  if ($('[data-proto],[data-skip]')) (await import('./protos')).initProtos();
  if ($('[data-reveal],[data-count],[data-bars],[data-flip]')) (await import('./reveal')).initReveals();
  if ($('[data-ascii]')) (await import('./ascii')).initAscii();
  if ($('[data-letter-view]')) (await import('./letter-view')).initLetterView();
}

/* a case study opens: the header rises line by line and the cover unmasks, as the curtain lifts */
function enterCase() {
  if (reduced) return;
  const lines = $$('.cs-hero > *');
  const cover = $('.cs-cover__panel');
  const tl = gsap.timeline({ defaults: { ease: 'expo.out' }, delay: enterDelay });
  tl.from(lines, { y: 48, autoAlpha: 0, duration: 1.1, stagger: 0.07 });
  if (cover) tl.from(cover, { clipPath: 'inset(18% 8% 0% 8% round 28px)', y: 60, duration: 1.3, clearProps: 'clipPath' }, 0.2);
}

/* the bar gets a backdrop once you scroll, hides while you read down, returns when you scroll up */
function initNav() {
  const nav = $('[data-nav]');
  const bar = $('[data-progress]');
  if (!nav) return;
  const showProgress = document.documentElement.dataset.page === 'case';
  let last = scrollY;
  let queued = false;
  const update = () => {
    queued = false;
    const y = scrollY;
    nav.classList.toggle('is-solid', y > 24);
    const down = y > last + 4;
    const up = y < last - 4;
    if (down && y > 320 && !nav.contains(document.activeElement)) nav.classList.add('is-hidden');
    else if (up || y < 320) nav.classList.remove('is-hidden');
    last = y;
    if (bar && showProgress) {
      const max = document.documentElement.scrollHeight - innerHeight;
      bar.style.transform = `scaleX(${max > 0 ? Math.min(1, y / max) : 0})`;
    }
  };
  addEventListener('scroll', () => { if (!queued) { queued = true; requestAnimationFrame(update); } }, { passive: true });
  nav.addEventListener('focusin', () => nav.classList.remove('is-hidden'));
  update();
}

/* the nav pill of the section in view (home only) */
function initNavSpy() {
  const links = $$<HTMLAnchorElement>('.nav__link');
  const map = new Map<Element, HTMLAnchorElement>();
  links.forEach((a) => {
    const id = a.hash.slice(1);
    const sec = id && a.pathname === location.pathname ? document.getElementById(id) : null;
    if (sec) map.set(sec, a);
  });
  if (!map.size) return;
  const io = new IntersectionObserver((entries) => {
    for (const e of entries) map.get(e.target)?.classList.toggle('is-on', e.isIntersecting);
  }, { rootMargin: '-45% 0px -50% 0px' });
  map.forEach((_, s) => io.observe(s));
}

/* .rv: fade-up once, with an optional data-d delay (ms) */
function initRv() {
  const els = $$('.rv');
  if (!els.length) return;
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) { els.forEach((e) => e.classList.add('is-in')); return; }
  const io = new IntersectionObserver((entries) => {
    for (const e of entries) if (e.isIntersecting) {
      const el = e.target as HTMLElement;
      setTimeout(() => el.classList.add('is-in'), Number(el.dataset.d ?? 0));
      io.unobserve(el);
    }
  }, { rootMargin: '0px 0px -6% 0px' });
  els.forEach((e) => io.observe(e));
}

/* [data-fit-max]: a big title keeps its CSS size unless that would overflow its box */
function initFitMax() {
  const els = $$<HTMLElement>('[data-fit-max]');
  if (!els.length) return;
  const fit = () => els.forEach((el) => {
    el.style.fontSize = '';
    const box = el.parentElement!.clientWidth;
    const w = el.scrollWidth;
    if (w > box && w > 0) el.style.fontSize = `${(parseFloat(getComputedStyle(el).fontSize) * box * 0.99) / w}px`;
  });
  fit();
  document.fonts?.ready.then(fit);
  let t = 0;
  addEventListener('resize', () => { clearTimeout(t); t = window.setTimeout(fit, 80); });
}
