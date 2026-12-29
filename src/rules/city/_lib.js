import { stream, clamp, push, eff, kin, alive, free, P, say, event, learn, tie, pick } from '../../api.js';

// The pack's own memory: what is coming, when something last happened, who has been touched already.
export const S = w => w.cityPack ??= { plans: {}, last: -3, heads: 0, hits: {}, inspector: null };
export const plan = (w, key, days, data = {}) => { S(w).plans[key] = { day: w.day + days, data }; };
export const planned = (w, key) => !!S(w).plans[key];
export const due = (w, key) => S(w).plans[key]?.day <= w.day;
export const take = (w, key) => { const x = S(w).plans[key]; delete S(w).plans[key]; return x?.data ?? {}; };

// Keeps new trouble from piling up on the same day. Follow-ups do not ask for room.
export const room = w => { const d = w.day - S(w).last; return w.day < 2 || d < 2 ? 0 : d === 2 ? 0.4 : d === 3 ? 0.65 : 0.9; };
export function head(w, type, o) { S(w).last = w.day; S(w).heads++; return event(w, type, { pub: true, ...o }); }

export const adult = p => p.t.age >= 16;
export const adults = w => free(w).filter(adult);
export const recent = (w, type, days, f = () => true) => w.ev.findLast(e => e.type === type && w.day - e.day <= days && f(e));
export const mean = (w, k) => { const A = alive(w); return A.reduce((s, p) => s + p.s[k], 0) / (A.length || 1); };

// The person this means most to. People the pack has already written about step back a little.
export const most = (w, list, f, min = -Infinity) => { let m = null, b = min; for (const p of list) { const x = f(p) - 0.12 * (S(w).hits[p.id] || 0); if (x > b) { b = x; m = p; } } return m; };
export function tell(w, p, text, e, weight = 3) { say(w, p, text, typeof e === 'number' ? e : e?.id ?? null, weight); S(w).hits[p.id] = (S(w).hits[p.id] || 0) + 1; }

export const near = (w, p, f = () => true) => Object.entries(p.ties).map(([id, t]) => ({ q: P(w, id), t })).filter(({ q, t }) => !q.dead && !q.gone && f(q, t));
export const dearest = (w, p, f = () => true, min = 0.3) => near(w, p, (q, t) => t.warmth > min && f(q, t)).sort((a, b) => b.t.warmth - a.t.warmth)[0]?.q ?? null;
export const foe = (w, p, f = () => true) => near(w, p, (q, t) => t.warmth < -0.2 && f(q, t)).sort((a, b) => a.t.warmth - b.t.warmth)[0]?.q ?? null;
export const kids = (w, p) => near(w, p, (q, t) => t.kind === 'child' && q.t.age < 16).map(x => x.q);
export const boss = (w, post) => free(w).find(p => p.post === post && p.rank) ?? free(w).find(p => p.post === post) ?? null;
export const home = (w, h) => alive(w).filter(p => p.household === h);
export const warm = (p, q, d) => { const t = tie(p, q.id); t.warmth = clamp(t.warmth + d, -1, 1); };
export const sin = (p, ev, victim) => { (p.sins ??= []).push({ ev, victim }); };

// Something this person knows that could be used against somebody.
export const holds = (w, p, f = () => true) => p.knows.map(k => ({ k, e: w.ev[k.ev], q: P(w, k.actor) })).filter(o => o.e?.offence && o.e.did && !o.q.dead && !o.q.gone && !o.q.held && o.q !== p && !p.told?.[o.k.ev] && f(o)).sort((a, b) => b.e.offence - a.e.offence)[0] ?? null;

// Giving the police a name, true or not. Same shape as the core rule, so revenge, confession and rumour all work on it.
export function giveName(w, p, q, { known, causes = [], file = 0.5 } = {}) {
  const e = event(w, 'inform', { actor: p.id, target: q.id, about: q.id, causes, ...(known ? { source: known.e.id, wrong: known.e.actor !== q.id } : { invented: true }), label: `the report against ${q.name}`, did: n => `reported ${n} to the police` });
  if (known) (p.told ??= {})[known.k.ev] = 1;
  push(q, 'file', file, e.id); sin(p, e.id, q.id); return e;
}
export { clamp, push, eff, kin, alive, free, P, learn, tie, pick };
// The same event should not read the same twice in one month, nor open every month alike.
export function vary(w, key, list) { const n = (S(w).said ??= {}); n[key] ??= Math.floor(stream(w.seed, 'city', key)() * list.length); return list[n[key]++ % list.length]; }
export const first = (w, key) => { const f = (S(w).firsts ??= {}); if (f[key]) return false; return f[key] = true; };

// How sure someone is that nobody is up there. The factions pack owns the number.
export const doubt = p => p.s.doubt ?? 0.3;
export const pushDoubt = (p, x, e) => { if (p.s.doubt !== undefined) push(p, 'doubt', x, e.id); };
// One paper, two readers. The same fact settles one person's mind and unsettles another's.
export function twoMinds(w, e, used, sure, unsure) {
  const A = adults(w).filter(p => !used.includes(p)), a = most(w, A, p => p.s.belief + 0.4 * p.t.conform - doubt(p)), b = most(w, A.filter(p => p !== a), p => doubt(p) + 0.6 * p.s.blame - 0.6 * p.s.belief);
  if (a && sure) { pushDoubt(a, -0.2, e); push(a, 'belief', 0.05, e.id); tell(w, a, sure(a), e, 3); } if (b && unsure) { pushDoubt(b, 0.2, e); push(b, 'belief', -0.08, e.id); tell(w, b, unsure(b), e, 3); }
}
