import { fac, here, chief } from './_lib.js';
// A faction move: a group event that also describes itself, so a chooser can list and trigger it.
//   rule.move = { faction, does, can(w, f) -> bool, make(w, r, f) -> did it happen }   faction '*' means any faction; pass f.
export function move({ id, f, does, can, run, chance = 0.3, cooldown = 6, gap = 1, ...at }) {
  const adults = (w, g) => here(w, g).filter(p => p.t.age >= 16);
  const ctx = (w, g) => { const F = fac(w, g), l = chief(w, g); return l && F.last + gap < w.day && !F.plan ? can(w, F, adults(w, g), l, g) || null : null; };
  const make = (w, r, g = f) => { const x = ctx(w, g); if (!x) return false; const F = fac(w, g); F.last = w.day; (F.moves ??= []).push({ day: w.day, id }); run(w, F, adults(w, g), chief(w, g), x, r, g); return true; };
  return { kind: 'event', id, ...at, scope: 'group', group: 'faction', cooldown, chance: (w, g) => { const k = g.slice(8); return (f === '*' || f === k) && ctx(w, k) ? chance : 0; }, run: (w, g, ms, r) => make(w, r, g.slice(8)), move: { faction: f, does, can: (w, g = f) => !!ctx(w, g), make } };
}
