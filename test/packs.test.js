// All packs together: faults readers found, and the shape of a month. Run with: node --test test/
import test from 'node:test'; import assert from 'node:assert/strict';
import { load } from '../src/load.js'; import { ADMINS } from '../src/admins.js'; import { run } from '../src/kernel/sim.js'; import { kin } from '../src/kernel/world.js'; import { chronicle } from '../src/story.js';
const R = await load(), N = 6, runs = Object.fromEntries(Object.keys(ADMINS).map(a => [a, Array.from({ length: N }, (_, i) => run('p' + i, 30, ADMINS[a], R))]));
const all = Object.values(runs).flat(), n = (a, type) => runs[a].reduce((s, w) => s + w.ev.filter(e => e.type === type).length, 0) / N;

test('nobody is arrested twice without coming home in between', () => {
  for (const w of all) for (const p of w.people) { let held = false; for (const e of w.ev) { if (e.type === 'arrest' && e.target === p.id) { assert.ok(!held, `${w.seed} ${p.name} day ${e.day}`); held = true; } if (e.type === 'release' && e.about === p.id) held = false; } }
});
test('no one sells silence about what was done to them', () => {
  for (const w of all) for (const p of w.people) for (const id in p.priced ?? {}) assert.notEqual(w.ev[id].target, p.id, `${w.seed} ${p.name}`);
});
test('the family is told when someone is taken, dies or disappears', () => {
  let told = 0, seen = 0;
  for (const w of all) for (const e of w.ev) { if (!['arrest', 'death'].includes(e.type)) continue; const v = w.people[e.target];
    for (const p of w.people) { if (p === v || p.t.age < 7 || !kin(p.ties[v.id] || {}) || (p.dead && p.dead <= e.day) || (p.gone && p.gone <= e.day)) continue; seen++; if (chronicle(w, p).some(d => Math.abs(d.day - e.day) < 2 && d.text.includes(v.name))) told++; } }
  assert.ok(told >= 0.97 * seen, `${told} of ${seen}`);
});
test('no line is broken', () => { for (const w of all) for (const p of w.people) for (const d of p.diary) assert.ok(!/undefined|NaN|\[object/.test(d.text), d.text); });
test('the four administrators make four districts, none of them flat or flooded', () => {
  assert.ok(n('soft', 'strike') < 6, `soft strikes ${n('soft', 'strike')}`); assert.ok(n('harsh', 'arrest') < 35 && n('harsh', 'arrest') > 2 * n('steady', 'arrest'));
  for (const a in runs) { const b = runs[a].flatMap(w => w.people.filter(p => p.t.age >= 16).map(p => chronicle(w, p).length)).sort((x, y) => x - y), m = b[b.length >> 1]; assert.ok(m >= 9 && m <= 32, `${a}: median ${m} lines`); }
});
