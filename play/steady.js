// A click may not land on something that was not there when the hand began to move. Places are kept still by the layout; this is the net
// below it: a second click on the same spot counts only for the same thing, and what has just come up under a resting mouse takes no click.
const NEAR = 6, LONG = 1500, FRESH = 450;
export const nameOf = e => { const b = e?.closest?.('button, select, a'); if (!b) return null; const box = b.closest('[id]'); return [box?.id, b.closest('[data-of]')?.dataset.of, b.closest('[data-k]')?.dataset.k, b.dataset.id ?? b.dataset.n, b.dataset.k ? '' : b.title || b.getAttribute('aria-label') || b.textContent].join('|'); };
export function makeSteady() {
  let x = -99, y = -99, under = null, since = 0, last = null, mouse = false; const still = e => last && Math.hypot(e.clientX - last.x, e.clientY - last.y) <= NEAR && performance.now() - last.t < LONG;
  // Is this click meant for this thing? name: what was hit, also on the map.
  const meant = (e, name) => { const ok = !(still(e) && last.name !== name); last = ok ? { x: e.clientX, y: e.clientY, t: performance.now(), name } : null; return ok; };
  addEventListener('pointermove', e => { mouse = e.pointerType === 'mouse'; x = e.clientX; y = e.clientY; under = nameOf(document.elementFromPoint(x, y)); since = 0; }, true);
  setInterval(() => { if (!mouse) return; const n = nameOf(document.elementFromPoint(x, y)); if (n !== under) { under = n; since = performance.now(); } }, 120);
  addEventListener('click', e => { if (!e.detail || e.target.closest?.('#opening, .guide, #stage')) return; const n = nameOf(e.target); if (!n) return; const late = mouse && nameOf(document.elementFromPoint(x, y)) !== under; if (late || (since && performance.now() - since < FRESH) || !meant(e, n)) { e.preventDefault(); e.stopImmediatePropagation(); } }, true);
  return { meant };
}
