// Home, told as one night at the cinema: the ident and opening titles, now showing (a ticket
// per case study), intermission, B-sides (a 3D ring), after hours, behind the scenes, the footer.
import { gsap, reduced, lenis } from './motion';
import { leave, enterDelay } from './transition';
import { Draggable } from 'gsap/Draggable';
import { guardClicks, markDragged, clearDragged } from './drag';

const $ = <T extends Element = HTMLElement>(s: string, r: ParentNode = document) => r.querySelector<T>(s);
const $$ = <T extends Element = HTMLElement>(s: string, r: ParentNode = document) => Array.from(r.querySelectorAll<T>(s));
const fine = matchMedia('(hover: hover) and (pointer: fine)').matches;

export function initHome() {
  initOpening();
  initWords();
  initTickets();
  initRing();
  initAfterHours();
  initLightbox();
  initRoute();
}

/* ---------- opening titles ---------- */
function initOpening() {
  const field = $('[data-field]');
  const items = field ? $$<HTMLElement>('[data-depth]', field) : [];
  items.forEach((el) => el.style.setProperty('--d', el.dataset.depth!));

  // letters turn italic for a moment as the cursor passes
  if (fine) $$<HTMLElement & { _t?: number }>('.open__h .ch').forEach((c) => c.addEventListener('pointerenter', () => {
    c.classList.add('is-hot');
    clearTimeout(c._t);
    c._t = window.setTimeout(() => c.classList.remove('is-hot'), 900);
  }));
  if (reduced) return;

  // the ident (the nb mark builds itself), then the title card rises; it waits for the curtain
  gsap.timeline({ defaults: { ease: 'expo.out' }, delay: enterDelay })
    .from('.open__mark path', { scale: 0, transformOrigin: '50% 100%', duration: 0.8, stagger: 0.08 })
    .from('.open__h .ch', { yPercent: 115, rotate: 6, duration: 1.3, stagger: 0.022 }, 0.3)
    .from('[data-hero-fade]', { autoAlpha: 0, y: 16, duration: 0.9, stagger: 0.08 }, 0.7)
    .from(items, { autoAlpha: 0, y: 90, duration: 1.4, stagger: 0.05 }, 0.45);

  // the field drifts with the pointer, nearer things more
  if (field && fine) {
    let tx = 0, ty = 0, x = 0, y = 0, raf = 0;
    const loop = () => {
      x += (tx - x) * 0.07;
      y += (ty - y) * 0.07;
      field.style.setProperty('--mx', x.toFixed(3));
      field.style.setProperty('--my', y.toFixed(3));
      raf = Math.abs(tx - x) + Math.abs(ty - y) > 0.001 ? requestAnimationFrame(loop) : 0;
    };
    addEventListener('pointermove', (e) => {
      tx = e.clientX / innerWidth - 0.5;
      ty = e.clientY / innerHeight - 0.5;
      if (!raf) raf = requestAnimationFrame(loop);
    }, { passive: true });
  }

  // the first scroll: the opening holds still while the reel slides up over it like a sheet.
  // The camera pushes in: every card zooms out from the centre of the frame (one shared zoom,
  // so nothing ever crosses anything else), the title splits and rushes past.
  const hero = $<HTMLElement>('[data-hero]');
  const h = $<HTMLElement>('.open__h');
  if (!hero || !h || !field) return;
  const Z = 3.4;
  const push = (el: HTMLElement, axis: 'x' | 'y') => {
    if (!el.offsetWidth) return 0;
    const vx = (el.offsetLeft + el.offsetWidth / 2 - field.clientWidth / 2) * (Z - 1);
    const vy = (el.offsetTop + el.offsetHeight / 2 - field.clientHeight / 2) * (Z - 1);
    // the card's own resting tilt turns its transform; turn the push back the other way
    const r = (parseFloat(getComputedStyle(el).rotate) || 0) * (Math.PI / 180);
    return axis === 'x'
      ? ((vx * Math.cos(r) + vy * Math.sin(r)) / el.offsetWidth) * 100
      : ((-vx * Math.sin(r) + vy * Math.cos(r)) / el.offsetHeight) * 100;
  };
  const lines = $$<HTMLElement>('.open__line', h);
  // half a screen of scroll belongs to the push alone, then the reel slides up over the rest
  $('[data-open-after]')?.classList.add('is-on');
  const tl = gsap.timeline({
    defaults: { ease: 'power1.in', duration: 0.8 },
    scrollTrigger: { trigger: hero, start: 'top top', end: () => `+=${hero.offsetHeight * 1.5}`, pin: true, pinSpacing: false, scrub: 0.9, invalidateOnRefresh: true },
  });
  items.forEach((el) => tl.to(el, { xPercent: () => push(el, 'x'), yPercent: () => push(el, 'y'), scale: Z }, 0));
  tl.to('[data-open-more]', { autoAlpha: 0, y: -60, duration: 0.18 }, 0)
    .to('.open__k', { y: -160, scale: 1.6, autoAlpha: 0, duration: 0.3 }, 0)
    .to(lines[0], { xPercent: -36, ease: 'power2.in' }, 0)
    .to(lines[1], { xPercent: 36, ease: 'power2.in' }, 0)
    .to(h, { scale: 2.3, ease: 'power2.in' }, 0)
    .to(h, { autoAlpha: 0, duration: 0.25, ease: 'none' }, 0.5)
    .set({}, {}, 1);

  // the reel's title arrives from deep in the frame
  gsap.fromTo('.prog__head', { scale: 0.82, y: 120, autoAlpha: 0 }, {
    scale: 1, y: 0, autoAlpha: 1, ease: 'power3.out',
    scrollTrigger: { trigger: '.prog', start: 'top 95%', end: 'top 15%', scrub: 1 },
  });
}

/* ---------- statements: words light up as you read ---------- */
function initWords() {
  $$('[data-words]').forEach((el) => {
    const walk = (n: Node) => {
      Array.from(n.childNodes).forEach((c) => {
        if (c.nodeType === 3) {
          const frag = document.createDocumentFragment();
          c.textContent!.split(/(\s+)/).forEach((part) => {
            if (!part) return;
            if (/^\s+$/.test(part)) { frag.appendChild(document.createTextNode(part)); return; }
            const s = document.createElement('span');
            s.className = 'wd';
            s.textContent = part;
            frag.appendChild(s);
          });
          c.replaceWith(frag);
        } else walk(c);
      });
    };
    walk(el);
    if (reduced) return;
    gsap.fromTo($$('.wd', el), { opacity: 0.13 }, {
      opacity: 1, stagger: 0.1, ease: 'none',
      scrollTrigger: { trigger: el, start: 'top 80%', end: 'bottom 40%', scrub: 1 },
    });
  });
}

/* ---------- tickets: holographic foil, tilt, and a stub that tears ---------- */
function initTickets() {
  const tks = $$<HTMLAnchorElement>('[data-ticket]');
  tks.forEach((tk) => {
    if (fine) {
      tk.addEventListener('pointermove', (e) => {
        const r = tk.getBoundingClientRect();
        const px = (e.clientX - r.left) / r.width;
        const py = (e.clientY - r.top) / r.height;
        tk.style.setProperty('--mx', `${px * 100}%`);
        tk.style.setProperty('--my', `${py * 100}%`);
        tk.style.setProperty('--hx', `${px * 100}%`);
        if (!reduced) tk.style.transform = `perspective(1400px) rotateX(${(0.5 - py) * 6}deg) rotateY(${(px - 0.5) * 8}deg)`;
      });
      tk.addEventListener('pointerleave', () => { tk.style.transform = ''; });
    }
    tk.addEventListener('click', (e) => {
      if (e.metaKey || e.ctrlKey || e.shiftKey || e.button !== 0 || reduced) return;
      e.preventDefault();
      tear(tk);
    });
  });
  addEventListener('pageshow', (e) => {
    if (e.persisted) tks.forEach((tk) => gsap.set($$('.tk__stub, .tk__main', tk), { clearProps: 'all' }));
  });

  // "Get your ticket": after the glide, keyboard focus lands on ticket No. 01
  $$<HTMLAnchorElement>('a[href="#tickets"]').forEach((a) => a.addEventListener('click', () => {
    setTimeout(() => tks[0]?.focus({ preventScroll: true }), reduced ? 0 : 1300);
  }));

  if (reduced) return;
  const mm = gsap.matchMedia();
  mm.add('(min-width: 901px)', () => {
    $$('[data-slot]').forEach((slot) => {
      const right = slot.classList.contains('is-r');
      gsap.fromTo($('[data-slot-tk]', slot), { x: right ? 220 : -220, rotation: right ? 9 : -9, autoAlpha: 0.2 }, {
        x: 0, rotation: 0, autoAlpha: 1, ease: 'none',
        scrollTrigger: { trigger: slot, start: 'top bottom', end: 'top 15%', scrub: 0.8 },
      });
      gsap.fromTo($('[data-slot-n]', slot), { yPercent: -30 }, {
        yPercent: -70, ease: 'none',
        scrollTrigger: { trigger: slot, start: 'top bottom', end: 'bottom top', scrub: 1 },
      });
    });
  });
}

/* tearing: the stub rips off and falls, the ticket jolts, then the project's colour
   opens out of the stamp into the case study (transition.ts) */
function tear(tk: HTMLAnchorElement) {
  const stub = $('.tk__stub', tk);
  const main = $('.tk__main', tk);
  const stamp = $('.tk__stamp-in', tk) ?? tk;
  tk.style.transform = '';
  const narrow = innerWidth <= 760;
  const tl = gsap.timeline();
  tl.to(stub, { x: narrow ? 30 : 70, y: narrow ? 120 : 40, rotation: narrow ? 8 : 24, transformOrigin: narrow ? '0% 0%' : '0% 100%', duration: 0.55, ease: 'power2.in' }, 0)
    .to(stub, { autoAlpha: 0, duration: 0.25 }, 0.35)
    .to(main, { x: narrow ? 0 : -14, y: narrow ? -8 : 0, rotation: -1.2, duration: 0.18, ease: 'power2.out' }, 0.04)
    .to(main, { x: 0, y: 0, rotation: 0, duration: 0.5, ease: 'power3.out' }, 0.22)
    .add(() => {
      const d = tk.dataset;
      leave(tk.href, { c: d.txC, i: d.txI, t: d.txT, k: d.txK, from: stamp.getBoundingClientRect() });
    }, 0.3);
}

/* ---------- B-sides: a 3D ring of cards ----------
   Its turn = scroll (pinned on desktop) + your drag (thrown with inertia) + a slow drift
   when nobody is touching it. Each frame, every card gets light (--lit) and a sheen (--sh)
   from the angle it faces. */
function initRing() {
  const stage = $('[data-ring-stage]');
  const ring = $('[data-ring]');
  if (!stage || !ring) return;
  const cards = $$<HTMLElement>('[data-cover]', ring);
  const n = cards.length;
  const st = { scroll: 0, drag: 0, drift: 0, k: 1, tilt: 0 };
  const K = 0.22; // degrees of turn per pixel dragged
  let visible = false;
  let holding = false;
  let idle = 0;

  const paint = () => {
    const rot = st.scroll + st.drag + st.drift;
    ring.style.setProperty('--rot', `${rot.toFixed(2)}deg`);
    ring.style.setProperty('--k', st.k.toFixed(3));
    if (st.tilt) ring.style.setProperty('--tilt', `${st.tilt.toFixed(2)}deg`);
    cards.forEach((c, i) => {
      const a = ((i * 360) / n + rot) * (Math.PI / 180);
      const facing = Math.cos(a); // 1 = facing you, -1 = facing away
      c.style.setProperty('--lit', (0.35 + 0.65 * Math.max(0, facing)).toFixed(3));
      c.style.setProperty('--sh', Math.sin(a).toFixed(3));
    });
  };
  paint();

  new IntersectionObserver(([e]) => { visible = e.isIntersecting; }, { rootMargin: '100px 0px' }).observe(stage);
  gsap.ticker.add((_t, dt) => {
    if (!visible) return;
    if (!reduced && !holding) {
      idle += dt;
      if (idle > 600) st.drift -= dt * 0.006; // about 6 degrees a second once you let go
    }
    paint();
  });

  // grab and throw
  guardClicks();
  const proxy = document.createElement('div');
  const drag = Draggable.create(proxy, {
    trigger: stage,
    type: 'x',
    inertia: true,
    allowNativeTouchScrolling: true,
    dragClickables: true,
    minimumMovement: 6,
    onPress() { holding = true; idle = 0; },
    onDragStart() { markDragged(stage); },
    onDrag() { st.drag = this.x * K; },
    onThrowUpdate() { st.drag = this.x * K; },
    onRelease() { holding = false; idle = 0; if (stage.dataset.dragged !== undefined) clearDragged(stage); },
  })[0];

  // a card taking keyboard focus turns to face you
  cards.forEach((c, i) => c.addEventListener('focusin', () => {
    if (!c.querySelector(':focus-visible')) return;
    const now = st.scroll + st.drag + st.drift;
    let want = -(i * 360) / n - st.scroll - st.drift; // the drag value that puts card i at the front
    want += Math.round((now - (want + st.scroll + st.drift)) / 360) * 360; // the short way round
    holding = true;
    gsap.to(st, { drag: want, duration: 0.8, ease: 'power3.inOut', onComplete: () => { gsap.set(proxy, { x: want / K }); drag.update(); holding = false; idle = 0; } });
  }));

  if (reduced) return;
  const mm = gsap.matchMedia();
  mm.add('(min-width: 901px)', () => {
    // arriving: you see the ring from high above; it tilts down to meet you and opens out, then turns as you scroll
    gsap.fromTo(st, { k: 0.72, tilt: -64 }, { k: 1, tilt: -14, ease: 'power1.out', scrollTrigger: { trigger: stage, start: 'top bottom', end: 'top top', scrub: 0.8 } });
    gsap.fromTo(st, { scroll: 80 }, { scroll: -150, ease: 'none', scrollTrigger: { trigger: stage, pin: true, start: 'top top', end: '+=150%', scrub: 0.8 } });
    return () => { st.k = 1; st.tilt = 0; ring.style.removeProperty('--tilt'); };
  });
  mm.add('(max-width: 900px)', () => {
    gsap.fromTo(st, { k: 0.6 }, { k: 1, ease: 'power1.out', scrollTrigger: { trigger: stage, start: 'top bottom', end: 'top 20%', scrub: 0.6 } });
    gsap.fromTo(st, { scroll: 60 }, { scroll: -90, ease: 'none', scrollTrigger: { trigger: stage, start: 'top bottom', end: 'bottom top', scrub: 0.6 } });
  });
}

/* ---------- after hours: prints drift at their own depth ---------- */
function initAfterHours() {
  if (reduced) return;
  const mm = gsap.matchMedia();
  mm.add('(min-width: 901px)', () => {
    $$<HTMLElement>('.ah__scatter [data-depth]').forEach((el) => {
      const d = Number(el.dataset.depth);
      gsap.fromTo(el, { y: 120 + d * 260 }, {
        y: -(120 + d * 420), ease: 'none',
        scrollTrigger: { trigger: '.ah__stage', start: 'top bottom', end: 'bottom top', scrub: 1 },
      });
    });
  });
}

/* ---------- the enlarged view: the card's art flies up; arrows walk the set ---------- */
type Piece = { src: string; w: number; h: number; title: string; kind: string; for: string; alt: string; desc: string; tee: boolean };
function initLightbox() {
  const dlg = $<HTMLDialogElement>('[data-lightbox]');
  if (!dlg) return;
  const data: Piece[] = JSON.parse($('#bs-data')?.textContent ?? '[]');
  const img = $<HTMLImageElement>('[data-lb-img]', dlg)!;
  const amb = $<HTMLImageElement>('[data-lb-amb]', dlg)!;
  const info = $$<HTMLElement>('.lb__info > :not(.lb__nav)', dlg);
  const set = (sel: string, t: string) => { $(sel, dlg)!.textContent = t; };
  const cards = $$<HTMLButtonElement>('[data-lb]');
  let cur = 0;
  let opener: HTMLElement | null = null;

  const fill = (i: number) => {
    cur = (i + data.length) % data.length;
    const d = data[cur];
    img.src = d.src; img.width = d.w; img.height = d.h; img.alt = d.alt;
    img.classList.toggle('is-tee', d.tee);
    amb.src = d.src;
    set('[data-lb-kind]', d.kind);
    set('[data-lb-title]', d.title);
    set('[data-lb-for]', d.for);
    set('[data-lb-desc]', d.desc);
    set('[data-lb-n]', `${String(cur + 1).padStart(2, '0')} / ${String(data.length).padStart(2, '0')}`);
  };
  const flyFrom = (from: DOMRect) => {
    const to = img.getBoundingClientRect();
    if (!to.width) return;
    gsap.fromTo(img, {
      x: from.left + from.width / 2 - (to.left + to.width / 2),
      y: from.top + from.height / 2 - (to.top + to.height / 2),
      scale: Math.min(from.width / to.width, from.height / to.height), autoAlpha: 1,
    }, { x: 0, y: 0, scale: 1, duration: 0.8, ease: 'expo.out' });
    gsap.fromTo(info, { autoAlpha: 0, y: 24 }, { autoAlpha: 1, y: 0, duration: 0.6, stagger: 0.05, delay: 0.25, ease: 'power3.out' });
  };
  const step = (dir: number) => {
    if (reduced) { fill(cur + dir); return; }
    gsap.timeline()
      .to(img, { autoAlpha: 0, x: -dir * 60, duration: 0.22, ease: 'power2.in' })
      .add(() => fill(cur + dir))
      .fromTo(img, { autoAlpha: 0, x: dir * 60 }, { autoAlpha: 1, x: 0, duration: 0.5, ease: 'power3.out' })
      .fromTo(info, { autoAlpha: 0, y: 12 }, { autoAlpha: 1, y: 0, duration: 0.4, stagger: 0.03, ease: 'power3.out' }, '<');
  };

  cards.forEach((btn) => btn.addEventListener('click', () => {
    opener = btn;
    fill(Number(btn.dataset.lb));
    dlg.showModal();
    $<HTMLButtonElement>('[data-lb-close]', dlg)!.focus({ preventScroll: true });
    lenis?.stop();
    if (!reduced) {
      const from = ($('.cv__art', btn) ?? btn).getBoundingClientRect();
      if (img.complete && img.naturalWidth) flyFrom(from); else img.addEventListener('load', () => flyFrom(from), { once: true });
    }
  }));
  $('[data-lb-prev]', dlg)!.addEventListener('click', () => step(-1));
  $('[data-lb-next]', dlg)!.addEventListener('click', () => step(1));
  $('[data-lb-close]', dlg)!.addEventListener('click', () => dlg.close());
  document.addEventListener('keydown', (e) => {
    if (!dlg.open) return;
    if (e.key === 'ArrowRight') { e.preventDefault(); step(1); }
    if (e.key === 'ArrowLeft') { e.preventDefault(); step(-1); }
  });
  $('[data-lb-stage]', dlg)!.addEventListener('click', (e) => { if (e.target === e.currentTarget) dlg.close(); });
  let sx = 0;
  dlg.addEventListener('touchstart', (e) => { sx = e.touches[0].clientX; }, { passive: true });
  dlg.addEventListener('touchend', (e) => {
    const dx = e.changedTouches[0].clientX - sx;
    if (Math.abs(dx) > 50) step(dx < 0 ? 1 : -1);
  });
  dlg.addEventListener('close', () => {
    lenis?.start();
    // focus goes back to the card you were last looking at
    (cards[cur] ?? opener)?.focus({ preventScroll: true });
  });
}

/* ---------- the "how I work" line fills as you read along it ---------- */
function initRoute() {
  const r = $('[data-route]');
  if (!r || reduced) return;
  gsap.fromTo(r, { '--p': 0 }, { '--p': 1, ease: 'none', scrollTrigger: { trigger: r, start: 'top 80%', end: 'bottom 55%', scrub: 0.5 } });
}
