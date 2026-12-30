// What a passer-by could see of the state of the district, for the screen to show instead of a report (wiki: game-api, Signs). True, but
// coarse: no causes, no names of who did it, and nothing about what is planned.
import { alive } from './kernel/world.js'; import { NEED } from './kernel/sim.js'; import { homeOf } from './kernel/places.js'; import { has } from './kernel/mods.js';
const MENDED = { turbine: 'power', gauge: 'power', scale: 'depot', dispenser: 'clinic', feeder: 'farm' };
const step = (x, n) => Math.max(0, Math.min(n, Math.ceil(x - 0.05)));

export function makeSigns(w) {
  const hurt = {}, dead = {}, born = {}; // person (for a birth the mother): { n: the part in which it happened, place }
  let n = 0;
  return function look(paid) {
    n++; const L = [], add = (kind, place, level, people = [], fresh = false) => L.push({ kind, place, people, level, fresh }), at = p => w.at?.[p.id]?.place ?? homeOf(w, p), group = (kind, items) => { const G = {}; for (const [p, place, level, fresh] of items) (G[`${place} ${level} ${fresh}`] ??= [place, level, [], fresh])[2].push(p.id); for (const [place, level, ids, fresh] of Object.values(G)) add(kind, place, level, [...new Set(ids)], fresh); };
    const now = w.ev.slice(w.partFrom).filter(e => e.pub), P = id => w.people[id], whom = e => P(e.target ?? e.about), gone = p => p.dead || p.gone;
    for (const e of now) { const p = whom(e); if (!p) continue; const place = e.place ?? at(p);
      if (e.type === 'death') { if (!p.kept) dead[p.id] = { n, place }; } else if (['accident', 'attack', 'crush', 'long-shift'].includes(e.type) || (e.type === 'misreading' && e.dial === 'gauge') || (e.type === 'loudest' && e.faction === 'vigil')) hurt[p.id] = { n, place }; }
    // A death at home is seen when it is known outside: the morning after, or on the day the family is found out.
    for (const p of w.people) if (p.dead && !p.kept) dead[p.id] ??= { n, place: homeOf(w, p) };
    for (const r of w.office ?? []) if (r.seen === 'hurt') hurt[r.person] = { n, place: r.place };
    for (const e of now) if (e.type === 'birth') born[e.about] = { n }; else if (e.type === 'infant-death') delete born[e.about];
    for (const [id, b] of Object.entries(born)) if (n - b.n < 10 && !gone(P(id))) add('birth', homeOf(w, P(id)), b.n === n ? 2 : 1, [+id, ...alive(w).filter(q => q.id !== +id && !q.held && q.household === P(id).household).map(q => q.id)], b.n === n);
    for (const e of now) if (e.type === 'mended') add('mended', MENDED[e.dial] ?? 'power', 1, [e.actor], true);
    const loud = w.ev.slice(w.partFrom).filter(e => e.type === 'speak' && e.pub).map(e => P(e.actor)).filter(p => !gone(p)); if (loud.length) add('loud', 'queue', loud.length > 4 ? 3 : loud.length > 1 ? 2 : 1, loud.map(p => p.id), true);
    if (w.part === 'work') { const S = {}; for (const s of w.today.stays) if (s.part === 'work' && s.doing === 'strike') (S[s.place] ??= []).push(s.person); for (const place in S) { const crew = alive(w).filter(p => p.post === place && !p.held).length, x = S[place].length / Math.max(1, crew); add('strike', place, x > 0.6 ? 3 : x > 0.3 ? 2 : 1, S[place], true); } }
    if (w.crowded && !['morning', 'work'].includes(w.part)) add('crowd', 'square', Math.min(4, w.crowded), [], w.part === 'evening');
    group('arrest', now.filter(e => e.type === 'arrest').map(e => [P(e.target), e.place ?? 'police', 1, true]));
    group('hurt', Object.entries(hurt).filter(([id, h]) => n - h.n < 20 && !gone(P(id))).map(([id, h]) => h.n === n ? [P(id), h.place, 2, true] : [P(id), at(P(id)), 1, false]));
    group('ill', alive(w).filter(p => p.s.illness > 0.38).map(p => [p, at(p), w.at?.[p.id]?.bed ? 2 : 1, false]));
    group('dead', Object.entries(dead).filter(([, d]) => n - d.n < 10).map(([id, d]) => d.n === n ? [P(id), d.place, 2, true] : [P(id), homeOf(w, P(id)), 1, false]));
    add('depot', 'depot', step(w.food / alive(w).reduce((s, p) => s + NEED(p), 0), 5)); add('fuel', 'power', step(5 * w.fuel / 12, 5));
    if (w.power !== undefined) add('power', 'power', has(w, 'city', 'dark') ? 0 : w.power < 0.6 ? 1 : 2);
    if (paid !== null && w.part !== 'morning') add('levy', 'gate', step(4 * paid / w.due, 4), [], w.part === 'work');
    if (w.wrecked !== undefined && w.day - w.wrecked < 3) add('broken', 'power', 1, [], now.some(e => e.type === 'sabotage'));
    for (const place of new Set(now.filter(e => e.type === 'theft' && e.place).map(e => e.place))) add('breakin', place, 1, [], true);
    if (has(w, 'city', 'blight')) add('rot', 'fields', 1, [], now.some(e => e.type === 'rot'));
    return L;
  };
}
