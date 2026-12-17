// The pond: shoals of glyph-fish drawn on a grid of character cells.
// - their bodies are spelled with whatever the visitor is typing
// - they shy away from the pointer
// - while someone is writing, they leave the note box alone ("they'll make room")
// - a click on the water sends a ripple and scatters them
// Cheap by design: one canvas, only the cells under each fish are drawn, and it
// sleeps whenever the section is off screen or the tab is hidden.

type Fish = {
  x: number; y: number; a: number; v: number; base: number;
  spine: { x: number; y: number }[];
  len: number; w: number; pal: number; seed: number; phase: number;
};
type Ripple = { x: number; y: number; t: number };

const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
const DEFAULT = 'NABASKARBRAHMAUXDESIGN';

export function initPond(section: HTMLElement) {
  const canvas = section.querySelector<HTMLCanvasElement>('.pond__c');
  const area = section.querySelector<HTMLElement>('.pond');
  const card = section.querySelector<HTMLElement>('.note');
  const head = section.querySelector<HTMLElement>('.pond__h');
  const chips = section.querySelector<HTMLElement>('.note__chips');
  const alt = section.querySelector<HTMLElement>('.pond__alt');
  const ta = section.querySelector<HTMLTextAreaElement>('textarea');
  if (!canvas || !area || !card || !ta) return;
  const ctx = canvas.getContext('2d')!;

  let W = 0, H = 0, C = 14, dpr = 1;
  let fish: Fish[] = [];
  let ripples: Ripple[] = [];
  let glyphs = DEFAULT;
  let pointer = { x: -9999, y: -9999, on: false };
  let writing = false;
  let visible = false, raf = 0, last = 0, time = 0;
  let col = palette();
  let bg: HTMLCanvasElement | null = null;

  function palette() {
    const cs = getComputedStyle(document.documentElement);
    const v = (n: string) => cs.getPropertyValue(n).trim();
    const dark = document.documentElement.dataset.theme === 'dark';
    const ink = v('--ink'), red = v('--red'), paper = dark ? '#2a2927' : '#fbfaf6';
    return {
      dark, ink, red, paper, bg: v('--bg'), line: v('--line-2'), faint: v('--ink-3'),
      // [body, patch, glyph-on-body]
      fish: [
        [ink, red, v('--bg')],
        [red, red, '#fff'],
        [paper, red, dark ? '#eeece7' : '#121211'],
        [ink, ink, v('--bg')],
        [paper, ink, dark ? '#eeece7' : '#121211'],
        [red, ink, '#fff'],
      ],
    };
  }

  function rand(s: number) { const x = Math.sin(s * 127.1) * 43758.5453; return x - Math.floor(x); }

  function spawn(i: number): Fish {
    const len = (W < 700 ? 11 : 15) + Math.round(rand(i + 3) * 6);
    const x = rand(i + 1) * W, y = rand(i + 2) * H, a = rand(i + 4) * Math.PI * 2;
    const base = 26 + rand(i + 5) * 22;
    const spine = Array.from({ length: len }, (_, k) => ({ x: x - Math.cos(a) * k * C * 0.8, y: y - Math.sin(a) * k * C * 0.8 }));
    return { x, y, a, v: base, base, spine, len, w: (W < 700 ? 1.7 : 2.2) + rand(i + 6) * 0.9, pal: i % 6, seed: i * 7.3, phase: rand(i + 7) * 6 };
  }

  function resize() {
    const r = area!.getBoundingClientRect();
    dpr = Math.min(2, devicePixelRatio || 1);
    W = r.width; H = r.height;
    C = W < 700 ? 12 : 14;
    canvas!.width = Math.round(W * dpr); canvas!.height = Math.round(H * dpr);
    const n = Math.max(4, Math.min(7, Math.round((W * H) / 150000)));
    if (fish.length !== n) fish = Array.from({ length: n }, (_, i) => spawn(i));
    paintBg();
    if (!raf) draw();
  }

  // the water: a faint dot on every other cell
  function paintBg() {
    bg = document.createElement('canvas');
    bg.width = canvas!.width; bg.height = canvas!.height;
    const b = bg.getContext('2d')!;
    b.scale(dpr, dpr);
    b.fillStyle = col.line;
    for (let y = C; y < H; y += C * 2) for (let x = C; x < W; x += C * 2) b.fillRect(x, y, 1.2, 1.2);
  }

  function rectOf(el: HTMLElement | null, pad: number) {
    if (!el) return null;
    const a = area!.getBoundingClientRect(), r = el.getBoundingClientRect();
    return { l: r.left - a.left - pad, t: r.top - a.top - pad, r: r.right - a.left + pad, b: r.bottom - a.top + pad };
  }

  function step(dt: number) {
    time += dt;
    const box = writing ? rectOf(card, 70) : null;
    const hbox = rectOf(head, 36); // the words always stay readable: heading, chips, the email line
    const cbox = rectOf(chips, 24), abox = rectOf(alt, 24);
    for (const f of fish) {
      // wander
      f.a += Math.sin(time * 0.6 + f.seed) * 0.6 * dt + (rand(f.seed + Math.floor(time * 0.5)) - 0.5) * 0.8 * dt;
      let want = f.base;
      const steer = (tx: number, ty: number, k: number) => {
        const da = Math.atan2(ty, tx) - f.a;
        f.a += Math.atan2(Math.sin(da), Math.cos(da)) * Math.min(1, k * dt);
      };
      // walls: turn back toward the middle
      const m = 60;
      if (f.x < m || f.x > W - m || f.y < m || f.y > H - m) steer(W / 2 - f.x, H / 2 - f.y, 1.6);
      // pointer: shy
      if (pointer.on) {
        const dx = f.x - pointer.x, dy = f.y - pointer.y, d = Math.hypot(dx, dy);
        if (d < 170) { steer(dx, dy, 4.5 * (1 - d / 170) + 1); want = f.base * 2.6; }
      }
      // writing: make room
      for (const b of [box, hbox, cbox, abox]) {
        if (!b) continue;
        const cx = Math.max(b.l, Math.min(f.x, b.r)), cy = Math.max(b.t, Math.min(f.y, b.b));
        const dx = f.x - cx, dy = f.y - cy, d = Math.hypot(dx, dy);
        const inside = f.x > b.l && f.x < b.r && f.y > b.t && f.y < b.b;
        if (inside) { steer(f.x - (b.l + b.r) / 2, f.y - (b.t + b.b) / 2, 6); want = f.base * 3; }
        else if (d < 90) { steer(dx, dy, 3 * (1 - d / 90)); want = Math.max(want, f.base * 1.8); }
      }
      // ripples: dart away from fresh ones
      for (const r of ripples) {
        const dx = f.x - r.x, dy = f.y - r.y, d = Math.hypot(dx, dy);
        if (r.t < 0.5 && d < 260) { steer(dx, dy, 5); want = f.base * 4; }
      }
      f.v += (want - f.v) * Math.min(1, dt * 2.2);
      f.x += Math.cos(f.a) * f.v * dt;
      f.y += Math.sin(f.a) * f.v * dt;
      f.x = Math.max(-40, Math.min(W + 40, f.x));
      f.y = Math.max(-40, Math.min(H + 40, f.y));
      // body follows the head; a swimming wiggle travels down it
      const seg = C * 0.8;
      f.phase += dt * (3 + f.v / 30);
      f.spine[0].x = f.x; f.spine[0].y = f.y;
      for (let k = 1; k < f.len; k++) {
        const p = f.spine[k - 1], q = f.spine[k];
        const dx = q.x - p.x, dy = q.y - p.y, d = Math.hypot(dx, dy) || 1;
        const wig = Math.sin(f.phase - k * 0.55) * 0.9 * (k / f.len);
        q.x = p.x + (dx / d) * seg - (dy / d) * wig;
        q.y = p.y + (dy / d) * seg + (dx / d) * wig;
      }
    }
    ripples = ripples.filter((r) => (r.t += dt) < 1.8);
  }

  // half-width of the body at s (0 = nose, 1 = tail)
  const width = (f: Fish, s: number) => {
    if (s > 0.86) return f.w * 1.25 * ((s - 0.86) / 0.14) + 0.35; // the tail fans out
    return f.w * Math.pow(Math.sin(Math.PI * Math.min(1, s / 0.92 + 0.08)), 0.75) * (s < 0.12 ? 0.75 + s * 2 : 1);
  };

  function draw() {
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, W, H);
    if (bg) ctx.drawImage(bg, 0, 0, W, H);
    ctx.font = `500 ${Math.round(C * 0.74)}px 'Geist Mono Variable', ui-monospace, monospace`;
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    const g = glyphs.length ? glyphs : DEFAULT;
    let gi = 0;

    // ripples first, under the fish
    for (const r of ripples) {
      const rad = r.t * 260, alpha = Math.max(0, 1 - r.t / 1.8);
      ctx.fillStyle = col.red; ctx.globalAlpha = alpha * 0.7;
      const steps = Math.max(12, Math.round((rad * 2 * Math.PI) / C));
      for (let k = 0; k < steps; k++) {
        const th = (k / steps) * Math.PI * 2;
        const cx = Math.round((r.x + Math.cos(th) * rad) / C) * C, cy = Math.round((r.y + Math.sin(th) * rad) / C) * C;
        ctx.fillText(k % 2 ? '~' : '·', cx, cy);
      }
      ctx.globalAlpha = 1;
    }

    for (const f of fish) {
      const [body, patch, on] = col.fish[f.pal];
      let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity;
      for (const p of f.spine) { minX = Math.min(minX, p.x); maxX = Math.max(maxX, p.x); minY = Math.min(minY, p.y); maxY = Math.max(maxY, p.y); }
      const pad = (f.w + 1.6) * C;
      const x0 = Math.floor((minX - pad) / C), x1 = Math.ceil((maxX + pad) / C);
      const y0 = Math.floor((minY - pad) / C), y1 = Math.ceil((maxY + pad) / C);
      for (let cy = y0; cy <= y1; cy++) {
        for (let cx = x0; cx <= x1; cx++) {
          const px = cx * C, py = cy * C;
          if (px < -C || py < -C || px > W + C || py > H + C) continue;
          // nearest point on the spine
          let best = Infinity, bs = 0;
          for (let k = 0; k < f.len - 1; k++) {
            const a = f.spine[k], b = f.spine[k + 1];
            const vx = b.x - a.x, vy = b.y - a.y, l2 = vx * vx + vy * vy || 1;
            const t = Math.max(0, Math.min(1, ((px - a.x) * vx + (py - a.y) * vy) / l2));
            const dx = px - (a.x + vx * t), dy = py - (a.y + vy * t), d = dx * dx + dy * dy;
            if (d < best) { best = d; bs = (k + t) / (f.len - 1); }
          }
          const d = Math.sqrt(best) / C, wv = width(f, bs);
          if (d > wv + 0.55) continue;
          const ch = g[(gi++ + cx * 3 + cy) % g.length];
          if (d <= wv - 0.25) {
            // solid cell: coloured square with a letter in it; patches on some fish
            const spot = Math.sin(bs * 9 + f.seed) + Math.sin(cx * 0.7 + cy * 0.4 + f.seed) > 0.9;
            ctx.fillStyle = spot ? patch : body;
            ctx.fillRect(px - C / 2 + 0.5, py - C / 2 + 0.5, C - 1, C - 1);
            ctx.fillStyle = spot && patch !== body ? '#fff' : on;
            ctx.fillText(ch, px, py + 0.5);
          } else {
            // the edge: just the letter, outlined in the body's colour
            ctx.fillStyle = body === col.paper ? col.faint : body;
            ctx.globalAlpha = 0.75;
            ctx.fillText(ch, px, py + 0.5);
            ctx.globalAlpha = 1;
          }
        }
      }
      // an eye
      const e = f.spine[1];
      ctx.fillStyle = body === col.red ? '#fff' : col.red;
      ctx.fillRect(Math.round(e.x / C) * C - 1.5, Math.round(e.y / C) * C - 1.5, 3, 3);
    }
  }

  function frame(now: number) {
    raf = 0;
    const dt = Math.min(0.05, (now - (last || now)) / 1000);
    last = now;
    step(dt);
    draw();
    if (visible && !document.hidden) raf = requestAnimationFrame(frame);
    else last = 0;
  }
  const kick = () => { if (!reduced && !raf && visible && !document.hidden) raf = requestAnimationFrame(frame); };

  // input
  const local = (e: PointerEvent) => { const r = area!.getBoundingClientRect(); return { x: e.clientX - r.left, y: e.clientY - r.top }; };
  area.addEventListener('pointermove', (e) => { const p = local(e); pointer = { ...p, on: e.pointerType === 'mouse' }; });
  area.addEventListener('pointerleave', () => { pointer.on = false; });
  canvas.addEventListener('pointerdown', (e) => {
    const p = local(e);
    ripples.push({ ...p, t: 0 });
    if (reduced) { step(0.016); draw(); }
  });
  const syncWriting = () => {
    writing = document.activeElement === ta || ta.value.trim().length > 0;
    const letters = ta.value.toUpperCase().replace(/[^A-Z0-9@#&?!]/g, '');
    glyphs = letters.length >= 2 ? letters : DEFAULT;
    if (reduced) draw();
  };
  ta.addEventListener('input', syncWriting);
  ta.addEventListener('focus', syncWriting);
  ta.addEventListener('blur', syncWriting);
  card.querySelector('input[type=email]')?.addEventListener('focus', () => { writing = true; });
  card.querySelector('input[type=email]')?.addEventListener('blur', syncWriting);

  addEventListener('nb:theme', () => { col = palette(); paintBg(); if (!raf) draw(); });
  document.addEventListener('visibilitychange', kick);
  new ResizeObserver(() => resize()).observe(area);
  new IntersectionObserver(([e]) => { visible = e.isIntersecting; kick(); }).observe(area);
  document.fonts.ready.then(() => { if (!raf) draw(); });
  resize();
  if (reduced) { for (let i = 0; i < 30; i++) step(0.05); draw(); }
}
