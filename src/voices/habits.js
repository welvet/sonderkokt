// A way of speaking that lasts for a whole run: a word somebody always starts or ends with, or the sort of line they pick.
const STATES = /^(I|He|She|It|They|We|There|That|You|I've|I'm|It's|They've|There's|We've|He's|She's|That's|You've)\b/;
const lastOf = t => t.split(/(?<=[.?!]) /).at(-1), states = t => /[^.]\.$/.test(t) && STATES.test(lastOf(t)) && lastOf(t).split(' ').length > 2;
const end = (t, x) => t.replace(/\.$/, `, ${x}.`), old = p => p.t.age > 55, name = (t, l, call) => call && !t.includes(call);
export const HABITS = {
  sorry: { who: p => p.t.bold < 0.4, say: t => `Sorry. ${t}` },
  listen: { who: p => p.t.bold > 0.6 || p.t.volatile > 0.65, say: t => `Listen. ${t}` },
  look: { who: p => p.t.ambition > 0.55, say: t => `Look. ${t}` },
  well: { who: p => p.t.age > 45, say: t => `Well. ${t}` },
  love: { who: p => p.t.age > 40 && p.t.compassion > 0.45, say: (t, l, p) => l && l.t.age < p.t.age && /[^.]\.$/.test(t) && !/\b(I|love)\b/.test(lastOf(t)) ? end(t, 'love') : null },
  mind: { who: old, say: t => states(t) ? end(t, 'mind') : null },
  suppose: { who: p => p.t.bold < 0.5 && p.t.age > 18, say: t => states(t) ? end(t, 'I suppose') : null },
  eh: { who: p => p.t.age > 25 && p.t.bold > 0.45, say: t => states(t) ? t.replace(/\.$/, ', eh?') : null },
  honest: { who: p => p.t.scruple < 0.45, say: t => states(t) ? `${t} Honest.` : null },
  name: { who: p => p.t.compassion > 0.5, say: (t, l, p, call) => name(t, l, call) ? `${call}. ${t}` : null },
  short: { who: p => p.t.solitary > 0.5 || p.t.guarded > 0.6 || p.t.bold < 0.35, like: t => t.length < 30 ? 0.5 : -0.2 },
  asks: { who: p => p.t.conform < 0.5, like: t => t.includes('?') ? 0.5 : 0 },
};
// The rarest habit that suits them, so that the people we follow differ.
export function habitOf(p, taken, r) {
  if (p.t.age <= 14) return null; const n = {}; for (const h of Object.values(taken)) if (h) n[h] = (n[h] ?? 0) + 1;
  return Object.keys(HABITS).filter(k => HABITS[k].who(p)).map(k => [(n[k] ?? 0) * 2 + r() + (HABITS[k].like ? 0.7 : 0), k]).sort((a, b) => a[0] - b[0])[0]?.[1] ?? null;
}
// In a bad moment nobody has a manner.
export const PLAIN = /^(arrest\.(police|taken)|accident|attack|death\.here|release$|doorstep|petition\.child|childbread|last\.|shortage|arrest\.first|death|inform)/;

// Lines that only suit an age. The age of the one talked about, or null.
const AGES = [[/[Yy]ears ago|thirty years|I used to|worked there|were for bicycles|My knees|a dog that/, 45], [/teeth in/, 60], [/wouldn't have given|My father planted|a tram|sacked for this/, 40], [/Two years I've|I've always/, 22], [/children|my son|jumper/, 20]];
export const suits = (text, s, x, l) => (!/\blove\b|^Your mother said/.test(text) || !l || l.t.age < 13 || ['spouse', 'child'].includes(s.ties[l.id]?.kind)) && AGES.every(([re, n]) => !re.test(text) || s.t.age >= n) && (!/school with/.test(text) || (x && s.t.age > 24 && Math.abs(x.t.age - s.t.age) < 6));
