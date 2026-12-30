// What is kept from others: hidden deaths, keepsakes, lies at the police, and lines the player missed.
import test from 'node:test';
import assert from 'node:assert/strict';
import { load } from '../src/load.js';
import { makeWorld, stepPart } from '../src/kernel/sim.js';
import { ADMINS } from '../src/admins.js';
import { makeVoices } from '../src/voices/index.js';
import { TURN } from '../src/voices/chains.js';
import { WAYS } from '../src/voices/habits.js';
import { pools, MAX } from '../src/voices/say.js';
import { newGame } from '../src/game.js';

const R = await load(), DAYS = 30;
function play(seed, admin, each) { const w = makeWorld(seed, R), v = makeVoices(w); for (let i = 0; i < DAYS * 5; i++) { stepPart(w, i % 5 ? undefined : ADMINS[admin]); each(w, v); } return { w, v }; }

// A death the family hides: nobody says it, mourns or misses. What is heard sounds harmless, and when it comes out somebody remembers it.
test('a hidden death is not given away, and is remembered when it comes out', () => {
  let hidden = 0, hinted = 0, out = 0, said = 0, kept = 0; for (const a in ADMINS) for (let s = 0; s < 14; s++) { const log = [], K = {}, { w } = play(`shut-${s}`, a, (w, v) => { const now = w.people.filter(p => p.kept); for (const p of now) { K[p.id] ??= {}; if (p.kept.by !== null) K[p.id].by = p.kept.by; } for (const id in K) if (!w.people[id].kept) K[id].out ??= w.day;
      for (const x of v.hear(w)) { const y = v.why(x.id), from = x.answers ? log.find(q => q.id === x.answers).key : y.key; log.push({ ...x, key: from, about: y.about }); if (/^room\./.test(from) && from !== 'room.after') { assert.ok(!/\b(dead|died|death|buried)\b/i.test(x.text), x.text); continue; }
        for (const p of now) { kept++; assert.ok(y.about !== p.id && !x.text.includes(p.name), `shut-${s} ${a} day ${w.day}: "${x.text}" (${y.key}) while ${p.name} is hidden`); } }
      for (const x of v.report(w)) for (const p of now) assert.ok(!x.text.includes(p.name), x.text); });
    for (const id in K) if (K[id].by !== undefined) { hidden++; if (log.some(x => x.about === +id && /^room\.(?!after)/.test(x.key))) hinted++; if (K[id].out < DAYS) { out++; if (log.some(x => x.about === +id && x.day >= K[id].out && x.day <= K[id].out + 1 && /^death/.test(x.key))) said++; } } }
  assert.ok(hidden > 15 && kept > 100, `${hidden} hidden deaths`); assert.ok(hinted / hidden > 0.75, `${hinted} of ${hidden} were hinted at`); assert.ok(said / out > 0.9, `${said} of ${out} were spoken of when they came out`);
});

// What becomes of the thing somebody kept for leaving, and who found a hidden death and what it cost.
test('keepsakes and discoveries are heard', () => {
  let keep = 0, told = 0, before = 0, found = 0, finder = 0, cost = 0; for (const a in ADMINS) for (let s = 0; s < 14; s++) { const log = [], { w } = play(`keep-${s}`, a, (w, v) => { for (const x of v.hear(w)) { const y = v.why(x.id); if (!x.answers) log.push({ ...x, key: y.key, about: y.about, event: y.event }); } });
    for (const e of w.ev) { if (e.day >= DAYS) continue;
      if (e.type === 'keepsake') { keep++; const L = log.filter(x => /^kee\./.test(x.key) && x.event === e.id); if (L.length) told++; assert.ok(L.length <= 2 && L.every(x => x.day >= e.day), `keep-${s} ${a}: ${L.map(x => x.text)}`); if (log.some(x => /^lea\.want/.test(x.key) && [x.speaker, x.listener].includes(e.owner) && x.day <= e.day)) before++; }
      if (e.type === 'found-out') { found++; if (log.some(x => x.about === e.about && /^death\.found/.test(x.key) && x.speaker === e.actor)) finder++; if (log.some(x => x.about === e.about && /^death\.own\.(let-off|written-down|charged)/.test(x.key) && x.speaker === e.target)) cost++; } } }
  assert.ok(keep > 15 && told / keep > 0.9, `${told} of ${keep} keepsakes`); assert.ok(before / keep > 0.65, `${before} of ${keep} were shown before`); assert.ok(found > 15 && finder / found > 0.85, `${finder} of ${found} finders`); assert.ok(cost / found > 0.7, `${cost} of ${found} say what it costs`);
});

// Nobody hears everything: most of what is missed is said at home. So what a story turns on is also said outside or at work, by then or later.
test('a missed line at home does not lose a thread', () => {
  let all = 0, out = 0; for (const a in ADMINS) for (let s = 0; s < 6; s++) { const turns = {}; play(`miss-home-${s}`, a, (w, v) => { for (const x of v.hear(w)) { const y = v.why(x.id), kind = /^(arrest|death|escape)\./.exec(y.key)?.[1] ?? { held: 'arrest', dead: 'death', gone: 'escape' }[/^(?:miss|last)\.(held|dead|gone)/.exec(y.key)?.[1]] ?? (/^eco/.test(y.key) && !y.chain ? 'escape' : null);
      const step = y.chain ? y.step.replace(/^again\./, '') : null, k = step ? TURN.has(step) && `${y.chain} ${step}` : kind && `${kind} ${y.story}`; if (k) turns[k] = turns[k] || !/^(home|cells)/.test(x.place); } });
    for (const k in turns) { all++; if (turns[k]) out++; } }
  assert.ok(out / all > 0.75, `${out} of ${all} turning points were said outside a home`);
});

// Asked about something at the police. The player sees only the words, so a lie has to come out of the same pool as an answer, at the same length, chosen in the same way.
test('answers to a question: always there, in their own way, and a lie sounds like an answer', () => {
  const runs = 6, by = {}, count = {}; let n = 0, heard = 0;
  const month = (seed, twist, each) => { let V; const g = newGame(seed, { voices: (w, o) => { V = makeVoices(w, o); return { ...V, answer(w, a) { const x = V.answer(w, twist(a)); each?.(w, a, x, V); return x; }, hear(w) { const L = V.hear(w); if (each) heard += L.filter(l => /^fetched/.test(V.why(l.id).key)).length; return L; } }; } }), out = [];
    for (let i = 0; i < DAYS * 5 && !g.told().over; i++) { if (i % 5 < 3) { const P = g.told().people.filter(p => p.subjects.length); for (const j of [0, 1]) { const p = P[(i * 7 + j * 13) % P.length]; g.order({ type: 'question', person: p.id, about: p.subjects[(i + j) % p.subjects.length].id }); } } out.push(...g.play().answers.map(a => a.line.text)); } return out; };
  for (let s = 0; s < runs; s++) { const seed = `asked-${s}`, plain = month(seed, a => a, (w, a, x, V) => {
      const S = w.people[a.who], what = `${seed} day ${a.day}, ${S.name} (${a.about.kind}, ${a.says}, ${a.deed})`; assert.ok(x, `${what} has no words`); n++;
      assert.ok(x.text.length <= MAX && !/[{}]|undefined|null|NaN/.test(x.text), `${what}: "${x.text}"`); assert.deepEqual(Object.keys(x).sort(), ['id', 'text']);
      const y = V.why(x.id), t = pools[y.key].find(t => t.id === y.template); assert.ok(t.any || t.way === V.ways()[a.who] || t.way === 'things', `${what}: "${x.text}" is not how they speak`);
      if (a.names !== null && a.names !== a.who) assert.ok(x.text.includes(w.people[a.names].name) || /my (mother|father)|Mum|Dad/i.test(x.text), `${what}: "${x.text}" names nobody`);
      const k = [a.about.kind, a.says, a.deed].join(); (by[k] ??= { true: [], lie: [] })[a.lie ? 'lie' : 'true'].push(x.text.length); count[y.key] = 1; });
    assert.deepEqual(month(seed, a => ({ ...a, lie: !a.lie })), plain, `${seed}: the words depend on whether it is true`); }
  assert.ok(n > 600, `${n} answers`); assert.ok(heard > 20, `${heard} lines about somebody who was fetched`); const mean = a => a.reduce((x, y) => x + y, 0) / a.length;
  for (const [k, x] of Object.entries(by)) if (x.true.length > 40 && x.lie.length > 40) assert.ok(Math.abs(mean(x.true) - mean(x.lie)) < 5, `${k}: ${mean(x.true)} signs when it is true, ${mean(x.lie)} when it is not`);
  // Words that people use when they want to be believed would give a lie away, and an honest one as well.
  for (const k in pools) if (k.startsWith('quiz.')) { const has = l => pools[k].some(t => t.way === l); if (!/\.far$/.test(k)) for (const l in WAYS) assert.ok(has(l), `${k} has nothing for ${l}`); for (const t of pools[k]) assert.ok(!/honest|truth|swear I|believe me|\blie\b/i.test(t.id), `${k}: ${t.id}`); }
});
