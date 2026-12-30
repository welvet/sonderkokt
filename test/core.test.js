// Run with: node --test test/      Core rules only, so other packs cannot break or hide these results.
import test from 'node:test'; import assert from 'node:assert/strict';
import { load } from '../src/load.js'; import { ADMINS } from '../src/admins.js';
import { run, makeWorld, step } from '../src/kernel/sim.js'; import { die } from '../src/kernel/events.js'; import { kin } from '../src/kernel/world.js'; import { chronicle } from '../src/story.js';
const R = await load(['core']), adult = p => p.t.age >= 16, seeds = n => Array.from({ length: n }, (_, i) => 't' + i);

test('the same seed gives the same run, another seed does not', () => {
  const f = s => JSON.stringify(run(s, 30, ADMINS.squeeze, R).people.map(p => [p.s, p.diary]));
  assert.equal(f('a'), f('a')); assert.notEqual(f('a'), f('b'));
});

test('every state value stays within 0..1', () => {
  for (const a in ADMINS) for (const s of seeds(4)) run(s, 31, ADMINS[a], R, { hook: w => { for (const p of w.people) for (const k in p.s) assert.ok(p.s[k] >= 0 && p.s[k] <= 1, `${a} ${s} day ${w.day} ${p.name}.${k} = ${p.s[k]}`); } });
});

// Two identical runs up to day 3. In one of them a close relative dies. Each survivor is compared with themselves.
// With strangers = true it follows people with no tie to the dead instead, as a control for plain noise.
export function familyDeath(admin = 'steady', n = 40, until = 14, strangers = false) {
  const out = { militancy: 0, 'giving up': 0, devotion: 0, unmoved: 0 }, people = [];
  for (const s of seeds(n)) {
    const A = makeWorld(s, R), B = makeWorld(s, R); for (let d = 0; d < 3; d++) { step(A, ADMINS[admin]); step(B, ADMINS[admin]); }
    const close = p => Object.entries(p.ties).filter(([id, t]) => kin(t) && t.warmth > 0.6 && adult(A.people[id]) && !A.people[id].dead);
    const victim = A.people.filter(p => !p.dead && !p.gone && close(p).length).sort((x, y) => close(y).length - close(x).length || x.id - y.id)[0]; if (!victim) continue;
    const kept = A.people.filter(p => p !== victim && adult(p) && (strangers ? !p.ties[victim.id] : kin(p.ties[victim.id] || {}) && p.ties[victim.id].warmth > 0.6)).map(p => p.id);
    die(B, B.people[victim.id], 'illness'); for (let d = 3; d < until; d++) { step(A, ADMINS[admin]); step(B, ADMINS[admin]); }
    for (const id of kept) { const a = A.people[id], b = B.people[id]; if (a.dead || b.dead || a.gone || b.gone) continue;
      const d = { militancy: b.s.militancy - a.s.militancy, 'giving up': a.s.efficacy - b.s.efficacy, devotion: b.s.belief - a.s.belief };
      const [k, v] = Object.entries(d).sort((x, y) => y[1] - x[1])[0]; const way = v > 0.04 ? k : 'unmoved'; out[way]++; people.push({ seed: s, name: b.name, way, by: v, d }); }
  }
  return { out, people };
}
test('a death in the family radicalises some, breaks others and makes others devout', () => {
  const { out, people } = familyDeath(); console.log('family death:', JSON.stringify(out));
  const moved = people.length - out.unmoved; assert.ok(moved > 0.6 * people.length, 'most of the bereaved change');
  const c = familyDeath('steady', 20, 14, true); assert.ok(c.out.unmoved > 0.9 * c.people.length, 'strangers hardly change');
  for (const k of ['militancy', 'giving up', 'devotion']) assert.ok(out[k] >= 0.1 * moved, `${k}: only ${out[k]} of ${moved}`);
});

test('pressure is real and no single act swamps the district', () => {
  const med = a => a.sort((x, y) => x - y)[Math.floor(a.length / 2)], PAIN = ['harsh', 'squeeze'];
  for (const a in ADMINS) { const N = PAIN.includes(a) ? 48 : 16;  const acts = {}, beats = []; let dead = 0, speak = 0;
    for (const s of seeds(N)) { const w = run(s, 30, ADMINS[a], R, { hook: w => { for (const k in w.actions || {}) acts[k] = (acts[k] || 0) + w.actions[k]; } }); dead += w.people.filter(p => p.dead).length / N; speak += w.ev.filter(e => e.type === 'speak').length / N; beats.push(...w.people.filter(adult).map(p => chronicle(w, p).length)); }
    const tot = Object.values(acts).reduce((x, y) => x + y, 0); for (const k in acts) if (!['work', 'rest'].includes(k)) assert.ok(acts[k] / tot < 0.12, `${a}: ${k} is ${(100 * acts[k] / tot).toFixed(1)}% of all actions`);
    assert.ok(med(beats) >= 3, `${a}: median adult has ${med(beats)} story beats`); assert.ok(speak > 0.5, `${a}: nobody speaks out`);
    if (PAIN.includes(a)) assert.ok(dead >= 1.2 && dead <= 8, `${a}: ${dead} deaths per run`); } // core alone: harsh averages 1.7 over 160 seeds; 16 seeds were too few to tell
});
