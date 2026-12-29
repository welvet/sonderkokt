// Shared by the work pack: who is on shift, how a person decides, and the debts that come due later.
import { free, kin, push, learn } from '../../api.js';
export const W = w => w.work ??= { meds: 4, due: [], vacant: {}, bushing: null, skim: null, dials: {
  scale: { err: 0.05, keeper: null, ev: null }, dispenser: { err: 0.04, keeper: null, ev: null }, gauge: { err: 0.045, keeper: null, ev: null }, feeder: { err: 0.035, keeper: null, ev: null } } };
export const on = (w, post) => free(w).filter(p => p.post === post);
export const head = (w, post) => on(w, post).find(p => p.rank);
export const warm = (p, q) => p.ties[q.id]?.warmth || 0;
export const best = (a, f) => a.map(x => [x, f(x)]).reduce((m, x) => !m || x[1] > m[1] ? x : m, null)?.[0] ?? null;
// Options as [name, score]; close scores can go either way, clear ones do not.
export const decide = (r, o) => o.map(([k, v]) => [k, v + (r() - 0.5) * 0.16]).sort((a, b) => b[1] - a[1])[0][0];
export const isKin = (p, q) => !!p.ties[q.id] && kin(p.ties[q.id]);
export const sin = (p, ev, victim) => { (p.sins ??= []).push({ ev, victim }); };
export const shift = (p, q, d) => { const t = p.ties[q.id]; if (t) t.warmth = Math.max(-1, Math.min(1, t.warmth + d)); };
// They may have known the fact before they knew what it cost them. Make it land again.
export const bring = (w, p, ev, actor, from = null) => { p.knows = p.knows.filter(k => k.ev !== ev); return learn(w, p, { ev, actor }, from); };
export const knows = (p, ev) => p.knows.some(k => k.ev === ev);
export const poss = (n, v) => n === 'him' ? 'his' : n === 'her' ? 'her' : `${n ?? v.name}'s`;
export const self = p => p.sex === 'f' ? 'herself' : 'himself';
// Sickness or hunger that somebody's decision made worse. The death reaction reads this.
export const mark = (w, p, ev) => { p.workHarm = { ev, day: w.day }; };
export const later = (w, days, kind, data) => W(w).due.push({ day: w.day + days, kind, ...data });
export const due = (w, kind) => W(w).due.find(d => d.kind === kind && d.day <= w.day);
export const pending = (w, kind) => W(w).due.some(d => d.kind === kind);
export const settle = (w, d) => { const l = W(w).due; l.splice(l.indexOf(d), 1); };
export const hurt = (w, p, k, ev) => { push(p, 'shame', k * (0.3 + 0.7 * p.t.scruple), ev); push(p, 'craft', -0.5 * k, ev); };
export const adult = p => p.t.age >= 16;
