import { P, he, his, him, Cap, kin, tie, clamp, call } from '../../api.js';
// Everything here is about people who share a door.
export const store = w => w.home ??= { graves: [], house: {} };
export const house = (w, h) => store(w).house[h] ??= { burned: 0, stove: null };
export const here = q => !q.dead && !q.gone && !q.held;
export const others = (w, p) => w.people.filter(q => q !== p && here(q) && q.household === p.household);
// People breathing the same air: the household, and whoever shares its stove this week.
export const air = (w, p) => { const s = house(w, p.household).stove, o = others(w, p); return s && s.until >= w.day ? [...o, ...w.people.filter(q => here(q) && q.household === s.with)] : o; };
export const adult = p => p.t.age >= 16, child = p => p.t.age < 15, old = p => p.t.age > 60;
export const warm = (p, q) => p.ties[q.id]?.warmth ?? 0;
export const warmer = (p, q, d) => { const t = tie(p, q.id); t.warmth = clamp(t.warmth + d, -1, 1); };
export const most = (a, f) => a.reduce((m, x) => (m === null || f(x) > f(m) ? x : m), null);
export const scarce = w => w.ration * (w.cover ?? 1) < 0.95;
export const depHunger = (w, p) => Math.max(0, ...others(w, p).map(q => q.s.hunger));
export const isKin = (p, q) => !!p.ties[q.id] && kin(p.ties[q.id]);
export const Call = (w, p, q) => Cap(call(w, p, q.id));
export const self = p => him(p) + 'self';
export const thing = (owner, item, viewer) => viewer === owner ? `${his(owner)} ${item}` : `${owner.name}'s ${item}`;
export const COLD_THINGS = ['winter coat', 'good boots'];
export { P, he, his, him, Cap, kin, tie, clamp, call };
