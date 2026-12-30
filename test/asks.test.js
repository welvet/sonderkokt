// The district asks (src/rules/asks, wiki: contracts). A month through game.js, answered at random, and what the player gets of it.
import test from 'node:test'; import assert from 'node:assert/strict';
import { newGame, restore, SCENES } from '../src/game.js'; import { PLAYERS } from '../src/admins.js'; import { stream } from '../src/kernel/rng.js'; import { PLACES } from '../src/map.js'; import { load } from '../src/load.js'; import { makeVoices } from '../src/voices/index.js'; import { ASKS as WORDS } from '../src/voices/asks.js';
const J = JSON.stringify, R = await load(), ASKS = Object.values(R.asks), MACHINES = ['ask-gauge', 'ask-slip', 'ask-scale', 'ask-belt', 'ask-pills'], N = 8;
const answer = (g, r) => { for (const u of g.told().urgent) if (u.kind.startsWith('ask-') && r() < 0.85) g.answer(u.id, u.options[Math.floor(r() * u.options.length)].id); };
const months = Array.from({ length: N }, (_, i) => { let W; const g = newGame('asks' + i, { voices: w => { W = w; return null; } }), r = stream('answers', i), parts = []; let p; do { PLAYERS[i % 2 ? 'soft' : 'steady'](g); answer(g, r); p = g.play(); parts.push(p); } while (!p.over); return { W, parts, days: parts.at(-1).day }; });
const urgent = months.flatMap(m => m.parts.flatMap(p => p.urgent.map(u => ({ ...u, p, m })))), asks = urgent.filter(u => u.kind.startsWith('ask-')), came = months.flatMap(m => m.parts.flatMap(p => p.came.map(c => ({ ...c, p, m })))), days = months.reduce((s, m) => s + m.days, 0);

test('there are many kinds, and none comes more than twice a run', () => {
  assert.ok(ASKS.length >= 25, `${ASKS.length}`); assert.ok(ASKS.every(d => d.max <= 2 && d.parts.length)); assert.ok(new Set(asks.map(u => u.kind)).size >= 30);
  for (const m of months) { const n = {}; for (const p of m.parts) for (const u of p.urgent) if (u.kind.startsWith('ask-')) n[u.kind] = (n[u.kind] ?? 0) + 1; for (const k in n) assert.ok(n[k] <= 2, `${k}: ${n[k]}`); }
  for (const m of months) { const last = {}; for (const p of m.parts) for (const u of p.urgent) if (u.kind.startsWith('ask-')) { assert.ok(!(u.day - last[u.kind] < 8), `${u.kind} on day ${last[u.kind]} and ${u.day}`); last[u.kind] = u.day; } }
  for (const m of months) for (const part of ['morning', 'work', 'evening']) assert.ok(m.parts.some(p => p.day === 1 && p.part === part && p.urgent.length), `nobody asks on day 1, ${part}`);
});
test('two to four decisions a day, from the first day, one at a time, nearly always one while people work or queue', () => {
  let still = 0, clock = 0; for (const m of months) for (let d = 1; d <= m.days; d++) { const U = m.parts.filter(p => p.day === d); for (const p of U) assert.ok(p.urgent.length <= 1); const n = U.reduce((s, p) => s + p.urgent.length, 0); assert.ok(n <= 4); if (!n) still++; if (U.some(p => ['work', 'evening'].includes(p.part) && p.urgent.length)) clock++; }
  const first = urgent.filter(u => u.day < 4).length / (3 * N); assert.ok(urgent.length / days >= 2.5, `${urgent.length / days} a day`); assert.ok(first >= 2.8, `${first} on the first days`); assert.ok(still / days < 0.1, `${still} still days of ${days}`); assert.ok(clock / days > 0.9, `${clock} of ${days}`);
  assert.ok(asks.filter(u => u.soon).length <= 0.2 * asks.length);
  const early = months.filter(m => m.parts.some(p => p.day < 5 && p.urgent.some(u => MACHINES.includes(u.kind)))).length; assert.ok(early >= N - 1, `a machine in the first four days in ${early} of ${N}`);
});
test('every ask names whom it is about, and every answer is one short line', () => {
  for (const u of asks) { assert.ok(u.people.length && u.people.includes(u.line.who), J(u.line)); assert.ok(PLACES[u.place]); assert.ok(u.options.length === 3 && u.options.some(o => o.id === u.silent), u.kind); for (const t of [u.line.text, ...u.options.map(o => o.text)]) { assert.ok(t.length <= 100 && !/undefined|NaN|null|\[obj|  /.test(t), t); assert.doesNotMatch(t, /capital|machine is|nderkokt/i); } }
  for (const c of came) { assert.ok(c.text.length <= 100 && !/undefined|NaN|null|\[obj|  /.test(c.text), c.text); assert.match(c.text, /^["A-Z].*\.$/); assert.ok(PLACES[c.place], J(c)); }
});
test('most answers come back to the player, many only after days, and mostly as a scene on the map', () => {
  const at = {}; for (const u of asks) at[`${u.m.W.seed} ${u.id}`] = u; const got = {}; for (const c of came) { const k = `${c.m.W.seed} ${c.ask}`; assert.ok(at[k], k); (got[k] ??= []).push(c.day - at[k].day); }
  const n = Object.keys(got).length, only = Object.values(got).filter(L => Math.min(...L) > 1).length, seen = came.filter(c => c.p.scenes.some(s => s.place === c.place && SCENES.includes(s.kind) && s.people.some(x => c.people.includes(x)))).length;
  console.log(`${n} of ${asks.length} answers with a consequence, ${only} of them first after days, ${seen} of ${came.length} as a scene`); assert.ok(n >= 0.66 * asks.length, `${n} of ${asks.length}`); assert.ok(only >= 0.2 * n, `${only} of ${n} only after days`); assert.ok(seen >= 0.9 * came.length, `${seen} of ${came.length} can be seen`);
});
test('an answer helps somebody or costs somebody, by name, and both are remembered', () => {
  for (const { W } of months) { assert.ok(W.asks.log.length > 25); for (const l of W.asks.log) { const e = W.ev[l.ev]; assert.ok(l.helped.length + l.cost.length, l.kind); assert.equal(e.asks, l.kind); assert.ok(e.label && e.pub); } }
});
test('machine and person are each right about half the time, whatever the kind', () => {
  const d = Object.fromEntries(MACHINES.map(k => [k, [0, 0]])); for (let i = 0; i < 60; i++) { const w = months[i % N].W; for (const k of MACHINES) { const u = R.asks[k].raise(w, stream('half', i, k)); if (u) d[k][+u.data.bad]++; } }
  for (const k of MACHINES) { const [a, b] = d[k]; if (a + b > 30) assert.ok(a / (a + b) > 0.3 && a / (a + b) < 0.7, `${k}: ${a} ${b}`); }
});
test('nobody hidden dead, and nobody of that home, is asked about', () => {
  let kept = 0; for (let i = 0; i < 4; i++) { let W; const g = newGame('kept' + i, { voices: w => { W = w; return null; } }); let p; do { PLAYERS.squeeze(g); p = g.play(); const H = new Set(W.people.filter(q => q.kept).map(q => q.household)); kept += H.size; for (const u of p.urgent) if (u.kind.startsWith('ask-')) assert.ok(!u.people.some(id => H.has(W.people[id].household)), u.line.text); } while (!p.over); }
  assert.ok(kept > 0);
});
test('a saved month brings the same asks again', () => {
  const g = newGame('asks-save'), r = stream('answers', 'save'); for (let i = 0; i < 50; i++) { answer(g, r); g.play(); } const h = restore(JSON.parse(J(g.save()))); assert.equal(J(h.told()), J(g.told())); for (let i = 0; i < 10; i++) assert.equal(J(h.play()), J(g.play()));
});
test('people are asked about in the words of the people wherever there are any, and the names are theirs', () => {
  for (let i = 0; i < 2; i++) { let W; const g = newGame('who' + i, { voices: (w, o) => { W = w; return makeVoices(w, o); } }), r = stream('answers', 'who', i); let p; do { answer(g, r); p = g.play(); for (const v of p.urgent) if (v.kind.startsWith('ask-')) { const u = W.urgent.open.find(x => x.id === v.id), ok = [...v.people, u.words?.x, u.words?.y].filter(Number.isInteger).map(id => W.people[id].name); if (WORDS[v.kind.slice(4)]) assert.ok(u.words, `${v.kind}: plain words`);
    for (const t of [v.line.text, ...v.options.map(o => o.text)]) for (const q of W.people) if (new RegExp(`\\b${q.name}\\b`).test(t)) assert.ok(ok.includes(q.name), `${v.kind} names ${q.name}: ${t}`); } } while (!p.over); }
});
test('in the words of the people too, a request is whole and names whom its answers name', () => {
  for (let i = 0; i < 2; i++) { const g = newGame('words' + i), r = stream('answers', 'words', i); let p; do { answer(g, r); p = g.play(); for (const u of p.urgent) if (u.kind.startsWith('ask-')) { for (const t of [u.line.text, ...u.options.map(o => o.text)]) assert.ok(t.length <= 100 && !/undefined|NaN|null|[{}]|  /.test(t), `${u.kind}: ${t}`); assert.equal(new Set(u.options.map(o => o.text)).size, 3, u.kind); } } while (!p.over); }
});
