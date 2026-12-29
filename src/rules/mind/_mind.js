import { P, free, kin, call, his, him, he, say as rawSay } from '../../api.js';
export * from '../../api.js';
// Private notes this pack keeps on a person: who they envy, whom they owe, which ritual they keep.
export const mind = p => p.mind ??= {};
export const adult = p => p.t.age >= 16;
export const here = q => q && !q.dead && !q.gone && !q.held;
export const best = (a, f) => a.reduce((m, x) => (f(x) > (m ? f(m) : -Infinity) ? x : m), null);
export const home = (w, p) => free(w).filter(q => q !== p && q.household === p.household);
// People they like who can be reached tonight, warmest first.
export const close = (w, p, min = 0.3) => Object.entries(p.ties).filter(([id, t]) => t.warmth > min && here(P(w, id))).sort((a, b) => b[1].warmth - a[1].warmth).map(([id]) => P(w, id));
export const child = (w, p) => home(w, p).find(q => q.t.age < 14 && kin(p.ties[q.id] || {}));
export const days = n => n === 1 ? 'one day' : `${['no', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve'][n] || n} days`;
// Two people in the same trouble do not do it in the same words.
export const vary = (p, xs) => xs[p.id % xs.length];
export const warm = (a, b, d) => { const t = a.ties[b.id] ??= { kind: 'acquaintance', warmth: 0, trust: 0.3, owes: 0 }; t.warmth = Math.max(-1, Math.min(1, t.warmth + d)); return t; };
// The story printer only adds a name before certain verbs, so the others get it here.
const VERBS = /^(Washed|Swept|Thanked|Found|Mended|Slept|Sewed|Left|Played|Set|Counted|Carved|Read|Put|Cleaned|Traded|Got|Let|Sold|Followed|Stood|Turned|Wrote)\b/;
export const say = (w, p, text, ev, weight) => rawSay(w, p, VERBS.test(text) ? `${p.name} ${text[0].toLowerCase()}${text.slice(1)}` : text, ev, weight);
