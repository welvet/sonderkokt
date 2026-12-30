// Shared by all asks: who can be asked, what an answer leaves behind, and what comes of it days later (wiki: contracts, "the district asks").
import { P, free, alive, tie, kin, clamp, push, event, say, bring, whereIs, homeOf, canBe, he, his, him, Cap, call } from '../../api.js';
export * from '../../api.js';
export const book = w => w.asks ??= { log: [], due: [], next: [], n: {}, last: {}, who: {}, day: 0, today: 0, clock: 0 };
export const adult = p => p.t.age >= 16, child = p => p.t.age < 14, up = (w, p) => !w.at?.[p.id]?.bed;
export const warm = (p, q) => p.ties[q.id]?.warmth ?? 0, isKin = (p, q) => !!p.ties[q.id] && kin(p.ties[q.id]);
export const bump = (p, q, d) => { const t = tie(p, q.id); t.warmth = clamp(t.warmth + d, -1, 1); }, both = (p, q, d) => { bump(p, q, d); bump(q, p, d); };
export const crew = (w, post) => free(w).filter(p => p.post === post), boss = (w, post) => { const c = crew(w, post); return c.find(p => p.rank) ?? c[0] ?? null; };
export const house = (w, p) => alive(w).filter(q => q.household === p.household && !q.held), flat = p => p.household;
// Highest first, the lower id if equal, so that a run is always the same.
export const most = (a, f) => a.map(x => [x, f(x)]).sort((x, y) => y[1] - x[1] || x[0].id - y[0].id)[0]?.[0] ?? null;
export const any = (r, a) => a.length ? a[Math.floor(r() * a.length)] : null, words = ['no', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve'];
export const all = (L, key, d, ev) => { for (const p of L) push(p, key, d, ev); };
// Bread out of the depot, for a household, as far as there is any.
export const loaf = (w, p, n = 1) => { const x = Math.min(n, Math.max(0, w.food)); w.food -= x; w.bookFood = Math.max(0, w.bookFood - x); p.stash += x; };
export const takes = (w, p, n) => { for (const q of [p, ...house(w, p)]) { const x = Math.min(q.stash, n); q.stash -= x; n -= x; } return n; };
// Where somebody is, as far as the office may know: the grate is not named before the player has heard of it, so whoever is there is looked for at home.
export const seat = (w, p) => { const x = whereIs(w, p); return x === 'grate' ? homeOf(w, p) : x; };
export const here = p => !p.dead && !p.gone && !p.held;

// words: who is who for src/voices/asks.js (wiki: asks-words), or null if its words do not fit; own: options that keep the text given here.
// An ask. parts: at the end of which parts of the day it may come up. from, to: days. max: a run. gap: days between two. later: what comes of it.
export const ask = (id, d) => ({ kind: 'ask', id: `ask-${id}`, parts: ['morning', 'work', 'evening'], from: 1, to: 30, max: 2, gap: 8, ...d });
// After these answers one sees at first only the scene. The sentence comes when something has come of it.
const LATE = new Set(['queue-old fetch', 'near stay', 'near days', 'new-hand teach', 'noise let', 'noise early', 'last-loaf half', 'old-hand stay', 'old-hand half', 'room leave', 'coal boiler', 'double no', 'double hour', 'asleep sleep', 'count middle', 'count quota', 'seed half', 'late let', 'apart together', 'gauge gauge', 'gauge night', 'slip slip', 'scale scale', 'scale more', 'belt wait', 'pills printed', 'pills nurse', 'coat lots', 'saw not', 'lamp depot', 'lamp both', 'hall no', 'names hall', 'window let', 'stash nothing', 'debt wait', 'coat-back kept', 'coat-back lend', 'teach no', 'teach sunday', 'bed floor', 'note day', 'note sign', 'cough stay', 'cough paid', 'cell-visit no', 'cell-visit parcel', 'swap-back month', 'swap-back stay', 'owes stop', 'gift return', 'again word']);
// What came of it, for the screen: one plain sentence, and first of all a scene with these people at that place. Days later the scene is made
// here; right after the answer done() has made it. act: the name of the scene, or an event that is there already.
export const came = (w, u, text, people, place = null, act = null) => {
  if (!u.key && LATE.has(`${u.kind.slice(4)} ${u.o}`)) return;
  let at = act?.place ?? null; if (u.key && !act?.id) { at = place ?? seat(w, people[0]); for (const p of people.slice(1)) bring(w, p, at); bring(w, people[0], at);
    const e = event(w, `ask-${act ?? (people.length > 1 ? 'talk' : 'alone')}`, { actor: people[0].id, target: people[1]?.id, about: people[0].id, place: at, pub: true, causes: [u.ev], label: 'what came of it', did: () => '', asks: u.kind, came: u.key }); at = e.place; }
  (w.came ??= []).push({ ask: u.id, kind: u.kind, day: w.day, place: [at, place].find(x => x && x !== 'grate') ?? seat(w, people[0]), person: people[0].id, people: people.map(p => p.id), text }); };
// An answer is carried out before the orders of the part. Whoever is seen in its scene can still be called away, to be questioned or to
// strike; everybody else is held there again by keep(), the first thing the pack does once orders and shifts are given. In the evening and at night so much happens before that,
// that they stay held from the start.
const loose = (w, L, f) => { const F = L.filter(p => p && w.at?.[p.id] && !w.at[p.id].pin), x = f(), S = book(w); S.spots = (S.spots ?? []).filter(s => s.day === w.day && s.part === w.part); for (const p of F) if (w.at[p.id].pin) { if (['morning', 'work'].includes(w.part)) w.at[p.id].pin = false; S.spots.push({ id: p.id, place: w.at[p.id].place, day: w.day, part: w.part }); } return x; };
export const keep = w => { const S = w.asks; for (const { id, place, day, part } of S.spots ?? []) { const s = w.at?.[id]; if (!s || day !== w.day || part !== w.part || w.ev.some(e => e.type === 'questioned' && e.target === id && e.day === day && e.part === part)) continue; if (s.place === place) s.pin = true; else if (['work', 'idle'].includes(s.doing)) { s.pin = false; if (!bring(w, P(w, id), place)) s.pin = true; } } S.spots = []; };
// The answer is given. act names the scene (game.js, SCENES); the event is 'ask-' and that name. Whoever is in it comes to the place, if they can. thing: how the people themselves would call the matter.
export const done = (w, u, o, x) => loose(w, [...(x.cast ?? []), ...(x.helped ?? []), ...(x.cost ?? [])], () => settle(w, u, o, x));
function settle(w, u, o, { act = 'talk', place, helped = [], cost = [], label, thing = null, cast = [] }) {
  u.o = o; const who = [...new Set([...cast, ...helped, ...cost])].filter(p => here(p)), at = place ?? (who[0] ? seat(w, who[0]) : null), [a, b] = who.filter(p => canBe(w, p, at));
  const e = event(w, `ask-${act}`, { actor: a?.id, target: b?.id, about: a?.id, place: at ?? undefined, pub: true, label, did: () => '', asks: u.kind, option: o, helped: helped.map(p => p.id), cost: cost.map(p => p.id) });
  for (const p of who.slice(2, 6)) bring(w, p, at);
  for (const p of helped) { push(p, 'trust', 0.12, e.id); push(p, 'grievance', -0.06, e.id); push(p, 'hope', 0.08, e.id); }
  for (const p of cost) { push(p, 'trust', -0.12, e.id); push(p, 'grievance', 0.06 * (0.3 + 0.7 * p.s.blame), e.id); push(p, 'anger', 0.08, e.id); }
  const S = book(w); S.log.push({ id: u.id, kind: u.kind, people: u.people, day: w.day, option: o, ev: e.id, helped: helped.map(p => p.id), cost: cost.map(p => p.id) });
  // Some of them come back about it themselves (again.js).
  if (thing) { const d = 4 + (e.id % 5), g = helped.find(p => adult(p) && p.t.compassion > 0.5), c = cost.find(p => adult(p) && p.t.bold > 0.4); if (e.id % 3 === 0 && g) next(w, u, 'ask-gift', d, { p: g.id, thing }); else if (e.id % 3 === 1 && c) next(w, u, 'ask-again', d, { p: c.id, thing }); }
  return e;
}
// Another request that follows from this one, and something that simply happens. Both wait for the people in it, and lapse if one is dead or gone.
export const next = (w, u, kind, days, data) => { if (book(w).next.filter(x => x.kind === kind).length < 2) book(w).next.push({ kind, day: w.day + days, from: u.id, data }); };
export const later = (w, u, e, days, key, o = {}, part = 'evening') => { book(w).due.push({ day: Math.min(w.day + days, Math.max(w.day + 1, 30)), part, id: u.id, kind: u.kind, key, ev: e.id, ...o }); };
export { P, he, his, him, Cap, call };
