// The footer's note to me: a pond of ASCII fish around a message box (pond.ts, loaded late),
// sent with Web3Forms when a key is set, otherwise through the visitor's mail app.
import { gsap, reduced } from './motion';

const $ = <T extends Element = HTMLElement>(s: string, r: ParentNode = document) => r.querySelector<T>(s);
const $$ = <T extends Element = HTMLElement>(s: string, r: ParentNode = document) => Array.from(r.querySelectorAll<T>(s));

export function initContact() {
  initNote();
  initPondLazy();
  initWall();
}

/* the pile of shapes tumbles in as the footer arrives */
function initWall() {
  if (reduced) return;
  const items = $$('[data-wall-i]');
  if (!items.length) return;
  gsap.from(items, {
    y: (i) => 160 + (i % 4) * 50, rotation: (i) => (i % 2 ? 25 : -25), autoAlpha: 0, ease: 'none', stagger: 0.04,
    scrollTrigger: { trigger: '[data-wall]', start: 'top bottom', end: 'bottom bottom', scrub: 0.8 },
  });
}


/* the pond loads only when the contact section gets close */
function initPondLazy() {
  const el = $('[data-pond]');
  if (!el) return;
  const io = new IntersectionObserver(async ([e]) => {
    if (!e.isIntersecting) return;
    io.disconnect();
    (await import('./pond')).initPond(el);
  }, { rootMargin: '600px 0px' });
  io.observe(el);
}

/* the note: Web3Forms when a key is set, otherwise the visitor's mail app */
function initNote() {
  const sec = $<HTMLElement>('[data-pond]');
  const form = sec?.querySelector<HTMLFormElement>('.note');
  if (!sec || !form) return;
  const ta = form.querySelector<HTMLTextAreaElement>('textarea')!;
  const email = form.querySelector<HTMLInputElement>('input[type=email]')!;
  const status = form.querySelector<HTMLElement>('.note__status')!;
  const say = (t: string, cls = '') => { status.textContent = t; status.className = `note__status t-mono ${cls}`; };

  $$<HTMLButtonElement>('[data-chip]', sec).forEach((b) => b.addEventListener('click', () => {
    const c = b.dataset.chip!;
    ta.value = ta.value.trim() ? `${ta.value.trim()}\n${c}. ` : `${c}. `;
    ta.focus();
    ta.setSelectionRange(ta.value.length, ta.value.length);
    ta.dispatchEvent(new Event('input'));
  }));
  ta.addEventListener('keydown', (e) => { if (e.key === 'Enter' && (e.metaKey || e.ctrlKey)) form.requestSubmit(); });

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    const msg = ta.value.trim();
    const from = email.value.trim();
    if (!msg) { say('Write a line or two first.', 'is-err'); ta.focus(); return; }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(from)) { say('Add your email so I can reply.', 'is-err'); email.focus(); return; }
    if ((form.elements.namedItem('botcheck') as HTMLInputElement)?.checked) return;
    const key = sec.dataset.web3forms;
    const to = sec.dataset.email;
    const mailto = () => { if (to) location.href = `mailto:${to}?subject=${encodeURIComponent('Hello from your portfolio')}&body=${encodeURIComponent(`${msg}\n\n— ${from}`)}`; };
    if (!key) { say('Opening your mail app…'); mailto(); return; }
    say('Sending…');
    form.setAttribute('aria-busy', 'true');
    try {
      const r = await fetch('https://api.web3forms.com/submit', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify({ access_key: key, subject: 'Hello from your portfolio', from_name: 'Portfolio', email: from, replyto: from, message: msg }),
      });
      const j = await r.json().catch(() => ({}));
      if (!r.ok || j.success === false) throw new Error(j.message || r.statusText);
      form.classList.add('is-sent');
      say(`Sent. I’ll reply to ${from}.`, 'is-ok');
      ta.value = '';
      ta.dispatchEvent(new Event('input'));
    } catch {
      say(to ? 'That didn’t go through. Opening your mail app instead…' : 'That didn’t go through. Please try again.', 'is-err');
      setTimeout(mailto, 900);
    } finally {
      form.removeAttribute('aria-busy');
    }
  });
}