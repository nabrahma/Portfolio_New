// Page transitions: one curtain for every page change.
// - A ticket opens the curtain from its own stamp, in the project's colour, and its title
//   rises on it like a title card. The case study starts under the same card and lifts it.
// - Every other internal link wipes a plain curtain (with the nb mark) up from the bottom.
// - Links within the page: a short hop glides; a long one (back to top, the nav, "Say hi")
//   wipes the curtain across in the direction of travel, jumps underneath, and lifts.
// The next page starts covered before first paint (inline script in Base.astro), so there's no flash.
import { gsap, reduced, lenis, ScrollTrigger } from './motion';

const KEY = 'nb-tx';
const $ = <T extends Element = HTMLElement>(s: string, r: ParentNode = document) => r.querySelector<T>(s);

type Leave = { c?: string; i?: string; t?: string; k?: string; from?: DOMRect };

let curtain: HTMLElement | null = null;
let busy = false;
/** seconds the page's own entrance should wait, so it plays as the curtain lifts */
export let enterDelay = 0;

const full = () => 'inset(0px 0px 0px 0px round 0px)';
const below = () => `inset(${innerHeight}px 0px 0px 0px round 0px)`;
const above = () => `inset(0px 0px ${innerHeight}px 0px round 0px)`;

function letters(el: HTMLElement, text: string) {
  el.textContent = '';
  for (const ch of text) {
    const s = document.createElement('span');
    s.className = 'c';
    s.textContent = ch === ' ' ? '\u00a0' : ch;
    el.appendChild(s);
  }
  return Array.from(el.children) as HTMLElement[];
}

export function initTransitions() {
  curtain = $('[data-curtain]');
  const root = document.documentElement;
  const arriving = root.dataset.tx;
  sessionStorage.removeItem(KEY);
  if (!curtain) return;

  if (arriving) {
    enterDelay = arriving === 'ticket' ? 0.75 : 0.35;
    lift(arriving);
  }

  // back/forward cache: the page comes back still covered, so lift it again
  addEventListener('pageshow', (e) => {
    if (!e.persisted) return;
    busy = false;
    lenis?.start();
    if (curtain && getComputedStyle(curtain).visibility === 'visible') lift(curtain.dataset.kind || 'plain');
  });

  if (reduced) return;
  document.addEventListener('click', (e) => {
    if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    const a = (e.target as Element).closest<HTMLAnchorElement>('a[href]');
    if (!a || a.target === '_blank' || a.hasAttribute('download') || a.origin !== location.origin) return;
    if (a.pathname === location.pathname && (a.hash || a.href.endsWith('#'))) { inPage(e, a); return; }
    if (/\.(pdf|zip|png|jpe?g|webp|svg)$/i.test(a.pathname)) return;
    e.preventDefault();
    const d = a.dataset;
    leave(a.href, d.txT ? { c: d.txC, i: d.txI, t: d.txT, k: d.txK } : {});
  });
}

/** cover the screen, then go. With `from`, the curtain grows out of that rectangle. */
export function leave(href: string, o: Leave = {}) {
  if (busy) return;
  if (reduced || !curtain) { location.href = href; return; }
  busy = true;
  const c = curtain;
  const kind = o.t ? 'ticket' : 'plain';
  c.dataset.kind = kind;
  c.style.setProperty('--tx-c', o.c || 'var(--bg-2)');
  c.style.setProperty('--tx-i', o.i || 'var(--ink)');
  $('[data-tx-k]', c)!.textContent = o.k || '';
  const chars = letters($('[data-tx-t]', c)!, o.t || '');
  const mark = $('.tx__mark', c)!;
  sessionStorage.setItem(KEY, JSON.stringify({ at: Date.now(), kind, c: o.c, i: o.i, t: o.t, k: o.k }));
  lenis?.stop();

  let start = below();
  if (o.from) {
    const r = o.from;
    start = `inset(${r.top}px ${innerWidth - r.right}px ${innerHeight - r.bottom}px ${r.left}px round 14px)`;
  }
  gsap.set(c, { visibility: 'visible', pointerEvents: 'auto', clipPath: start });
  const tl = gsap.timeline({ onComplete: () => { location.href = href; } });
  tl.to(c, { clipPath: full(), duration: o.from ? 0.95 : 0.7, ease: 'expo.inOut' });
  if (kind === 'ticket') {
    tl.fromTo(chars, { yPercent: 110 }, { yPercent: 0, duration: 0.7, stagger: 0.025, ease: 'expo.out' }, '-=0.45')
      .fromTo($('[data-tx-k]', c), { autoAlpha: 0, y: 10 }, { autoAlpha: 0.8, y: 0, duration: 0.4 }, '<0.1')
      .to({}, { duration: 0.15 });
  } else {
    tl.fromTo(mark, { autoAlpha: 0, scale: 0.8 }, { autoAlpha: 1, scale: 1, duration: 0.4, ease: 'expo.out' }, '-=0.3');
  }
}

/** the page starts under the curtain; take it away */
function lift(kind: string) {
  const c = curtain!;
  const root = document.documentElement;
  c.style.animation = 'none';
  gsap.set(c, { visibility: 'visible', clipPath: full() });
  const tl = gsap.timeline({
    onComplete: () => {
      gsap.set(c, { visibility: 'hidden', pointerEvents: 'none', clearProps: 'clipPath' });
      delete root.dataset.tx;
      c.style.animation = '';
    },
  });
  if (kind === 'ticket') {
    const t = $('[data-tx-t]', c)!;
    const chars = letters(t, t.textContent || '');
    tl.to(chars, { yPercent: -110, duration: 0.55, stagger: 0.018, ease: 'expo.in' }, 0.25)
      .to($('[data-tx-k]', c), { autoAlpha: 0, duration: 0.3 }, 0.25);
  } else {
    tl.to($('.tx__mark', c), { autoAlpha: 0, scale: 0.9, duration: 0.3 }, 0.05);
  }
  tl.to(c, { clipPath: above(), duration: 0.9, ease: 'expo.inOut' }, kind === 'ticket' ? 0.55 : 0.15);
}

/* ---------- within the page ---------- */
const NO_FOCUS = ['#main', '#contact', '#tickets', ''];

function inPage(e: MouseEvent, a: HTMLAnchorElement) {
  const id = decodeURIComponent(a.hash.slice(1));
  const el = id ? document.getElementById(id) : null;
  if (id && !el) return;
  e.preventDefault();
  const bar = parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--bar-h')) || 64;
  const flush = !el || a.hash === '#main' || a.hash === '#tickets';
  const y = el ? Math.max(0, el.getBoundingClientRect().top + scrollY + (flush ? 0 : -bar + 1)) : 0;
  history.pushState(null, '', a.hash || location.pathname);
  const land = () => {
    if (!el || NO_FOCUS.includes(a.hash)) return;
    el.setAttribute('tabindex', '-1');
    el.focus({ preventScroll: true });
  };
  if (Math.abs(y - scrollY) < innerHeight * 1.2) {
    lenis?.scrollTo(y, { duration: 1.1 });
    setTimeout(land, 900);
  } else wipe(y, land);
}

/** cover, jump, uncover: the curtain travels the way the page would have */
function wipe(y: number, done?: () => void) {
  if (busy || !curtain) return;
  busy = true;
  const c = curtain;
  const down = y > scrollY;
  c.dataset.kind = 'plain';
  c.style.setProperty('--tx-c', 'var(--bg-2)');
  c.style.setProperty('--tx-i', 'var(--ink)');
  const mark = $('.tx__mark', c)!;
  lenis?.stop();
  gsap.set(c, { visibility: 'visible', pointerEvents: 'auto', clipPath: down ? below() : above() });
  gsap.timeline({
    defaults: { ease: 'expo.inOut' },
    onComplete: () => {
      gsap.set(c, { visibility: 'hidden', pointerEvents: 'none', clearProps: 'clipPath' });
      busy = false;
      done?.();
    },
  })
    .to(c, { clipPath: full(), duration: 0.6 })
    .fromTo(mark, { autoAlpha: 0, scale: 0.8, y: down ? 20 : -20 }, { autoAlpha: 1, scale: 1, y: 0, duration: 0.35, ease: 'expo.out' }, '-=0.25')
    .add(() => {
      lenis?.start();
      if (lenis) lenis.scrollTo(y, { immediate: true, force: true }); else scrollTo(0, y);
      ScrollTrigger.update();
    })
    .to(mark, { autoAlpha: 0, y: down ? -20 : 20, duration: 0.25, ease: 'power2.in' }, '+=0.12')
    .to(c, { clipPath: down ? above() : below(), duration: 0.7 }, '-=0.1');
}
