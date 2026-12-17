// The two ten-second prototypes, used inside case studies (Margin, Presently).
const $ = <T extends Element = HTMLElement>(s: string, r: ParentNode = document) => r.querySelector<T>(s);
const $$ = <T extends Element = HTMLElement>(s: string, r: ParentNode = document) => Array.from(r.querySelectorAll<T>(s));
const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
const fine = matchMedia('(hover: hover) and (pointer: fine)').matches;

export function initProtos() {
  initProto();
  initSkip();
}

/* ---------------- Margin, as a ten-second prototype ---------------- */
const LEN = 7100; // 1:58:20 in seconds
const OUTLINE: [number, string][] = [
  [0, 'Why normalise: update anomalies'],
  [780, 'Keys, superkeys and candidates'],
  [1300, '1NF: every value is atomic'],
  [2200, 'Functional dependencies'],
  [2890, 'Partial dependency and 2NF'],
  [3700, 'Transitive dependency and 3NF'],
  [4320, 'BCNF vs 3NF: every determinant a key'],
  [5300, 'Lossless join: check the common attribute'],
  [6200, 'Dependency preservation'],
];
const fmt = (s: number) => {
  s = Math.max(0, Math.round(s));
  const h = Math.floor(s / 3600), m = Math.floor((s % 3600) / 60), x = s % 60;
  return `${h}:${String(m).padStart(2, '0')}:${String(x).padStart(2, '0')}`;
};
const topicAt = (t: number) => { let c = OUTLINE[0][1]; for (const [s, n] of OUTLINE) if (t >= s) c = n; return c; };
const dur = (s: number) => (s < 60 ? `${s} s` : `${Math.floor(s / 60)} min${s % 60 ? ` ${s % 60} s` : ''}`);

function initProto() {
  const root = $('[data-proto]');
  if (!root) return;
  const q = (s: string) => $<HTMLElement>(s, root)!;
  const timeEl = q('[data-time]'), topicEl = q('[data-topic]'), fill = q('[data-fill]'), head = q('[data-head]');
  const track = q('[data-track]'), list = q('[data-list]'), sum = q('[data-sum]');
  const pinBtn = q('[data-pin]') as HTMLButtonElement, revBtn = q('[data-rev]') as HTMLButtonElement, play = q('[data-play]') as HTMLButtonElement;

  const SPEED = 75; // lecture seconds per real second
  const CLIP = 20; // a revision clip, in lecture seconds
  let t = 0, playing = !reduced, visible = false, last = 0, raf = 0;
  let mode: 'watch' | 'revise' = 'watch';
  let rev = { i: 0, start: 0 };
  const pins: { t: number; li: HTMLLIElement; dot: HTMLElement }[] = [];

  const setPlaying = (p: boolean) => {
    playing = p;
    play.classList.toggle('is-paused', !p);
    play.setAttribute('aria-label', p ? 'Pause lecture' : 'Play lecture');
    kick();
  };
  const render = () => {
    const pct = (t / LEN) * 100;
    fill.style.width = `${pct}%`;
    head.style.left = `${pct}%`;
    timeEl.textContent = fmt(t);
    const topic = topicAt(t);
    if (topicEl.textContent !== topic) topicEl.textContent = topic;
  };
  const summary = () => {
    if (!pins.length) { sum.textContent = 'Rewatching the lecture: 1 h 58 min'; return; }
    sum.innerHTML = `${pins.length} pin${pins.length > 1 ? 's' : ''} → revise in <b>${dur(pins.length * CLIP)}</b>, not 1 h 58 min`;
  };
  const tick = (now: number) => {
    raf = 0;
    const dt = Math.min(0.1, (now - (last || now)) / 1000);
    last = now;
    if (mode === 'watch' && playing) {
      t += dt * SPEED;
      if (t >= LEN) t = 0;
    } else if (mode === 'revise') {
      t += dt * (CLIP / 1.6); // each clip takes 1.6 s, "at 2x"
      if (t >= rev.start + CLIP) nextClip();
    }
    render();
    if (visible && (playing || mode === 'revise')) raf = requestAnimationFrame(tick);
    else last = 0;
  };
  const kick = () => { if (!raf && visible && (playing || mode === 'revise')) raf = requestAnimationFrame(tick); };

  pinBtn.addEventListener('click', () => {
    if (mode === 'revise') stopRevise();
    if (pins.some((p) => Math.abs(p.t - t) < 30)) return; // already pinned here
    const li = document.createElement('li');
    li.innerHTML = `<span class="t"></span><span></span>`;
    li.children[0].textContent = fmt(t);
    li.children[1].textContent = topicAt(t);
    const dot = document.createElement('i');
    dot.className = 'pm';
    dot.style.left = `${(t / LEN) * 100}%`;
    track.appendChild(dot);
    pins.push({ t, li, dot });
    pins.sort((a, b) => a.t - b.t);
    list.replaceChildren(...pins.map((p) => p.li));
    li.scrollIntoView({ block: 'nearest' });
    revBtn.disabled = false;
    summary();
    if (!playing) setPlaying(true);
  });

  const mark = (i: number) => pins.forEach((p, k) => { p.li.classList.toggle('is-now', k === i); p.dot.classList.toggle('is-now', k === i); });
  const nextClip = () => {
    rev.i++;
    if (rev.i >= pins.length) { stopRevise(); sum.innerHTML = `Revised ${pins.length} moment${pins.length > 1 ? 's' : ''} in <b>${dur(pins.length * CLIP)}</b>. That’s Margin.`; return; }
    rev.start = t = pins[rev.i].t;
    mark(rev.i);
    pins[rev.i].li.scrollIntoView({ block: 'nearest' });
    revBtn.textContent = `Clip ${rev.i + 1} of ${pins.length} · Stop`;
  };
  const stopRevise = () => {
    mode = 'watch';
    mark(-1);
    revBtn.textContent = 'Revise my pins';
    setPlaying(false);
  };
  revBtn.addEventListener('click', () => {
    if (!pins.length) return;
    if (mode === 'revise') { stopRevise(); summary(); return; }
    mode = 'revise';
    playing = false;
    play.classList.add('is-paused');
    rev = { i: -1, start: 0 };
    nextClip();
    kick();
  });
  play.addEventListener('click', () => { if (mode === 'revise') stopRevise(); setPlaying(!playing); });

  new IntersectionObserver(([e]) => { visible = e.isIntersecting; kick(); }, { threshold: 0.2 }).observe(root);
  play.classList.toggle('is-paused', !playing);
  play.setAttribute('aria-label', playing ? 'Pause lecture' : 'Play lecture');
  render();
}


/* ---------------- Presently, as a ten-second prototype ---------------- */
// 5×7 dot-matrix digits, one string of 35 bits per digit (row by row)
const DIGITS = [
  '01110100011001110101110011000101110', '00100011000010000100001000010001110', '01110100010000100010001000100011111',
  '11111000100010000010000011000101110', '00010001100101010010111110001000010', '11111100001111000001000011000101110',
  '00110010001000011110100011000101110', '11111000010001000100010000100001000', '01110100011000101110100011000101110',
  '01110100011000101111000010001001100',
];
function initSkip() {
  const root = $('[data-skip]');
  if (!root) return;
  const q = (s: string) => $<HTMLElement>(s, root)!;
  const led = q('[data-led]'), verdict = q('[data-verdict]'), why = q('[data-why]'), route = q('[data-route]');
  const left = q('[data-left]'), can = q('[data-can]'), must = q('[data-must]'), pct = q('[data-pct]'), sum = q('[data-sum]');
  const answer = led.parentElement!;
  const START = { P: 10, T: 16, L: 19, t: 80 };
  let st = { ...START };
  let history: boolean[] = [true, true, false, true, true, false, true, false, true, true, false, true, true, false, true, false]; // 10 of 16
  const fmtPct = (a: number, b: number) => (b ? `${(Math.round((a / b) * 1000) / 10).toFixed(1)}%` : '—');
  const canSkipOf = (P: number, T: number, L: number, t: number) => Math.min(L, Math.floor((100 * (P + L) - t * (T + L)) / 100));

  const drawLed = (n: number, color: string) => {
    const str = String(Math.max(0, Math.min(99, n)));
    led.style.setProperty('--led', color);
    led.replaceChildren(...[...str].map((ch) => {
      const d = document.createElement('span');
      d.className = 'd';
      for (const bit of DIGITS[+ch]) { const i = document.createElement('i'); if (bit === '1') i.className = 'on'; d.appendChild(i); }
      return d;
    }));
  };
  const drawRoute = (k: number) => {
    const parts: HTMLElement[] = [];
    const seg = (c: string) => { const e = document.createElement('i'); e.className = `seg ${c}`; return e; };
    history.forEach((went) => parts.push(seg(went ? 'att' : 'mis')));
    const now = document.createElement('i'); now.className = 'now'; parts.push(now);
    const mustN = Math.max(0, st.L - Math.max(0, k));
    for (let i = 0; i < mustN; i++) parts.push(seg('must'));
    for (let i = 0; i < Math.max(0, k); i++) parts.push(seg('can'));
    const end = document.createElement('i'); end.className = `end${k < 0 ? ' is-off' : ''}`; parts.push(end);
    route.replaceChildren(...parts);
  };

  let first = true;
  const render = () => {
    const { P, T, L, t } = st;
    const k = canSkipOf(P, T, L, t);
    const best = fmtPct(P + L, T + L);
    let v: string, w: string, color: string;
    if (L === 0) {
      const ok = P * 100 >= t * T;
      v = ok ? 'Term over. You made it.' : 'Term over. Below target.';
      w = `Finished at ${fmtPct(P, T)}.`;
      color = ok ? '#c6f135' : '#ff5a3d';
    } else if (k < 0) {
      v = 'Out of reach.'; w = `Even attending every class left, you finish at ${best}.`; color = '#ff5a3d';
    } else if (k === 0) {
      v = 'No. Go to this one.'; w = `Attend all ${L} left to finish on ${t}%.`; color = '#ff5a3d';
    } else if (k === 1) {
      v = 'Yes, you can skip it.'; w = 'Down to its last skip.'; color = '#ffcb2e';
    } else {
      v = 'Yes, you can skip it.'; w = `${k} of ${L} left can be missed.`; color = '#c6f135';
    }
    const apply = () => {
      verdict.textContent = v; why.textContent = w;
      drawLed(Math.max(0, k), color);
      drawRoute(L === 0 ? 0 : k);
      left.textContent = String(L);
      can.textContent = String(Math.max(0, k));
      must.textContent = String(k < 0 ? L : L - k);
      pct.textContent = fmtPct(P, T);
      pct.classList.toggle('is-bad', P * 100 < t * T);
      sum.innerHTML = k < 0 ? `Best case now: <b>${best}</b>. The app would have said stop ${Math.abs(k)} skip${Math.abs(k) > 1 ? 's' : ''} ago.` : `Now ${fmtPct(P, T)}. Attend the rest and finish at <b>${best}</b>.`;
      $$<HTMLButtonElement>('[data-act=attend],[data-act=skip]', root).forEach((b) => (b.disabled = L === 0));
    };
    if (first || reduced) { apply(); first = false; return; }
    answer.classList.add('is-swap');
    setTimeout(() => { apply(); answer.classList.remove('is-swap'); }, 160);
  };

  root.addEventListener('click', (e) => {
    const b = (e.target as Element).closest<HTMLButtonElement>('button');
    if (!b) return;
    if (b.dataset.target) {
      st.t = +b.dataset.target;
      $$<HTMLButtonElement>('[data-target]', root).forEach((x) => x.setAttribute('aria-pressed', String(x === b)));
    } else if (b.dataset.act === 'attend' && st.L > 0) { st.P++; st.T++; st.L--; history.push(true); }
    else if (b.dataset.act === 'skip' && st.L > 0) { st.T++; st.L--; history.push(false); }
    else if (b.dataset.act === 'reset') {
      st = { ...START, t: st.t };
      history = history.slice(0, 16);
    } else return;
    render();
  });
  render();
}
