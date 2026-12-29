import { free } from './kernel/world.js';
import { stream } from './kernel/rng.js';
// Stand-ins for the player. They only see what a player would: the police file, not the truth.
const files = (w, min) => free(w).filter(p => p.t.age >= 15 && p.s.file > min).sort((a, b) => b.s.file - a.s.file).map(p => p.id);
const heldOver = (w, n) => w.people.filter(p => p.held && w.day - p.held.since >= n).map(p => p.id);
export const ADMINS = {
  soft: w => ({ ration: 1, grant: () => true, release: heldOver(w, 1) }),
  steady: w => ({ ration: w.bookFood < 95 ? 0.85 : 1, arrest: w.day % 2 ? files(w, 0.5).slice(0, 1) : [], release: heldOver(w, 4), grant: (w, e) => stream(w.seed, e.id, 'g')() < 0.5 }),
  harsh: w => ({ ration: w.day < 4 ? 1 : 0.68, searches: true, arrest: files(w, 0.42).slice(0, 2), release: heldOver(w, 9), grant: () => false, claim: w.day % 5 === 0 ? 1 : 0 }),
  squeeze: w => ({ ration: w.day < 5 ? 1 : w.day < 15 ? 0.47 : w.day < 22 ? 0.75 : 1, searches: w.day > 8, arrest: files(w, 0.42).slice(0, 1), release: heldOver(w, 5), grant: (w, e) => stream(w.seed, e.id, 'g')() < 0.3, claim: [8, 15, 23].includes(w.day) ? 1 : 0 }),
};
// The same four, and two more, playing through game.js: they read told() and nothing else. Call one before every play().
const LISTED = ['red', 'amber'], suspects = (t, n, colours) => t.people.filter(p => p.status === 'free' && p.age > 15 && colours.includes(p.file)).sort((a, b) => LISTED.indexOf(a.file) - LISTED.indexOf(b.file) || b.signs.length - a.signs.length || a.id - b.id).slice(0, n);
const since = new WeakMap(), longHeld = (g, t, n) => { const m = since.get(g) ?? since.set(g, {}).get(g); for (const p of t.people) if (p.status !== 'in custody') delete m[p.id]; else m[p.id] ??= t.day; return t.people.filter(p => p.id in m && t.day - m[p.id] >= n); };
function player(rule, choice) { return g => { const t = g.told(); for (const u of t.urgent) if (!u.answer) g.answer(u.id, choice[u.kind] ?? u.silent); if (t.next.part !== 'morning') return; for (const o of rule(g, t, t.next.day)) g.order(o); }; }
const all = (t, f) => t.petitions.map(p => ({ type: 'petition', id: p.id, yes: f(p) })), out = L => L.map(p => ({ type: 'release', person: p.id })), take = L => L.map(p => ({ type: 'arrest', person: p.id })), food = t => t.numbers.find(n => n.key === 'food').value;
export const PLAYERS = {
  soft: player((g, t) => [{ type: 'ration', to: 'full' }, ...all(t, () => true), ...out(longHeld(g, t, 1))], { thief: 'free', strike: 'bread', crowd: 'young', boiler: 'shut', bag: 'leave', list: 'none' }),
  steady: player((g, t, d) => [{ type: 'ration', to: food(t) < 95 ? 'short' : 'full' }, ...(d % 2 ? take(suspects(t, 1, ['red'])) : []), ...out(longHeld(g, t, 4)), ...all(t, p => p.id % 2 === 0)], { thief: 'shame', strike: 'bread', crowd: 'equal', boiler: 'hold', bag: 'talk' }),
  harsh: player((g, t, d) => [{ type: 'ration', to: d < 4 ? 'full' : 'thin' }, { type: 'patrols', on: true }, ...take(suspects(t, 2, LISTED)), ...out(longHeld(g, t, 9)), ...all(t, () => false), ...(d % 5 ? [] : [{ type: 'announce' }])], { strike: 'guards', crowd: 'posts', boiler: 'hold' }),
  squeeze: player((g, t, d) => [{ type: 'ration', to: d < 5 ? 'full' : d < 15 ? 'half' : d < 22 ? 'thin' : 'full' }, ...(d > 8 ? [{ type: 'patrols', on: true }] : []), ...take(suspects(t, 1, LISTED)), ...out(longHeld(g, t, 5)), ...all(t, p => p.id % 3 === 0), ...([8, 15, 23].includes(d) ? [{ type: 'announce' }] : [])], { strike: 'guards', crowd: 'posts' }),
  nothing: () => {},
  random: g => { const t = g.told(), r = stream(g.seed, t.next.day, t.next.part, 'random player'), any = a => a[Math.floor(r() * a.length)], who = () => any(t.people).id; for (const u of t.urgent) if (r() < 0.7) g.answer(u.id, any(u.options).id);
    for (let i = 0; i < 2; i++) if (r() < 0.45) g.order(any([{ type: 'ration', to: any(['full', 'short', 'thin', 'half']) }, { type: 'levy', to: any(['all', 'half', 'none']) }, { type: 'announce' }, { type: 'patrols', on: r() < 0.5 }, { type: 'close', place: any(['hall', 'square', 'clinic', 'grate']) }, { type: 'open', place: any(['hall', 'square', 'clinic', 'grate']) },
      { type: 'question', person: who() }, { type: 'arrest', person: who() }, { type: 'release', person: any(t.people.filter(p => p.status === 'in custody'))?.id ?? 0 }, { type: 'search', home: any(t.people).home }, { type: 'move', person: who(), post: any(['farm', 'workshop', 'power', 'depot', 'kitchen', 'clinic', 'police']) }, { type: 'medicine', person: who() }, ...t.petitions.map(p => ({ type: 'petition', id: p.id, yes: r() < 0.5 }))])); },
};
