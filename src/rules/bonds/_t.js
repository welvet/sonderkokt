import { clamp, push, eff, tie, P, event, kin, his } from '../../api.js';
export { meet, bring, canBe, homeOf, overnight } from '../../api.js';
export * from '../../api.js';
// Threads are what two people have open between them: a loan, a tin, a promise. They live on w.bonds until closed.
export const adult = p => p.t.age >= 18;
export const here = p => !p.dead && !p.gone;
export const loose = p => here(p) && !p.held;
export const warm = (p, q) => p.ties[q.id]?.warmth || 0;
export const near = (w, p, f = () => true) => Object.entries(p.ties).map(([id, t]) => ({ q: P(w, id), t })).filter(({ q, t }) => loose(q) && f(q, t));
export const best = (a, f) => a.reduce((m, x) => (!m || f(x) > f(m) ? x : m), null);
export const open = (w, k, a, b, days, o = {}) => { const t = { k, a: a.id, b: b.id, day: w.day, due: w.day + days, ...o }; (w.bonds ??= []).push(t); return t; };
export const threads = (w, k, f = () => true) => (w.bonds || []).filter(t => t.k === k && !t.shut && f(t));
export const shut = (t, how = 'done') => { t.shut = how; };
export const between = (w, k, a, b) => threads(w, k, t => t.a === a.id && t.b === b.id)[0];
export const bump = (p, q, dw, dt = 0) => { const t = tie(p, q.id); t.warmth = clamp(t.warmth + dw, -1, 1); t.trust = clamp(t.trust + dt); };
export const home = (w, p) => w.people.filter(q => q !== p && loose(q) && q.household === p.household);
export const mouths = (w, p) => home(w, p).filter(q => q.t.age < 16 || q.t.age > 66 || q.s.illness > 0.5);
export const need = (w, p) => Math.max(0, ...home(w, p).map(q => q.s.hunger));
const WORDS = ['no', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve', 'thirteen', 'fourteen', 'fifteen'];
export const days = n => n === 1 ? 'one day' : `${WORDS[n] || n} days`;
// Being helped weighs more on those who cannot bear it.
export const owe = (p, q, x, ev) => { push(p, 'beholden', x * (0.3 + p.t.unbending), ev); tie(p, q.id).owes++; };
// Will p keep faith with q, when it costs this much?
export const faith = (p, q, cost) => 0.55 * p.t.constancy + 0.3 * warm(p, q) + 0.2 * eff(p, 'scruple') - cost;
export const kept = (p, q, ev) => { push(p, 'credit', 0.15, ev); push(p, 'shame', -0.15, ev); bump(q, p, 0.1, 0.15); };
export function broke(w, p, q, cause, label) {
  const e = event(w, 'brokenword', { actor: p.id, target: q.id, causes: cause === undefined ? [] : [cause], label, did: n => `broken ${his(p)} word to ${n}` });
  push(p, 'credit', -0.25, e.id); push(p, 'shame', 0.15 + 0.35 * p.t.constancy, e.id); push(q, 'anger', 0.25, e.id); bump(q, p, -0.35, -0.3); return e;
}
export const closest = (w, p, f = () => true) => best(Object.entries(p.ties).map(([id, t]) => ({ q: P(w, id), t })).filter(({ q, t }) => kin(t) && here(q) && f(q, t)), x => x.t.warmth)?.q;
export const wed = p => { const x = Object.entries(p.ties).find(([, t]) => t.kind === 'spouse' || t.kind === 'partner'); return x ? +x[0] : -1; };
