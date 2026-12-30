// Which ask comes when. Two to four a day with those of the kernel, one at a time, at least one while people are at work or in the queue,
// and one about a machine in the first days.
// Now and then nobody comes all day.
import { book, keep, next, seat, P, here, stream } from './_ask.js';
const CHANCE = { morning: 0.95, work: 1, evening: 1, night: 0.3 }, NEXT = { morning: 'work', work: 'evening', evening: 'night', night: 'sleep' }, STILL = 0.06;
export default [
  { kind: 'deal', id: 'deal', run(w, r) {
    const S = book(w), c = CHANCE[w.part]; if (!c) return null; if (S.day !== w.day) Object.assign(S, { day: w.day, today: 0, clock: 0 });
    // An answer can bring somebody back days later: rules with 'after' (back.js).
    for (; (S.read ?? 0) < S.log.length; S.read = (S.read ?? 0) + 1) { const l = S.log[S.read ?? 0]; for (const d of Object.values(w.rules.asks)) if (d.after?.[l.kind]?.includes(l.option)) next(w, l, d.id, d.after.days + l.ev % 3, { a: l.people[0], b: l.people[1], c: l.people[2], was: l.option }); }
    const own = w.urgent.last === w.day ? w.urgent.today : 0; if (S.today + own >= 4 || (w.day > 5 && stream(w.seed, w.day, 'still')() < STILL)) return null;
    const again = (d, u) => u.people.some(p => !p.rank && S.had?.[d.id]?.includes(p.id)); // nobody comes twice with the same thing
    // Where a death is being hidden nobody comes to the office, and nobody is counted.
    const make = (d, data) => { const u = d.raise(w, r, data); return u && here(u.who ?? u.people[0]) && !u.people.some(p => w.people.some(q => q.kept && q.household === p.household)) ? u : null; };
    const take = (d, u) => { d.start?.(w, u); S.n[d.id] = (S.n[d.id] ?? 0) + 1; S.last[d.id] = w.day; ((S.had ??= {})[d.id] ??= []).push(...u.people.map(p => p.id)); for (const p of u.people) S.who[p.id] = w.day; S.today++; if (d.machine) S.machine = w.day; if (w.part === 'work' || w.part === 'evening') S.clock++;
      return { until: NEXT[w.part], place: u.place ?? seat(w, u.people[0]), ...u, kind: d.id, soon: !!d.soon, options: u.options.map(([id, text]) => [id, text.replace(/\.$/, '')]), people: u.people.map(p => p.id) }; };
    const early = d => w.part !== 'evening' && d.parts.includes('evening'); // there are fewer for the evening, so they are kept for it
    // Whoever has waited since an earlier answer comes first.
    for (const x of [...S.next]) { if (x.day > w.day) continue; const d = w.rules.asks[x.kind], P_ = Object.values(x.data).filter(Number.isInteger).map(id => P(w, id)); if (w.day > x.day + 12 || P_.some(p => p.dead || p.gone) || (S.n[d.id] ?? 0) >= d.max) { S.next.splice(S.next.indexOf(x), 1); continue; }
      if (!d.parts.includes(w.part) || (early(d) && w.day === x.day) || w.day - (S.last[d.id] ?? -99) < d.gap || P_.some(p => p.held)) continue; const u = make(d, x.data); if (!u) continue; S.next.splice(S.next.indexOf(x), 1); return take(d, u); }
    if (w.day > 1 && r() > (w.part === 'evening' && !S.clock && !own ? 1 : c)) return null;
    const fit = Object.values(w.rules.asks).filter(d => !d.follows && d.parts.includes(w.part) && w.day >= d.from && w.day <= d.to && (S.n[d.id] ?? 0) < d.max && w.day - (S.last[d.id] ?? -99) >= d.gap);
    // In a drawn order, the likelier ones rather early. In the first days a machine first, until there has been one.
    const pool = fit.map(d => [d, (d.weight ?? 1) * (S.n[d.id] ? 0.3 : 1) * (w.day < 4 && d.to < 12 ? 2.5 : 1) * (early(d) ? 0.35 : 1)]), row = [], first = d => d.machine && w.day > 2 && w.day < 6 && !S.machine;
    while (pool.length) { let x = r() * pool.reduce((s, [, c]) => s + c, 0), i = 0; while (i < pool.length - 1 && (x -= pool[i][1]) > 0) i++; row.push(pool.splice(i, 1)[0][0]); } row.unshift(...row.filter(first));
    // Not the same faces two days running, if it can be helped.
    for (const strict of [true, false]) for (const d of row) { const u = make(d); if (u && !again(d, u) && !(strict && u.people.some((p, i) => w.day - (S.who[p.id] ?? -99) < (i || !p.rank ? 5 : 2)))) return take(d, u); }
    return null;
  } },
  // What comes of an answer days later.
  ...['morning', 'work', 'evening', 'night'].map(phase => ({ kind: 'hook', id: `later-${phase}`, phase, run(w, r) {
    if (!w.asks) return; const S = w.asks; keep(w); for (const x of S.due.filter(x => x.part === phase && x.day <= w.day)) { const L = ['a', 'b', 'c'].map(k => x[k]).filter(Number.isInteger).map(id => P(w, id));
      if (L.some(p => p.held) && w.day < x.day + 4) continue; S.due.splice(S.due.indexOf(x), 1); if (L.some(p => !here(p))) continue; w.rules.asks[x.kind].later[x.key](w, x, r, ...L); }
  } })),
];
