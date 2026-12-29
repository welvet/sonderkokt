import { FACTIONS, P, members, push, event, tie, kin, clamp, he, his, him, Cap, say, free, call } from '../../api.js';
// Shared state of a faction. hard: 0 gentle .. 1 ruthless. rift: unresolved quarrel inside it.
export const fac = (w, f) => (w.fac ??= {})[f] ??= { leader: null, was: null, hard: 0.35, rift: 0, last: -9, plan: null, pact: null, grudge: {} };
export const The = f => Cap(FACTIONS[f]);
export const own = f => FACTIONS[f] + (FACTIONS[f].endsWith('s') ? "'" : "'s");
export const all = (w, f) => members(w, 'faction:' + f);
export const here = (w, f) => all(w, f).filter(p => !p.held);
export const chief = (w, f) => { const F = fac(w, f), p = F.leader === null ? null : P(w, F.leader); return p && !p.dead && !p.gone && !p.held && p.faction === f ? p : null; };
export const ok = q => !q.dead && !q.gone;
export const adult = p => p.t.age >= 16;
export const warm = (w, p, lo, f = () => true) => Object.entries(p.ties).map(([id, t]) => ({ q: P(w, id), t })).filter(({ q, t }) => t.warmth > lo && ok(q) && !q.held && f(q, t)).sort((a, b) => b.t.warmth - a.t.warmth);
export const most = (a, f) => a.reduce((m, x) => (m === null || f(x) > f(m) ? x : m), null);
export const cool = (p, id, d) => { const t = tie(p, id); t.warmth = clamp(t.warmth + d, -1, 1); return t; };
export const mates = (w, p) => here(w, p.faction).filter(q => q !== p);
const kinLast = (p, q) => p.ties[q.id] && kin(p.ties[q.id]);
export const names = a => a.length < 2 ? a.join('') : a.slice(0, -1).join(', ') + ' and ' + a.at(-1);
// Who at home needs this person tonight, and why.
export function need(w, p) {
  const o = w.people.filter(q => q !== p && ok(q) && !q.held && q.household === p.household && (p.ties[q.id]?.warmth ?? 0) > 0.2).map(q => {
    const c = [[q.s.illness - 0.25, `was ill in bed`], [q.s.grief - 0.35, `sat in the dark and would not talk`], [q.s.hunger - 0.3, `went to bed hungry`], [q.t.age < 12 ? 0.08 : 0, `waited up`]].sort((a, b) => b[0] - a[0])[0];
    return { q, x: c[0], what: c[1] }; });
  const n = most(o, a => a.x); return n && n.x > 0.05 ? n : null;
}
export function quit(w, p, cause, text, weight = 5) {
  const f = p.faction; if (!f) return;
  const e = event(w, 'fac-quit', { actor: p.id, about: p.id, faction: f, causes: typeof cause === 'number' ? [cause] : [], label: `${p.name} leaving ${FACTIONS[f]}`, did: () => `walked out of ${FACTIONS[f]}` });
  for (const q of all(w, f)) if (q !== p && !kinLast(p, q)) { cool(q, p.id, -0.2).trust *= 0.5; tie(p, q.id).trust *= 0.5; }
  p.faction = null; p.facWas = f; push(p, 'commitment', -0.95, e.id); push(p, 'torn', -0.7, e.id); if (fac(w, f).leader === p.id) fac(w, f).leader = null;
  say(w, p, text, e.id, weight); return e;
}
// A deed for the cause that harmed someone loved. It can come back (see power.js, the-price).
export const deedFor = (p, q, ev, text) => { (p.facDeeds ??= []).push({ who: q.id, ev, text }); (p.sins ??= []).push({ ev, victim: q.id }); };
export { P, he, his, him, Cap, say, event, push, tie, kin, clamp, free, call, FACTIONS };
