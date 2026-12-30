import { isKin } from './say.js';
// How somebody speaks, for a whole run. It follows from their traits, their age and their work, and nobody loses it.
// Their own lines are in lines/ways.js. 'own' says which of the lines without a way they could have said as well.
const post = (p, re) => re.test(p.post ?? '') ? 0.5 : 0, IMPERATIVE = /^(Don't|Take|Give|Put|Leave|Look|Go|Say|Tell|Sit|Eat|Ask|Hold|Drink|Open|Shut|Come|Watch|Stop|Write|Get|Keep|Bend|Count|Weigh|Lift|Move|Wipe|Mind|Sign|Read|Stand|Listen)\b/, SELF = /\b(I|I'm|I've|I'd|I'll|me|my)\b/;
export const WAYS = {
  asks: { letter: 'q', suits: p => 0.5 * (1 - p.t.bold) + 0.5 * (1 - (p.t.grasp ?? 0.3)) + (p.t.age < 26 ? 0.4 : 0) - 0.1, own: t => t.endsWith('?') },
  runs: { letter: 'r', suits: p => 0.8 * (1 - p.t.bold) + 0.6 * p.t.volatile - 0.2, own: () => false },
  orders: { letter: 'o', suits: p => 0.6 * p.t.bold + 0.4 * p.t.ambition + post(p, /police/) + (p.rank ? 0.2 : 0), own: t => IMPERATIVE.test(t) && !t.includes('?') },
  things: { letter: 't', suits: p => 0.7 * (p.t.guarded ?? 0.4) + 0.3 * (1 - p.t.volatile) + post(p, /workshop|power|depot/) * 0.7 + (p.t.age > 45 ? 0.15 : 0), own: t => !SELF.test(t) && !/[?!]/.test(t) && !IMPERATIVE.test(t) },
  polite: { letter: 'p', suits: p => 0.5 * p.t.conform + 0.4 * p.t.scruple + post(p, /clinic/) * 0.5 + (p.t.age > 50 ? 0.2 : 0), own: t => /please|sorry|thank/i.test(t) },
  dry: { letter: 'w', suits: p => 0.5 * (1 - p.t.conform) + 0.4 * (p.t.unbending ?? 0.5) + 0.1, own: t => !/sorry|please/i.test(t) && !IMPERATIVE.test(t) },
  warm: { letter: 'k', suits: p => 0.7 * p.t.compassion + 0.2 * (1 - (p.t.guarded ?? 0.4)) + post(p, /kitchen|farm/) * 0.4, own: () => false },
};
export const LETTERS = Object.fromEntries(Object.entries(WAYS).map(([k, v]) => [v.letter, k]));
// Two people we hear together had better differ: a way that is taken at home costs a lot, one that is taken elsewhere a little.
export function wayOf(p, taken, home = [], near = []) {
  if (p.t.age <= 12) return null; const n = {}; for (const h of Object.values(taken)) if (h) n[h] = (n[h] ?? 0) + 1;
  return Object.keys(WAYS).map((k, i) => [WAYS[k].suits(p) - (n[k] ?? 0) * 0.17 - (home.includes(k) ? 0.7 : 0) - (near.includes(k) ? 0.5 : 0), k, i]).sort((a, b) => b[0] - a[0] || a[2] - b[2])[0][1];
}

// Lines that only suit an age. The age of the one talked about, or null.
const AGES = [[/[Yy]ears ago|thirty years|I used to|worked there|were for bicycles|My knees|a dog that/, 45], [/teeth in/, 60], [/wouldn't have given|My father planted|a tram|sacked for this/, 40], [/Two years I've|I've always/, 22], [/children|my son|jumper/, 20]];
export const suits = (text, s, x, l) => (!/\b(shift|to work|at work)\b/.test(text) || !!s.post) && (!/\blove\b|^Your mother said/.test(text) || (/love \{(x|him)\}/.test(text) ? !!x && isKin(s, x.id) : !l || l.t.age < 13 || ['spouse', 'child'].includes(s.ties[l.id]?.kind))) && AGES.every(([re, n]) => !re.test(text) || s.t.age >= n) && (!/school with/.test(text) || (x && s.t.age > 24 && Math.abs(x.t.age - s.t.age) < 6));
