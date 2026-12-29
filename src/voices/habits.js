// What somebody comes back to, for a whole run: not a word stuck to their lines, but the sort of line they pick when there is a choice.
export const HABITS = {
  short: { who: p => p.t.solitary > 0.5 || p.t.guarded > 0.6 || p.t.bold < 0.35, like: t => t.length < 28 ? 0.7 : t.length > 42 ? -0.4 : 0 },
  asks: { who: p => p.t.conform < 0.5, like: t => t.includes('?') ? 0.7 : 0 },
  tells: { who: p => p.t.bold > 0.55 || p.t.volatile > 0.65, like: t => /^(Don't|Take|Give|Put|Leave|Look|Go|Say|Tell|Sit|Eat|Ask|Hold|Drink|Open|Shut|Come|Watch|Stop)\b/.test(t) ? 0.8 : 0 },
  counts: { who: p => p.t.ambition > 0.5 || p.t.scruple > 0.6, like: t => /\b(one|two|three|four|five|six|seven|eight|nine|ten|twice|forty|half|count\w*|weigh\w*|gram|minutes)\b/i.test(t) ? 0.8 : 0 },
  table: { who: p => p.t.greed > 0.45 || p.s.hunger > 0.4, like: t => /\b(bread|loaf|loaves|soup|slices?|eat\w*|tea|supper|flour|spoon|potatoes|crust|tin)\b/i.test(t) ? 0.7 : 0 },
  clothes: { who: p => p.t.compassion > 0.5, like: t => /\b(coat|boots?|shoes?|scarf|shirt|socks?|gloves?|jumper|sleeve|button|blanket|hat)\b/i.test(t) ? 0.7 : 0 },
  house: { who: p => p.t.age > 45, like: t => /\b(door|stairs?|lamp|window|stove|chair|key|bed|step|floor|drawer)\b/i.test(t) ? 0.7 : 0 },
};
// The rarest that suits them, so that the people we follow differ.
export function habitOf(p, taken, r) {
  if (p.t.age <= 14) return null; const n = {}; for (const h of Object.values(taken)) if (h) n[h] = (n[h] ?? 0) + 1;
  return Object.keys(HABITS).filter(k => HABITS[k].who(p)).map(k => [(n[k] ?? 0) * 2 + r(), k]).sort((a, b) => a[0] - b[0])[0]?.[1] ?? null;
}

// Lines that only suit an age. The age of the one talked about, or null.
const AGES = [[/[Yy]ears ago|thirty years|I used to|worked there|were for bicycles|My knees|a dog that/, 45], [/teeth in/, 60], [/wouldn't have given|My father planted|a tram|sacked for this/, 40], [/Two years I've|I've always/, 22], [/children|my son|jumper/, 20]];
export const suits = (text, s, x, l) => (!/\blove\b|^Your mother said/.test(text) || !l || l.t.age < 13 || ['spouse', 'child'].includes(s.ties[l.id]?.kind)) && AGES.every(([re, n]) => !re.test(text) || s.t.age >= n) && (!/school with/.test(text) || (x && s.t.age > 24 && Math.abs(x.t.age - s.t.age) < 6));
