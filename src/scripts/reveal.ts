import { reduced, $$ } from './core';

/* Case pages: fades, count-ups and bar growth. Plain IntersectionObserver + CSS, no libraries. */
export function initReveals() {
  labelTables();
  if (reduced) {
    $$('[data-reveal]').forEach((el) => el.classList.add('is-in'));
    return;
  }
  initFades();
  initCounts();
  initBars();
}

/* each cell carries its column name, so on a phone a row can stack into a card (case.css) */
function labelTables() {
  $$('.cs-table').forEach((t) => {
    const heads = $$('thead th', t).map((th) => th.textContent!.trim());
    $$('tbody tr', t).forEach((tr) => Array.from(tr.children).forEach((td, i) => {
      if (heads[i]) (td as HTMLElement).dataset.label = heads[i];
    }));
  });
}

function once(els: Element[], fn: (el: HTMLElement) => void, margin = '0px 0px -8% 0px') {
  if (!els.length) return;
  const io = new IntersectionObserver((entries) => {
    for (const e of entries) if (e.isIntersecting) { fn(e.target as HTMLElement); io.unobserve(e.target); }
  }, { rootMargin: margin });
  els.forEach((el) => io.observe(el));
}

/* fade-up blocks */
function initFades() {
  once($$('[data-reveal]'), (el) => setTimeout(() => el.classList.add('is-in'), Number(el.dataset.revealDelay ?? 0)));
}

/* numbers count up once, keeping their format: 10,657 · 2.50 · 30 s */
function initCounts() {
  once($$('[data-count]'), (el) => {
    const raw = el.dataset.count!;
    const m = raw.match(/[\d,.]+/);
    if (!m) return;
    const numStr = m[0];
    const target = parseFloat(numStr.replace(/,/g, ''));
    const decimals = (numStr.split('.')[1] ?? '').length;
    const comma = numStr.includes(',');
    const pre = raw.slice(0, m.index);
    const post = raw.slice(m.index! + numStr.length);
    const fmt = (v: number) => {
      const s = comma
        ? v.toLocaleString('en-US', { minimumFractionDigits: decimals, maximumFractionDigits: decimals })
        : v.toFixed(decimals);
      return pre + s + post;
    };
    const dur = Math.min(1600, 600 + Math.log10(target + 1) * 250);
    const t0 = performance.now();
    const step = (now: number) => {
      const p = Math.min(1, (now - t0) / dur);
      el.textContent = fmt(target * (1 - Math.pow(1 - p, 3)));
      if (p < 1) requestAnimationFrame(step);
      else el.textContent = raw;
    };
    requestAnimationFrame(step);
  }, '0px 0px -5% 0px');
}

/* bars grow from the left (CSS does the tween; see .cs-bars in case.css) */
function initBars() {
  once($$('[data-bars]'), (el) => el.classList.add('is-in'), '0px 0px -12% 0px');
}
