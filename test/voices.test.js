// The spoken lines: short, whole, said by somebody who is there, never twice in a run, and without a mark on the simulation.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { load } from '../src/load.js';
import { makeWorld, step, stepPart } from '../src/kernel/sim.js';
import { ADMINS } from '../src/admins.js';
import { PLACES } from '../src/map.js';
import { makeVoices } from '../src/voices/index.js';
import { pools, parse, MAX } from '../src/voices/say.js';

const R = await load(), DAYS = 30, SEEDS = 12;
const state = w => JSON.stringify([w.people, w.ev, w.today, w.sec, w.food, w.ration, w.mods, w.bonds]);
function play(seed, admin, each) { const w = makeWorld(seed, R), v = makeVoices(w); for (let i = 0; i < DAYS * 5; i++) { stepPart(w, i % 5 ? undefined : ADMINS[admin]); each(w, v); } return { w, v }; }

test('lines of 48 runs: short, whole, from somebody who is there, and never twice', () => {
  let runs = 0, total = 0, quietest = Infinity, most = 0; const kinds = new Set();
  for (const a in ADMINS) for (let s = 0; s < SEEDS; s++) {
    const seen = new Set(), used = new Set(), seed = `voice-${s}`; let n = 0; runs++;
    const { w, v } = play(seed, a, (w, v) => {
      const lines = v.hear(w), at = new Map(w.today.stays.filter(x => x.part === w.part).map(x => [x.person, x])), where = `${seed} ${a} day ${w.day}`;
      for (const x of lines) {
        const tell = `${where}: "${x.text}"`, S = w.people[x.speaker], why = v.why(x.id); n++; kinds.add(why.key);
        assert.ok(x.text.length > 0 && x.text.length <= MAX, `${tell} has ${x.text.length} signs`);
        assert.ok(!/[{}]|undefined|null|NaN/.test(x.text), `${tell} has a hole in it`);
        assert.ok(!seen.has(x.text), `${tell} was said before`); seen.add(x.text);
        if (!x.answers) { assert.ok(!used.has(why.template), `${tell} uses a line again`); used.add(why.template); }
        assert.ok(S && !S.dead && !S.gone, `${tell} said by somebody who is not there`);
        assert.equal(at.get(x.speaker)?.place, x.place, `${tell} said somewhere else`); assert.notEqual(at.get(x.speaker).doing, 'held', `${tell} said in the cells`);
        assert.equal(at.get(x.listener)?.place, x.place, `${tell} said to somebody who is elsewhere`); assert.notEqual(x.speaker, x.listener);
        assert.equal(x.inside, !!PLACES[x.place].inside); assert.equal(x.part, w.part); assert.equal(x.day, w.day);
        if (x.scene) assert.ok(w.today.scenes.some(q => q.id === x.scene && q.place === x.place), `${tell} belongs to no scene`);
        // Nothing on the screen may know whether it is true.
        for (const k of ['truth', 'true', 'lie', 'how', 'why', 'key', 'event']) assert.ok(!(k in x), `a line gives away "${k}"`);
      }
      if (w.part === 'morning') for (const x of v.report(w)) { assert.ok(x.text.length <= MAX && !/[{}]|undefined|NaN/.test(x.text), `${where}: report "${x.text}"`); if (x.speaker !== 'office') { const p = w.people[x.speaker]; assert.ok(!p.dead && !p.gone && !p.held); } if (!x.form) { assert.ok(!seen.has(x.text), `${where}: report "${x.text}" again`); seen.add(x.text); } }
      for (const x of v.letters(w)) assert.ok(x.text.length <= 100 && !/[{}]|undefined|NaN/.test(x.text), `${where}: letter "${x.text}"`);
    });
    for (const x of v.ending(w)) { assert.ok(x.text.length <= MAX && !/[{}]|undefined/.test(x.text)); if (typeof x.speaker === 'number') assert.ok(!w.people[x.speaker].dead && !w.people[x.speaker].gone); }
    total += n; quietest = Math.min(quietest, n); most = Math.max(most, n);
  }
  assert.ok(runs >= 40); const day = total / runs / DAYS;
  assert.ok(day > 6 && day < 13, `${day.toFixed(1)} lines a day`); assert.ok(quietest > 4 * DAYS && most < 15 * DAYS, `between ${quietest} and ${most} lines in a run`);
  assert.ok(kinds.size > 100, `only ${kinds.size} kinds of line were heard`);
});

test('a speaker can know it, or has a reason to lie', () => {
  for (const a in ADMINS) for (const s of ['k1', 'k2', 'k3']) play(s, a, (w, v) => { for (const x of v.hear(w)) { const y = v.why(x.id), p = w.people[x.speaker]; if (y.event === null || x.answers) continue; const e = w.ev[y.event], part = [e.actor, e.target, e.about];
    assert.ok(e.day <= w.day, 'said before it happened'); const tell = `${s} ${a} day ${w.day}: "${x.text}" by ${p.name}, ${y.key}, ${y.how}`;
    if (y.how === 'did') assert.ok(part.includes(x.speaker) || p.post === 'police' || e.favoured === x.speaker || (e.type === 'secret') || ['fac-meeting', 'fac-move'].includes(e.type) || w.ev[e.source]?.actor === x.speaker || w.sec?.some(t => t.ev === e.id && [t.who, t.other].includes(x.speaker)), tell);
    if (y.how === 'knows') assert.ok(p.knows.some(k => k.ev === e.id) || w.day > e.day, tell);
    if (y.how === 'public') assert.ok(e.pub || ['ration', 'comes-due'].includes(e.type) || PUBLIC_ANYWAY.has(e.type), `${tell} (${e.type})`);
    if (y.how === 'kin') { const x0 = e.target ?? e.about; assert.ok(p.ties[x0] || w.people[x0].household === p.household, tell); } } });
});
// Everybody notices these, although the log does not call them public.
const PUBLIC_ANYWAY = new Set(['labour-list', 'quota', 'oranges', 'amnesty', 'convoy', 'requisition']);

test('the same seed says the same things, part by part or day by day', () => {
  const A = [], B = [], C = []; play('same', 'harsh', (w, v) => A.push(...v.hear(w))); play('same', 'harsh', (w, v) => B.push(...v.hear(w))); play('other', 'harsh', (w, v) => C.push(...v.hear(w)));
  assert.deepEqual(A, B); assert.notDeepEqual(A.map(x => x.text), C.map(x => x.text));
  const w = makeWorld('whole', R), v = makeVoices(w); let n = 0; for (let d = 0; d < 20; d++) { step(w, ADMINS.squeeze); for (const x of v.hear(w)) { n++; assert.equal(w.today.stays.find(s => s.person === x.speaker && s.part === x.part)?.place, x.place); } } assert.ok(n > 60);
});

test('listening changes nothing', () => {
  const a = makeWorld('quiet', R), b = makeWorld('quiet', R), v = makeVoices(b);
  for (let i = 0; i < DAYS * 5; i++) { const o = i % 5 ? undefined : ADMINS.squeeze; stepPart(a, o); stepPart(b, o); const before = state(b); v.hear(b); v.report(b); v.letters(b); v.urgent(b, { kind: 'bread', who: 3 }); assert.equal(state(b), before); }
  v.ending(b); assert.equal(state(a), state(b));
});

test('lines from earlier runs are not said again', () => {
  const first = play('memory', 'steady', (w, v) => v.hear(w)).v.used(), w = makeWorld('memory', R), v = makeVoices(w, { used: first }), old = new Set(first); let n = 0;
  for (let i = 0; i < 50; i++) { stepPart(w, i % 5 ? undefined : ADMINS.steady); for (const x of v.hear(w)) if (!x.answers) { n++; assert.ok(!old.has(v.why(x.id).template)); } } assert.ok(n > 20);
});

test('urgent choices', () => {
  const w = makeWorld('urgent', R), v = makeVoices(w); stepPart(w, ADMINS.steady); const guard = w.people.find(p => p.post === 'police').id, who = w.people.find(p => p.t.age > 20).id, other = w.people.find(p => p.t.age > 20 && p.id !== who && p.id !== guard).id;
  for (const kind of ['thief', 'boiler', 'bag', 'bread', 'free', 'arrest', 'accused', 'strike', 'levy', 'sick', 'speak', 'fence']) { const x = v.urgent(w, { kind, who: kind === 'arrest' ? guard : who, about: other }); assert.ok(x && x.text.length <= MAX && !/[{}]/.test(x.text), kind); }
  assert.equal(v.urgent(w, { kind: 'nonsense', who }), null);
});

test('the lines themselves', () => {
  let n = 0; for (const k in pools) for (const t of pools[k]) { n++; assert.ok(t.parts.length <= 2, t.id); for (const p of t.parts) { assert.ok(/^["A-Z{0-9]/.test(p) && /[.?!:]"?$/.test(p), `${k}: ${p}`); assert.ok(p.replace(/\{(he|him|his)\}/gi, 'her').replace(/\{[nmkb]\}/g, '12').replace(/\{\w+\}/g, 'Teodor').length <= (/^(capital|office)/.test(k) ? 100 : MAX + 4), `${k}: ${p}`); assert.ok(!/k[oö]kt|overcook/i.test(p)); } }
  assert.ok(n > 400); assert.throws(() => parse({ queue: 'Again.' }));
  const files = readdirSync(new URL('../src/voices/', import.meta.url), { recursive: true }).filter(f => f.endsWith('.js'));
  for (const f of files) assert.ok(!/node:|\bprocess\b|\bfetch\(|Math\.random|Date\.now/.test(readFileSync(new URL('../src/voices/' + f, import.meta.url), 'utf8')), `${f} needs more than a browser has`);
});
