// What the owner saw in the first playtest: people in walls and in each other, legs that run while the clock stands, surfaces that flicker.
// play/measure.mjs does the measuring and lists the places: node play/measure.mjs faces, or people [days] [seeds].
import test from 'node:test'; import assert from 'node:assert/strict'; import * as THREE from 'three';
import { shapes, flicker, people, watch } from '../play/measure.mjs'; import { district } from '../art/district.js'; import { LOOK } from '../art/looks.js'; import { makeCrowd } from '../play/crowd.js'; import { newGame } from '../src/game.js';

test('no two surfaces share a plane', () => { const area = flicker(shapes(district(LOOK))).reduce((n, p) => n + p.area, 0); assert.ok(area < 0.5, area.toFixed(2) + ' m2 may flicker'); });
test('people keep out of things and of each other', () => {
  const R = people({ seeds: ['m1'], days: 2 }), of = (n, most, what) => assert.ok(n / R.seconds < most, `${(1000 * n / R.seconds).toFixed(2)} of 1000 seconds ${what}`);
  of(R.inThings, 0.004, 'in a thing'); of(R.through, 0.0006, 'in the middle of a thing'); of(R.close, 0.006, 'in somebody else'); of(R.closeQueue, 0.001, 'in somebody else at the bread queue');
});
test('while the clock stands the legs stand too', () => {
  const scene = new THREE.Scene(), who = newGame('m1', { voices: null }).told().people.slice(0, 3), crowd = makeCrowd({ scene }, who), list = who.map((p, i) => ({ x: i, y: 0, z: 0, ry: 0, doing: 'stand', t: 1, up: 0, moved: 0.1, moving: true, hidden: false }));
  for (let i = 0; i < 20; i++) crowd.update(list, 0.05); const pose = () => crowd.figs.flatMap(f => [f.phase, f.J.body.position.y, ...f.J.thigh.map(j => j.rotation.x), ...f.J.shin.map(j => j.rotation.x), ...f.J.up.map(j => j.rotation.x)]), before = pose();
  for (let i = 0; i < 20; i++) crowd.update(list, 0); assert.deepEqual(pose(), before);
});
test('a guard fetches whoever is to be questioned, and both arrive in time for the answer', () => {
  let who = [], n = 0; const done = new Map(); watch('m1', 2, (day, dt, g) => { for (const id of who) { const p = day.by.get(id), k = day.day + day.part + id, o = done.get(k) || done.set(k, { alone: 0, left: null }).get(k); if (o.left === null && p.moving && !p.in && !day.people.some(q => q.info.post === 'police' && Math.hypot(q.x - p.x, q.z - p.z) < 2.5)) o.alone += dt; if (o.left === null && p.in === 'police' && !p.path.length) o.left = day.length - day.t; } },
    { order(g) { const c = g.told().people.filter(p => p.status === 'free' && p.post !== 'police' && p.age >= 16), p = c[n++ * 7 % c.length]; who = [p.id]; g.order({ type: 'question', person: p.id }); } });
  assert.ok(done.size >= 8); for (const [k, o] of done) { assert.ok(o.left > 12, `${k}: ${o.left} seconds left for the answer`); assert.ok(o.alone < 6, `${k}: ${o.alone} seconds on the way alone`); }
});
