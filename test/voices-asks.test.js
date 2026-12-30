// The words for what the district asks: short, understandable without having been there, and without a hint at what would be right.
import test from 'node:test';
import assert from 'node:assert/strict';
import { load } from '../src/load.js';
import { makeWorld } from '../src/kernel/sim.js';
import { makeVoices } from '../src/voices/index.js';
import { ASKS, BACK, ASK, KEY, write } from '../src/voices/asks.js';
import { WAYS } from '../src/voices/habits.js';

const FIRST = ['queue-old', 'child-work', 'near', 'new-hand', 'noise', 'last-loaf', 'old-hand', 'room', 'coal'], EVEN = { belt: ['farm', 'workshop'], gauge: ['gauge', 'hand'], scale: ['scale', 'hand'], slip: ['slip', 'less'], pills: ['printed', 'nurse'] };
// Names of six letters: nearly everybody has a shorter one.
const slots = f => { const o = { n: 'twelve', m: 'eleven', post: 'workshop', ypost: 'kitchen', job: 'workshop', thing: 'accordion', b: 'C' }; for (const [k, name] of [['w', 'Walter'], ['x', 'Xandra'], ['y', 'Yvonne'], ['z', 'Zelmas']]) { o[k] = name; for (const [a, b] of [['he', 'she'], ['him', 'her'], ['his', 'her'], ['himself', 'herself'], ['He', 'She'], ['His', 'Her']]) { o[k + a] = f ? b : a; if (k === 'x') o[a] = f ? b : a; } } return o; };
const all = function* () { for (const [kind, k] of Object.entries(ASKS)) { for (const t of k.ask) yield [kind, 'ask', t.text]; for (const [s, o] of [['say', k.say], ['seen', k.seen], ['later', k.later]]) for (const id in o) for (const t of o[id]) yield [kind, `${s} ${id}`, t]; } };

test('every kind has a request in several versions, keys, a word to every answer, and what becomes of it', () => {
  assert.ok(Object.keys(ASKS).length >= 42, `${Object.keys(ASKS).length} kinds`);
  for (const [kind, k] of Object.entries(ASKS)) { const ids = Object.keys(k.keys); assert.ok(k.ask.filter(t => !t.way).length >= (kind === 'belt' || EVEN[kind] ? 2 : 3), `${kind}: too few that anybody could say`); assert.ok(k.ask.length >= (FIRST.includes(kind) ? 9 : 5), `${kind}: ${k.ask.length} versions`); assert.equal(ids.length, 3, kind);
    for (const id of ids) { const s = write(k.keys[id], slots(false)); assert.ok(s.split(' ').length <= 6 && s.length <= KEY, `${kind}: "${s}"`); assert.ok(k.say[id]?.length >= 2 && k.seen[id]?.length >= 1, `${kind} ${id}`); assert.ok(Object.keys(k.later).some(x => x.startsWith(`${id}.`)), `${kind} ${id} leads nowhere`); }
    for (const id of [...Object.keys(k.say), ...Object.keys(k.seen), ...Object.keys(k.later).map(x => x.split('.')[0])]) assert.ok(ids.includes(id), `${kind}: ${id} is no answer`); }
});

test('the words are whole, short enough, and used once', () => {
  const seen = new Set(); for (const [kind, what, t] of all()) for (const f of [false, true]) { const s = write(t, slots(f)), tell = `${kind} ${what}: "${s}"`; assert.ok(s, `${kind}: a slot nobody knows in "${t}"`); assert.ok(s.length <= (what.startsWith('say') ? 60 : ASK), `${tell} has ${s.length} signs`); assert.ok(/^["A-Z0-9]/.test(s) && /[.?!]$/.test(s), tell);
    if (!f && !what.startsWith('say')) { assert.ok(!seen.has(t), `${tell} twice`); seen.add(t); } }
});

test('whoever the keys name is named in the request, and later lines recall the answer', () => {
  const names = t => new Set([...t.matchAll(/\{([xyz])\}/g)].map(m => m[1]));
  for (const [kind, k] of Object.entries(ASKS)) { const need = names(Object.values(k.keys).join(' ')); if (kind === 'child-work') need.delete('x'); for (const t of k.ask) for (const n of need) assert.ok(names(t.text).has(n), `${kind}: "${t.text}" does not name {${n}}`);
    for (const id in k.later) for (const t of k.later[id]) assert.ok(/\bYou\b/.test(t), `${kind} ${id}: "${t}" does not say what was answered`); }
});

// No lesson: nobody praises or blames the answer, or says what would be right. And nobody speaks of what the Capital is.
test('nobody says what would be right', () => {
  for (const [kind, what, t] of all()) { assert.ok(!/\b(should have|right thing|wrong thing|fair|unfair|justice|mistake|moral|deserve|good decision|lesson learned|the truth is)\b/i.test(t) || /fairly|fair price/.test(t), `${kind} ${what}: "${t}"`); assert.ok(!/k[oö]kt|overcook|sent for/i.test(t), t); }
});

// The scale and the hand, the gauge and the one at the pipe: neither may sound more right than the other.
test('a machine and a person are told alike', () => {
  const SIDE = { belt: [/\{x\}/, /\{y\}/], gauge: [/gauge/i, /\{x\}/], scale: [/scale/i, /hand|\bme\b|\bI say/i], slip: [/slip/i, /Me:|by me|I'd give/], pills: [/machine/i, /\bme\b|I'd give|I say/i] }, mean = a => a.reduce((s, x) => s + x.length, 0) / a.length;
  for (const [kind, [a, b]] of Object.entries(EVEN)) { const k = ASKS[kind], first = {};
    for (const t of k.ask) { const [i, j] = SIDE[kind].map(re => t.text.search(re)); assert.ok(i >= 0 && j >= 0, `${kind}: "${t.text}" has only one side`); const c = first[t.way] ??= [0, 0]; c[i < j ? 0 : 1]++;
      assert.ok(!/\b(old|broken|new|never|always|sure|believe|trust|wrong|right|only|just|really|supposed|nonsense|years|experience|exact)\b/i.test(t.text), `${kind}: "${t.text}" leans to one side`); }
    for (const way in first) assert.equal(first[way][0], first[way][1], `${kind}: in the way ${way} one side comes first more often`);
    assert.ok(Math.abs(mean(k.say[a]) - mean(k.say[b])) <= 5, `${kind}: one answer is met with more words`); assert.equal(k.seen[a].length, k.seen[b].length); assert.ok(Math.abs(mean(k.seen[a]) - mean(k.seen[b])) <= 12, `${kind}: ${k.seen[a]} / ${k.seen[b]}`);
    const ends = o => Object.keys(k.later).filter(x => x.startsWith(o + '.') && !/evenings$/.test(x)).map(x => x.split('.')[1]).sort(); assert.deepEqual(ends(a), ends(b), `${kind}: the two can end in different ways`); }
});

test('the voices say them: in the way of whoever asks, the same each time, and whatever is true stays inside', async () => {
  const R = await load(), w = makeWorld('asks', R), grown = w.people.filter(p => p.t.age > 20), data = i => ({ x: grown[i + 1].id, y: grown[i + 2].id, z: grown[i + 3].id, n: 1 + i % 5, m: 2 + i % 3, post: 'power', ypost: 'clinic', job: 'farm', thing: 'accordion', b: 'B' });
  const run = extra => { const v = makeVoices(w), out = []; let i = 0; for (const kind in ASKS) for (let j = 0; j < 6; j++) { i = (i + 1) % (grown.length - 4); const q = { kind: `ask-${kind}`, who: grown[i].id, data: { ...data(i), ...extra } }, x = v.urgent(w, q), k = ASKS[kind];
      assert.ok(x?.text && x.speaker === q.who && x.text.length <= ASK, kind); assert.deepEqual(Object.keys(x.options), Object.keys(k.keys)); assert.ok(!/[{}]|undefined|\bone (loaves|sacks|days|crates|pills)\b/i.test(x.text), x.text); out.push(x.text);
      for (const option in k.keys) { const a = v.asked(w, { ...q, option }), c = v.came(w, { ...q, option }); assert.ok(a.text && c.text, `${kind} ${option}`); out.push(a.text, c.text); }
      for (const id in k.later) { const [option, how] = id.split('.'), c = v.came(w, { ...q, option, how }); assert.ok(c?.text, `${kind} ${id}`); out.push(c.text); } } return out; };
  const plain = run({}); assert.deepEqual(run({}), plain); assert.deepEqual(run({ right: 'gauge', truth: 1, lie: true }), plain); assert.deepEqual(run({ right: 'hand', truth: 0, lie: false }), plain);
  const v = makeVoices(w); assert.equal(v.urgent(w, { kind: 'ask-nonsense', who: grown[0].id }), null); assert.equal(v.came(w, { kind: 'ask-gauge', who: grown[0].id, option: 'gauge', how: 'nonsense', data: data(0) }), null);
  for (const l in WAYS) assert.ok(Object.values(ASKS).filter(k => k.ask.some(t => t.way === l)).length > 12, `${l} is hardly ever heard`);
});

// Whoever comes back after an earlier answer: the rule's own request is one version, there is at least one more for whatever was answered, and a word to every answer.
test('those who come back have more than one way to say it, and a word to every answer', async () => {
  const R = await load(), w = makeWorld('back', R), P = w.people.filter(p => p.t.age > 20), rules = Object.values(R.asks).filter(d => d.after); assert.ok(rules.length >= 20);
  for (const d of rules) { const k = BACK[d.id.slice(4)]; assert.ok(k, d.id); assert.equal(Object.keys(k.say).length, 3, d.id); for (const o in k.say) assert.ok(k.say[o].length >= 2, `${d.id} ${o}`);
    for (const t of k.ask) for (const f of [false, true]) { const s = write(t.text, slots(f)); assert.ok(s && s.length <= ASK, `${d.id}: "${s}" ${s?.length}`); } for (const o in k.say) for (const t of k.say[o]) { const s = write(t, slots(true)); assert.ok(s && s.length <= 60, `${d.id}: "${s}"`); }
    for (const was of new Set(Object.entries(d.after).flatMap(([a, o]) => a === 'days' ? [] : o))) { const v = makeVoices(w), q = { kind: d.id, who: P[0].id, data: { x: P[1].id, y: P[2].id, was, plain: 'As the rule says it.' } }, said = new Set([v.urgent(w, q).text, v.urgent(w, q).text]); assert.equal(said.size, 2, `${d.id} ${was} says the same twice`); for (const option in k.say) assert.ok(v.asked(w, { ...q, option })?.text, `${d.id} ${option}`); } }
});
