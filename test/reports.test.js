// What the office is told in words, what the screen is given to show instead, and what one run remembers for the next.
import test from 'node:test'; import assert from 'node:assert/strict'; import { newGame, restore } from '../src/game.js'; import { PLAYERS } from '../src/admins.js'; import { PLACES } from '../src/map.js'; import { makeVoices } from '../src/voices/index.js';
const J = JSON.stringify, SIGNS = { loud: [1, 3], strike: [1, 3], crowd: [1, 4], arrest: [1, 1], hurt: [1, 2], ill: [1, 2], dead: [1, 2], depot: [0, 5], fuel: [0, 5], power: [0, 2], levy: [0, 4], broken: [1, 1], breakin: [1, 1], birth: [1, 2], mended: [1, 1], rot: [1, 1] };
const VERB = /\b(is|are|was|were|has|have|had|got|did|took|says?|knew|asks?|asked|wants?|came|left|fell|cut|holds?|held|keeps?|stays?|locked|wrecked|raised|offered|brought|unpacked|went|counts?|counted|watched|drove|found|waited|answer|moved)\b/i;
function runs(name, n, each) { for (let i = 0; i < n; i++) { let W; const g = newGame('rep' + i, { voices: w => { W = w; return null; } }); let p; do { PLAYERS[name](g); p = g.play(); each(p, g, W, i); } while (!p.over); } }

for (const name in PLAYERS) test(`reports and signs with the player "${name}"`, () => {
  const N = 6; let n = 0, plain = 0, morning = 0, births = 0, repairs = 0; runs(name, N, (p, g, w) => { const R = p.reports, at = `${name} day ${p.day} ${p.part}`; n += R.length; assert.ok(R.length <= 3, at);
    assert.equal(new Set(R.map(r => r.text)).size, R.length, at); const kinds = R.map(r => r.kind).filter(k => k !== 'answer'); assert.equal(new Set(kinds).size, kinds.length, `${at}: ${kinds}`); plain += kinds.length; if (p.part === 'morning') morning += kinds.length;
    for (const r of R) { assert.match(r.text, VERB); assert.match(r.text, /^["A-Z0-9].*\.$/); assert.ok(r.text.length <= 100); assert.doesNotMatch(r.text, /loud|undefined|NaN/); assert.equal(r.person, r.people[0] ?? null); }
    const has = (kind, id) => p.signs.some(s => s.kind === kind && s.fresh && (id === undefined || s.people.includes(id)));
    for (const s of p.signs) { assert.ok(SIGNS[s.kind], s.kind); assert.ok(PLACES[s.place], `${s.kind} at ${s.place}`); assert.ok(s.level >= SIGNS[s.kind][0] && s.level <= SIGNS[s.kind][1], J(s)); assert.deepEqual(Object.keys(s).sort(), ['fresh', 'kind', 'level', 'people', 'place']); }
    // Whatever is no longer said has to be shown.
    for (const e of w.ev.slice(w.partFrom)) { const q = w.people[e.target ?? e.about ?? e.actor]; if (!e.pub || q?.kept) continue; if (e.type === 'death') assert.ok(has('dead', q.id), at); if (e.type === 'birth') { births++; const s = p.signs.find(s => s.kind === 'birth' && s.fresh && s.people[0] === e.about); assert.equal(PLACES[s?.place]?.kind, 'home', at); } if (e.type === 'mended') { repairs++; assert.ok(has('mended', e.actor), at); } if (e.type === 'arrest') assert.ok(has('arrest', q.id), at); if (['accident', 'attack', 'crush'].includes(e.type) && !q.dead && !q.gone) assert.ok(has('hurt', q.id), at); if (e.type === 'speak' && !q.dead && !q.gone) assert.ok(has('loud', e.actor), at); if (e.type === 'strike') assert.ok(p.signs.some(s => s.kind === 'strike' && s.place === e.post), `${at} ${e.post}`); if (e.type === 'shortage') assert.ok(p.signs.some(s => s.kind === 'depot' && s.level < 2), at); }
  });
  assert.ok(births > 0 && repairs > 0, `${births} births, ${repairs} repairs`); const per = n / N; console.log(name, `${per.toFixed(1)} reports a run`); if (name !== 'random') assert.ok(per >= 12 && per <= 32, `${per}`); assert.ok(morning >= 0.85 * plain, `${morning} of ${plain} in the morning`);
});
test('a run that began with a memory is the same run after saving and loading', () => {
  const month = g => { const L = []; let p; while (!g.told().over) { PLAYERS.steady(g); p = g.play(); L.push(J(p)); } return L; };
  const a = newGame('one'); month(a); const memory = a.memory(); assert.ok(memory.length > 50); assert.ok(J(memory).length < 80000);
  const b = newGame('two', { memory }); for (let i = 0; i < 40; i++) { PLAYERS.steady(b); b.play(); } const save = JSON.parse(J(b.save())); assert.deepEqual(save.memory, memory); const c = restore(save); assert.equal(J(c.told()), J(b.told())); assert.deepEqual(month(c), month(b)); assert.deepEqual(c.memory(), b.memory());
  assert.notDeepEqual(month(newGame('two')), month(newGame('two', { memory }))); assert.equal(newGame('two', { memory }).sum(), newGame('two').sum());
});
test('the next run knows what was said in the last one, and the memory stays small', () => {
  const heard = g => { const L = []; let p; do { p = g.play(); L.push(...p.lines.map(l => l.text)); } while (!p.over); return L; }; let memory = [], old = new Set(), fresh = 0, plain = 0, all = 0;
  for (let i = 0; i < 4; i++) { const g = newGame('mem' + i, { memory }), L = heard(g), without = heard(newGame('mem' + i)); if (i) { all += L.length; fresh += L.filter(t => old.has(t)).length / L.length; plain += without.filter(t => old.has(t)).length / without.length; } for (const t of L) old.add(t); memory = g.memory(); }
  assert.ok(fresh < 0.6 * plain, `${fresh / 3} with memory, ${plain / 3} without`); const long = Array.from({ length: 5000 }, (_, i) => 'line ' + i); assert.equal(newGame('x', { memory: long }).save().memory.length, 1500); assert.ok(newGame('x', { memory: long }).memory().length <= 1500);
});
