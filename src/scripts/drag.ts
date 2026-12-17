// Things on the page can be picked up and thrown: cards, prints, shapes. Nothing says so;
// people find it by playing. Mouse and trackpad only, so touch scrolling is never trapped.
// A drag swallows the click that follows, so dropping a card doesn't open it.
import { gsap } from './motion';
import { Draggable } from 'gsap/Draggable';
import { InertiaPlugin } from 'gsap/InertiaPlugin';

gsap.registerPlugin(Draggable, InertiaPlugin);

export const fine = matchMedia('(hover: hover) and (pointer: fine)').matches;

/** a capture-phase guard: any click that ends a drag is cancelled */
let guarded = false;
export function guardClicks() {
  if (guarded) return;
  guarded = true;
  addEventListener('click', (e) => {
    if ((e.target as Element).closest?.('[data-dragged]')) { e.preventDefault(); e.stopImmediatePropagation(); }
  }, true);
}
export function markDragged(el: HTMLElement) {
  el.dataset.dragged = '';
}
export function clearDragged(el: HTMLElement) {
  setTimeout(() => { delete el.dataset.dragged; }, 60);
}

export function initDrag() {
  if (!fine) return;
  const els = Array.from(document.querySelectorAll<HTMLElement>('[data-drag]'));
  if (!els.length) return;
  guardClicks();
  els.forEach((el) => {
    el.querySelectorAll('img').forEach((i) => i.setAttribute('draggable', 'false'));
    const bounds = (el.closest('[data-drag-bounds]') ?? el.closest('section, footer') ?? document.body) as HTMLElement;
    Draggable.create(el, {
      type: 'x,y',
      edgeResistance: 0.8,
      inertia: true,
      throwResistance: 3600,
      maxDuration: 1.2,
      dragClickables: true,
      minimumMovement: 5,
      zIndexBoost: true,
      // the frame is set on each press, not at load: scroll scenes park some things outside their
      // section until you arrive, and a frame applied then would shove them out of place
      onPress() { this.applyBounds(bounds); },
      onDragStart() { markDragged(el); el.classList.add('is-held'); },
      onDrag() {
        // it swings a little in the direction you pull, like paper
        gsap.to(el, { rotation: gsap.utils.clamp(-14, 14, this.deltaX * 1.4), duration: 0.35, overwrite: 'auto' });
      },
      onRelease() {
        el.classList.remove('is-held');
        gsap.to(el, { rotation: 0, duration: 0.9, ease: 'power3.out', overwrite: 'auto' });
        if (el.dataset.dragged !== undefined) clearDragged(el);
      },
    });
  });
  // big titles sit above the cards; pressing on a letter that covers a card picks the card up,
  // so nothing dropped under a title is ever lost
  document.addEventListener('pointerdown', (e) => {
    if (e.button !== 0) return;
    const t = e.target as Element;
    if (!t.closest?.('[data-drag-through]') || t.closest('a, button, input, textarea, label')) return;
    const hit = document.elementsFromPoint(e.clientX, e.clientY)
      .map((n) => n.closest<HTMLElement>('[data-drag]'))
      .find((n) => n && !n.closest('[data-drag-through]'));
    const d = hit && Draggable.get(hit);
    if (!d || !d.enabled()) return;
    e.preventDefault();
    d.startDrag(e);
  }, true);
}
