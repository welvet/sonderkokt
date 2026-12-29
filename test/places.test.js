// Where everybody is, and the one-way rule: nothing that happens to the output may change a run.
import test from 'node:test'; import assert from 'node:assert/strict';
import { load } from '../src/load.js'; import { ADMINS } from '../src/admins.js'; import { PLACES, PARTS, route, placesOf } from '../src/map.js';
import { makeWorld, step, stepPart, nextPart, run } from '../src/kernel/sim.js';
const R = await load(), living = w => w.people.filter(p => !p.dead && !p.gone);
// Everything the simulation knows, without what it wrote for the screen.
const state = w => JSON.stringify([w.day, w.food, w.goods, w.condition, w.grip, w.petitions, w.people.map(p => [p.id, p.s, p.t, p.dead, p.gone, p.held, p.stash, p.ties, p.knows, p.diary]), w.ev.map(e => [e.id, e.day, e.part, e.place, e.type, e.actor, e.target])]);

test('the map is one connected graph with links both ways', () => {
  for (const [id, p] of Object.entries(PLACES)) { assert.ok(p.kind && p.name && typeof p.inside === 'boolean', id); for (const [to, min] of Object.entries(p.links)) { assert.ok(min > 0); assert.equal(PLACES[to].links[id], min, `${id} - ${to}`); } }
  const seen = new Set(['square']), todo = ['square']; while (todo.length) for (const n in PLACES[todo.pop()].links) if (!seen.has(n)) { seen.add(n); todo.push(n); }
  assert.equal(seen.size, Object.keys(PLACES).length);
  assert.ok(!PLACES.gate.links.grate && route('gate', 'grate').length > 2, 'the grate is out of sight of the gate');
  const way = route('home:0', 'grate'); assert.equal(way[0], 'home:0'); assert.equal(way.at(-1), 'grate'); for (let i = 1; i < way.length; i++) assert.ok(PLACES[way[i - 1]].links[way[i]]);
});

test('one stay per living person per part, at a real place; prisoners are in the cells; nobody works from a sickbed', () => {
  for (const a in ADMINS) for (const s of ['p1', 'p2', 'p3']) { const w = makeWorld(s, R), known = placesOf(w);
    for (let d = 1; d <= 25; d++) for (const part of PARTS) { assert.equal(nextPart(w), part); const held = new Set(living(w).filter(p => p.held).map(p => p.id)), who = living(w).map(p => p.id); stepPart(w, part === 'morning' ? ADMINS[a] : undefined);
      const at = `${a} ${s} day ${d} ${part}`, stays = w.today.stays.filter(x => x.part === part), by = Object.fromEntries(stays.map(x => [x.person, x])); assert.equal(w.today.day, d);
      assert.deepEqual(stays.map(x => x.person).sort((x, y) => x - y), who, at);
      for (const x of stays) { assert.ok(known[x.place], `${at}: ${x.place}`); assert.equal(typeof x.doing, 'string'); if (held.has(x.person)) assert.equal(x.place, 'cells', at); if (x.doing === 'work') assert.ok(!w.at[x.person].bed, at); assert.deepEqual(x.with, stays.filter(y => y.place === x.place && y !== x).map(y => y.person)); }
      for (const c of stays.filter(x => x.place === 'cells' && !held.has(x.person))) assert.equal(w.people[c.person].post, 'police', `${at}: visits the cells`);
      for (const c of w.today.scenes.filter(x => x.part === part)) { assert.ok(c.kind && c.people.length && c.weight >= 2 && c.weight <= 5, at); for (const id of c.people) assert.equal(by[id].place, c.place, `${at}: ${c.kind}`); if (c.event !== null) assert.ok(w.ev[c.event]); } } }
});

test('what happens to the output changes nothing, and a paused day is the same day', () => {
  for (const a of ['steady', 'squeeze']) { const A = makeWorld('one-way', R), B = makeWorld('one-way', R), C = makeWorld('one-way', R);
    for (let d = 0; d < 20; d++) { step(A, ADMINS[a]);
      stepPart(B, ADMINS[a]); JSON.stringify(B.today); while (nextPart(B) !== 'morning') stepPart(B);
      stepPart(C, ADMINS[a]); while (nextPart(C) !== 'morning') { for (const s of C.today.stays) { s.place = 'square'; s.with = []; } C.today.scenes.length = 0; if (d % 2) C.today = undefined; stepPart(C); } }
    assert.equal(state(A), state(B)); assert.equal(state(A), state(C)); }
});

test('orders in the middle of a day work, and the same orders at the same time give the same run', () => {
  const play = (orders, days = 12) => { const w = makeWorld('orders', R); for (let d = 0; d < days; d++) for (const part of PARTS) stepPart(w, part === 'morning' ? ADMINS.steady : orders(w, part)); return w; };
  const f = (w, part) => part === 'evening' && w.day === 5 ? { arrest: [living(w).find(p => p.post === 'farm' && !p.held).id] } : part === 'night' && w.day === 7 ? { release: w.people.filter(p => p.held).map(p => p.id) } : undefined;
  const A = play(f), B = play(f); assert.equal(state(A), state(B)); assert.notEqual(state(A), state(play(() => undefined)));
  const e = A.ev.find(e => e.type === 'arrest' && e.day === 5 && e.part === 'evening'); assert.ok(e); assert.ok(e.place);
  assert.equal(state(play(() => ({}))), state(play(() => undefined)), 'empty orders are no orders');
});

test('people learn what they saw from having been there, or from living or working beside the one who did it', () => {
  let n = 0; for (const s of ['s1', 's2']) { const w = makeWorld(s, R), at = {}; for (let d = 0; d < 20; d++) { step(w, ADMINS.squeeze); for (const x of w.today.stays) (at[`${w.day}-${x.part}`] ??= {})[x.person] = x.place; }
    for (const e of w.ev.filter(e => e.type === 'theft' && e.by === 'core/steal')) for (const q of w.people) for (const k of q.knows) if (k.ev === e.id && k.from === null && k.actor === e.actor) { n++;
      const near = Object.keys(at).filter(t => { const day = +t.split('-')[0]; return day >= e.day && day <= e.day + 1 && at[t][q.id] !== undefined && at[t][q.id] === at[t][e.actor]; }); assert.ok(near.length, `${s}: person ${q.id} saw event ${e.id} without having been near`); } }
  assert.ok(n > 10, `only ${n} saw anything`);
});

test('whoever works out who did it says what they had to go on, and so does whoever tells', () => {
  let bare = 0, clue = 0; for (let i = 0; i < 6; i++) for (const p of run('clue' + i, 30, ADMINS.squeeze, R).people) for (const d of p.diary) { if (d.by !== 'kernel' || !/worked out that it was/.test(d.text)) continue; if (/ had .*, and worked out/.test(d.text)) clue++; else bare++; assert.ok(!/undefined|home:|yard:/.test(d.text), d.text); }
  assert.ok(clue > 0); assert.equal(bare, 0);
});
