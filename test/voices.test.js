// The spoken lines: short, whole, said by somebody who is there, never twice in a run, and without a mark on the simulation.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { load } from '../src/load.js';
import { makeWorld, step, stepPart } from '../src/kernel/sim.js';
import { ADMINS } from '../src/admins.js';
import { PLACES } from '../src/map.js';
import { makeVoices } from '../src/voices/index.js';
import { TURN } from '../src/voices/chains.js';
import { wayOf, WAYS, suits } from '../src/voices/habits.js';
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
        assert.equal(at.get(x.speaker)?.place, x.place, `${tell} said somewhere else`); if (!(x.answers && why.chain && x.place === 'cells')) assert.notEqual(at.get(x.speaker).doing, 'held', `${tell} said in the cells`); // a prisoner only answers whoever is asking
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
  assert.ok(day > 3 && day < 6, `${day.toFixed(1)} lines a day`); assert.ok(quietest > 1.2 * DAYS && most < 8 * DAYS, `between ${quietest} and ${most} lines in a run`);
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

test('lines from earlier runs give way to new ones', () => {
  const first = play('memory', 'steady', (w, v) => v.hear(w)).v.used(), w = makeWorld('memory-2', R), v = makeVoices(w, { used: first }), old = new Set(first); let n = 0, again = 0;
  for (let i = 0; i < 50; i++) { stepPart(w, i % 5 ? undefined : ADMINS.steady); for (const x of v.hear(w)) if (!x.answers) { n++; if (old.has(v.why(x.id).template)) again++; } } assert.ok(n > 15 && again / n < 0.2, `${again} of ${n} are old`);
});

// A reader can only follow what has a beginning, and not too much of it.
test('stories: few, begun plainly, with the cause heard first, and closed', () => {
  let people = 0, places = 0, runs = 0, due = 0, closed = 0; const free = [], all = [];
  for (const a in ADMINS) for (let s = 0; s < 6; s++) {
    const heard = {}, homes = new Set(), ends = new Set(), { w, v } = play(`story-${s}`, a, (w, v) => { for (const x of v.hear(w)) { const y = v.why(x.id), tell = `story-${s} ${a} day ${w.day}: "${x.text}" (${y.key})`; if (x.answers) continue; all.push(1); if (y.story === null) { free.push(1); continue; }
      const h = heard[y.story] ??= []; homes.add(w.people[y.story].household);
      if (/^(arrest\.(why|again)|release|released|held|informer|questioning)/.test(y.key) && !y.news) assert.ok(h.some(k => k.startsWith('arrest')), `${tell}: nobody said there was an arrest`);
      if (/^(burial|death\.(why|kin|heard))/.test(y.key)) assert.ok(h.some(k => k.startsWith('death')), `${tell}: nobody said there was a death`);
      if (/^(better|nodose)/.test(y.key)) assert.ok(h.some(k => /^(failing|sick|nurse|cough|accident|triage)/.test(k)), `${tell}: nobody said there was anything wrong`);
      if (y.key.startsWith('last.')) { assert.ok(w.day >= (y.chain ? 25 : 27), tell); ends.add(y.story); } else assert.ok(y.chain || !ends.has(y.story) || y.news || /^(death|escape|release)/.test(y.key), `${tell}: after the last line`);
      h.push(y.key); } });
    runs++; people += Object.keys(heard).length; places += homes.size; assert.ok(homes.size <= 12, `${homes.size} homes in story-${s} ${a}`);
    for (const id in heard) if (heard[id].length > 5 && !w.people[id].dead) { due++; if (ends.has(+id)) closed++; } }
  assert.ok(places / runs <= 9, `${(places / runs).toFixed(1)} homes`); assert.ok(people / runs < 16, `${(people / runs).toFixed(1)} people followed`); assert.ok(free.length / all.length < 0.25, `${free.length} of ${all.length} belong to nobody`); assert.ok(closed / due > 0.6, `${closed} of ${due} got a last line`);
});

test('the end counts the living as the game does, and a taken office has its own words', () => {
  const { w, v } = play('end', 'harsh', (w, v) => v.hear(w)), living = w.people.filter(p => !p.gone && (!p.dead || p.kept)), held = living.filter(p => p.held).length, x = v.ending(w).at(-1);
  assert.equal(x.text, `${w.people.length} names. ${living.length} answered${held ? `, ${held} of them from the cells` : ''}.`);
  const b = play('end-2', 'soft', (w, v) => v.hear(w)); b.w.crowded = 4; const own = new Set(pools['end.stormed'].map(t => t.parts[0])); assert.ok(b.v.ending(b.w).filter(x => own.has(x.text)).length >= 2);
});

test('a way of speaking lasts, and age is respected', () => {
  const old = { t: { age: 60, solitary: 0, guarded: 0 }, ties: {} }, young = { t: { age: 26, solitary: 0, guarded: 0 }, ties: {} };
  assert.ok(suits('They gave me a medal, you know. Years ago.', old)); assert.ok(!suits('They gave me a medal, you know. Years ago.', young));
  assert.ok(!suits('Put the light out, love.', old, null, { id: 4, t: { age: 40 } }));
  const w = makeWorld('habit', R); for (const p of w.people) { const h = wayOf(p, {}); assert.equal(h, wayOf(p, {})); if (p.t.age <= 12) assert.equal(h, null); else assert.ok(WAYS[h]); }
});

// Whoever is taken, dies or gets away is missed by one person until the end; news is news once; and one thing in a run is never explained.
test('somebody is missed, nobody is told twice, and one thing stays hidden', () => {
  let due = 0, kept = 0, hidden = 0, runs = 0;
  for (const a in ADMINS) for (let s = 0; s < 6; s++) { const miss = {}, ends = {}, first = {}, knows = new Set(), kinds = new Set(), n = {}; runs++;
    const { w } = play(`miss-${s}`, a, (w, v) => { for (const x of v.hear(w)) { const y = v.why(x.id), tell = `miss-${s} ${a} day ${w.day}: "${x.text}" (${y.key})`;
      assert.ok(!/\b(my|your) (son|daughter|brother|sister|mother|father|wife|husband) [A-Z]/.test(x.text), `${tell}: a label`); if (y.hidden) { kinds.add(y.hidden); n[y.key] = (n[y.key] ?? 0) + (x.answers ? 0 : 1); } if (x.answers) continue;
      if (y.story !== null) { if (/^(arrest\.(first|kin|heard|again)|death\.(first|kin|heard|cells)|escape\.(first|kin|heard|knew))/.test(y.key) && (w.people[y.story].dead || w.people[y.story].gone || w.people[y.story].held)) first[y.story] ??= w.day;
        if (y.key.startsWith('miss.') && y.key !== 'miss.back') miss[y.story] = (miss[y.story] ?? 0) + 1; if (/^last\.(held|dead|gone)$/.test(y.key)) ends[y.story] = true; }
      if (/^(arrest|death)\.(first|heard|why$)/.test(y.key) && y.event !== null) { const f = `${y.key.endsWith('.why') ? 'why' : 'that'}:${y.event}`; assert.ok(!knows.has(`${x.listener}:${f}`), `${tell}: they had been told`); knows.add(`${x.listener}:${f}`); knows.add(`${x.speaker}:${f}`); } } });
    assert.ok(kinds.size <= 1); hidden += kinds.size; for (const k in n) assert.ok(n[k] <= 1, `${k} came twice`);
    for (const id in first) { const p = w.people[id]; if (first[id] > 18 || !(p.dead || p.gone || p.held) || (p.dead || p.gone || p.held.since) > first[id]) continue; due++; assert.ok((miss[id] ?? 0) <= 2, `miss-${s} ${a}: ${p.name} was remembered ${miss[id]} times`); if (ends[id]) kept++; } }
  assert.ok(kept / due > 0.6, `${kept} of ${due} were missed to the end`); assert.ok(hidden / runs > 0.5, `something hidden in ${hidden} of ${runs}`);
});

// What has begun comes to something or somebody says that nothing came of it, a line that needs an earlier one comes after it, and nobody we follow is forgotten.
test('what is begun is finished, in order', () => {
  let begun = 0, ended = 0; const END = { arrest: /^(release|released|miss\.back|death|last\.|escape)/, ill: /^(better|death|last\.)/, taking: /^(arrest|theft\.quiet|last\.|amends)/, petition: /^(granted|ignored|petition\.nothing|release)/, small: /^(last|miss|death)/ };
  const BEGIN = { arrest: /^arrest/, ill: /^(failing|sick|nurse|cough|accident)/, taking: /^(theft|hoard)/, petition: /^petition/, small: /^small\.(?!pastime)/ };
  for (const a in ADMINS) for (let s = 0; s < 16; s++) { const st = {}, heard = {}, steps = {}, hid = [];
    const { w, v } = play(`finish-${s}`, a, (w, v) => {
      for (const x of v.hear(w)) { const y = v.why(x.id), tell = `finish-${s} ${a} day ${w.day}: "${x.text}" (${y.key})`;
        if (x.answers) continue; if (y.chain) { const d = steps[y.chain] ??= []; if (/^(again\.|nothing$|end$)/.test(y.step) && !/^last\.leave/.test(y.key)) assert.ok(d.length, `${tell}: nothing was begun`); if (y.step.startsWith('again.')) assert.ok(d.includes(y.step.slice(6)), `${tell}: taken up again, and never said`); d.push(y.step); }
        else if (y.hidden) { const n = +y.key.split('.')[2]; if (!(n === 1)) assert.ok(hid.length, `${tell}: the first one was not heard`); hid.push(y.key); }
        else if (y.story !== null) { const h = st[y.story] ??= []; h.push(y.key); }
        heard[y.key] = true; } });
    for (const c of v.chains()) if (steps[`${c.id}:${c.k}`]) { begun++; if (c.ended || c.done.size > 2) ended++; }
    for (const id in st) for (const k in BEGIN) { const i = st[id].findIndex(q => BEGIN[k].test(q)); if (i < 0) continue; begun++; if (st[id].slice(i + 1).some(q => END[k].test(q))) ended++; } }
  assert.ok(ended / begun > 0.88, `${ended} of ${begun} were finished`);
});

// A story turns on one line. For every thread whose act, turn or reckoning happened: was it said, and near the time?
// The act of a betrayal comes before the arrest, as an innocent question. The leaving is spoken of that day or in the two days after. Whoever comes home is met.
function moments(w, v, log) {
  const out = [], here = i => w.people[i] && !w.people[i].dead && !w.people[i].gone;
  for (const c of v.chains()) { if (!c.on) continue; const id = `${c.id}:${c.k}`, has = (re, from = 0, to = 99) => log.some(x => x.chain === id && re.test(x.step.replace(/^again\./, '')) && x.day >= from && x.day <= to), add = (m, ok) => out.push({ thread: id, m, ok });
    if (c.k === 'name' || c.k === 'cells') { const told = w.ev[c.ev], taken = w.ev.find(e => e.type === 'arrest' && e.target === c.b && e.id > told.id); if (!taken || taken.day > 25) continue;
      add('act', has(/^(give|sense)$/, 0, taken.day)); add('turn', log.some(x => x.about === c.b && /^arrest\.(?!police)/.test(x.key) && x.day >= taken.day && x.day <= taken.day + 2)); if (here(c.a) || here(c.b)) add('reckoning', has(/^(face|tell|faced|hit|back|answer|end|nothing)$/)); }
    else if (c.k === 'leave' && c.bond?.on && c.bond.on <= 26) { const on = c.bond.on; add('act', has(/^(ask|yes)$/, 0, on)); add('turn', has(/^(out|caught|stood|neither|stuck|alone|without|door|unpack)$/, on, on + 2) || log.some(x => [c.a, c.b].includes(x.about) && /^escape\./.test(x.key) && x.day >= on && x.day <= on + 2)); if (here(c.a) && here(c.b)) add('reckoning', has(/^(day|after|night)$/)); }
    else if (c.k === 'paper') { const f = k => w.ev.find(e => e.type === k && e.source === c.ev), lands = f('paper-lands'), ends = f('paper-ends'); add('act', has(/^sign$/)); if (lands?.day < 29) add('turn', has(/^lands$/)); if (ends?.day < 29) add('reckoning', has(/^(torn|stands|understood|kept|too-late)$/)); }
    else if (c.k === 'debt') { add('act', has(/^(ask|lend)$/)); if (['paid', 'broken'].includes(c.bond.shut)) add('reckoning', has(/^(paid|broke|give|knock|grave|lamp)$/)); }
    else if (c.k === 'blamed') { add('act', has(/^(count|by)$/)); add('reckoning', has(/^(face|own|clear|lied|end|nothing)$/)); }
    else if (c.k === 'hush') { add('act', has(/^ask$/)); if (c.bond.shut === 'told' || w.people[c.b].dead) add('reckoning', has(/^(told|late|knows)$/)); } }
  for (const th of v.stories()) for (const e of w.ev) if (e.type === 'release' && e.about === th.who && e.day <= 28 && !w.people[th.who].dead && th.heard.some(h => /^arrest/.test(h.key) && h.day <= e.day) && !w.ev.some(q => q.type === 'arrest' && q.target === th.who && q.day === e.day))
    out.push({ thread: `home ${th.who} ${e.id}`, m: 'return', ok: log.some(x => [x.speaker, x.about, x.listener].includes(th.who) && /^(release|released|miss\.back|ple\.(yes|who)|nam\.home)/.test(x.key) && x.day >= e.day && x.day <= e.day + 2) });
  return out;
}

test('the act, the turn, the reckoning and the return are heard, and nobody we follow falls silent', () => {
  const T = { act: [0, 0], turn: [0, 0], reckoning: [0, 0], return: [0, 0] }, threads = {}; let runs = 0, lines = 0, followed = 0, silent = 0;
  for (const a in ADMINS) for (let s = 0; s < SEEDS; s++) { runs++; const log = [], free = {}, { w, v } = play(`moment-${s}`, a, (w, v) => { if (w.part === 'sleep') for (const p of w.people) if (!p.dead && !p.gone && !p.held) (free[p.id] ??= new Set()).add(w.day); for (const x of v.hear(w)) { const y = v.why(x.id); lines++; log.push({ day: x.day, speaker: x.speaker, listener: x.listener, key: y.key, step: y.step ?? '', chain: y.chain, about: y.about }); } });
    for (const { thread, m, ok } of moments(w, v, log)) { T[m][0]++; if (ok) T[m][1]++; const k = `${a} ${s} ${thread}`; threads[k] = (threads[k] ?? true) && !!ok; }
    // Silent: more than five days, when the person was free, between lines by or about them, from when their story begins to the end of the winter.
    const from = {}; for (const th of v.stories()) from[th.who] = th.began; for (const c of v.chains()) if (c.on && (c.k !== 'leave' || c.bond)) { const d = log.find(x => x.chain === `${c.id}:${c.k}`)?.day; if (d) for (const i of [c.a, c.b]) if (Number.isInteger(i)) from[i] = Math.min(from[i] ?? 99, d); }
    for (const id in from) { const days = log.filter(x => (x.speaker === +id || x.about === +id) && x.day >= from[id]).map(x => x.day); if (!days.length) continue; followed++; days.push(DAYS + 1); let worst = 0; for (let i = 1; i < days.length; i++) { let n = 0; for (let d = days[i - 1] + 1; d < days[i]; d++) if (free[id]?.has(d)) n++; worst = Math.max(worst, n); } if (worst > 5) silent++; } }
  for (const [m, least] of [['act', 0.95], ['turn', 0.88], ['reckoning', 0.82], ['return', 0.88]]) assert.ok(T[m][1] / T[m][0] > least, `${m}: ${T[m][1]} of ${T[m][0]} were heard`);
  const all = Object.values(threads), whole = all.filter(Boolean).length; assert.ok(whole / all.length > 0.86, `${whole} of ${all.length} threads had every moment`);
  assert.ok(silent / followed < 0.1, `${silent} of ${followed} were silent for more than five days`); assert.ok(followed / runs < 12.5, `${followed / runs} people followed`); assert.ok(lines / runs < 135, `${lines / runs} lines a run`);
});

// When somebody is taken, let out, dies or is gone, their own do not pass over it: said that day or the next, by one of the family if any of them is there to say it.
// Counted for everybody with a husband, wife, parent, child, brother or sister whom we follow, or have heard three times.
test('nobody passes over what happened to their own', () => {
  const KIN = ['spouse', 'parent', 'child', 'sibling'], SAYS = { arrest: /^arrest\.(?!police|taken)/, release: /^(release|released|miss\.back|ple\.yes)/, death: /^(death|hus\.late)/, gone: /^(escape\.(?!failed)|sent|lea\.(one|two|without))/ }, WAS = { arrest: 'arrest', release: 'release', death: 'death', escape: 'gone', transfer: 'gone' };
  const PART = ['morning', 'work', 'evening', 'night', 'sleep'], all = {}; let there = 0, own = 0, first = 0, jokes = 0, runs = 0;
  for (const a in ADMINS) for (let s = 0; s < 26; s++) { runs++; const log = [], known = {}, out = {}, { w, v } = play(`own-${s}`, a, (w, v) => { for (const x of v.hear(w)) { const y = v.why(x.id); log.push({ ...x, key: y.key, about: y.about, chain: y.chain }); } if (w.part === 'sleep') known[w.day] = new Set(v.cast()); for (const p of w.people) if (p.dead && !p.kept) out[p.id] ??= [w.day, w.part]; });
    const kin = (p, x) => KIN.includes(p.ties[x]?.kind), at = (p, d) => p.t.age > 5 && (!p.dead || p.dead > d) && (!p.gone || p.gone > d) && !w.ev.some(q => q.type === 'arrest' && q.target === p.id && q.day <= d && !w.ev.some(z => z.type === 'release' && z.about === p.id && z.id > q.id && z.day <= d));
    for (const e_ of w.ev) { const x = e_.type === 'arrest' ? e_.target : e_.about ?? e_.target, k = WAS[e_.type]; if (k === 'death' && !out[x]) continue; const e = k === 'death' && out[x][0] > e_.day ? { ...e_, day: out[x][0], part: out[x][1] } : e_; // a hidden death counts from the day it comes out
      if (!k || !w.people[x] || e.day >= DAYS || (k === 'gone' && w.people[x].gone !== e.day)) continue;
      const F = w.people.filter(p => p.id !== x && kin(p, x)); if (!F.some(p => known[e.day].has(p.id) || log.filter(q => q.speaker === p.id && q.day <= e.day).length >= 3)) continue;
      const hit = log.filter(q => (q.about === x || (k === 'release' && [q.speaker, q.listener].includes(x))) && SAYS[k].test(q.key) && (q.day === e.day + 1 || (q.day === e.day && PART.indexOf(q.part) >= PART.indexOf(e.part ?? 'morning')))), z = all[k] ??= [0, 0]; z[0]++; if (hit.length) z[1]++;
      if (F.some(p => at(p, e.day) && at(p, e.day + 1))) { there++; if (hit.some(q => F.some(p => p.id === q.speaker) || q.speaker === x)) own++; }
      // And afterwards their small talk rests.
      const said = hit.find(q => F.some(p => p.id === q.speaker)); if (said && k !== 'release') for (const q of log) if (F.some(p => p.id === q.speaker) && (q.day === said.day + 1 || q.day === said.day + 2) && !q.answers) { first++; if (/^(idle|small|mid\.(?!held|grief)|cap\.|fac\.)/.test(q.key) && !w.ev.some(z => z.day >= said.day && z.day <= q.day && z.type === 'release')) jokes++; } } }
  assert.ok(runs > 100); for (const k in all) assert.ok(all[k][1] / all[k][0] > 0.95, `${k}: ${all[k][1]} of ${all[k][0]} were spoken of in time`);
  assert.ok(own / there > 0.95, `${own} of ${there} by the family`); assert.ok(jokes / first < 0.02, `${jokes} of ${first} lines after it were small talk`);
});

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

// Small faults that readers named more than once.
test('news once, an answer at home, no jokes beside a loss', () => {
  const KIN = ['spouse', 'parent', 'child', 'sibling']; let grave = 0, answered = 0, news = 0, again = 0, near = 0, jokes = 0;
  for (const a in ADMINS) for (let s = 0; s < 8; s++) { const log = [], told = {}, things = {}, { w } = play(`once-${s}`, a, (w, v) => { for (const x of v.hear(w)) { const y = v.why(x.id); log.push({ ...x, key: y.key, about: y.about, way: y.way }); assert.ok(!/\b(?!He|She|It|That|There|What|Who|Where|Nobody|Everybody)[A-Z][a-z]+'s (dead|gone|been|home|back)\b/.test(x.text), x.text); } });
    const kin = (p, q) => KIN.includes(w.people[p]?.ties[q]?.kind), lost = (i, d) => w.ev.some(e => (e.type === 'arrest' || e.type === 'death') && d > e.day && d - e.day <= 2 && kin(i, e.target) && !(e.type === 'arrest' && w.ev.some(z => z.type === 'release' && z.about === e.target && z.id > e.id && z.day <= d)));
    for (const x of log) { if (x.answers) continue; const S = w.people[x.speaker], L = w.people[x.listener]; if (!L) continue;
      if (/^(lea\.(want|took|pocket|found))/.test(x.key)) things[x.key === 'lea.took' || x.key === 'lea.found' ? x.about : x.speaker] = (things[x.key === 'lea.took' || x.key === 'lea.found' ? x.about : x.speaker] ?? 0) + 1;
      if (/^(arrest|death|escape|sent)\.own/.test(x.key) && L.t.age > 5 && (S.household === L.household || kin(L.id, S.id))) { grave++; if (log.some(q => q.answers === x.id)) answered++; }
      const k = /^(arrest|death)\.(own|first|heard|kin|again)/.exec(x.key)?.[1]; if (k) { news++; const f = `${k}${x.about}:${w.ev.filter(e => e.type === k && e.target === x.about && e.day <= x.day).length}`, t = told[f] ??= { day: -1, who: new Set() }; if (t.day === x.day || t.who.has(x.listener)) again++; t.day = x.day; t.who.add(x.speaker).add(x.listener); }
      if (lost(x.speaker, x.day) || lost(x.listener, x.day)) { near++; if (x.way === 'dry' && !/own|after/.test(x.key)) jokes++; } }
    for (const id in things) assert.ok(things[id] <= 2, `once-${s} ${a}: ${w.people[id].name}'s keepsake ${things[id]} times`); }
  assert.ok(answered / grave > 0.9, `${answered} of ${grave} answered`); assert.ok(again / news < 0.01, `${again} of ${news} told twice`); assert.ok(jokes / near < 0.01, `${jokes} of ${near} dry beside a loss`);
});

// Nobody hears everything: most of what is missed is said at home. So what a story turns on is also said outside or at work, by then or later.
test('a missed line at home does not lose a thread', () => {
  let all = 0, out = 0; for (const a in ADMINS) for (let s = 0; s < 6; s++) { const turns = {}; play(`miss-home-${s}`, a, (w, v) => { for (const x of v.hear(w)) { const y = v.why(x.id), kind = /^(arrest|death|escape)\./.exec(y.key)?.[1] ?? { held: 'arrest', dead: 'death', gone: 'escape' }[/^(?:miss|last)\.(held|dead|gone)/.exec(y.key)?.[1]] ?? (/^eco/.test(y.key) && !y.chain ? 'escape' : null);
      const step = y.chain ? y.step.replace(/^again\./, '') : null, k = step ? TURN.has(step) && `${y.chain} ${step}` : kind && `${kind} ${y.story}`; if (k) turns[k] = turns[k] || !/^(home|cells)/.test(x.place); } });
    for (const k in turns) { all++; if (turns[k]) out++; } }
  assert.ok(out / all > 0.75, `${out} of ${all} turning points were said outside a home`);
});

// Somebody wants something, does something for it, and it comes to something. Four people at most.
test('chains: a want, an act and a result, between few people', () => {
  let runs = 0, result = 0, faced = 0; const kinds = new Set(), RESULT = /^(out|caught|stood|without|neither|stuck|alone|unpack|paid|broke|give|stove|echo|shamed|grave|found|face|tell|hit|back|yes|letx|no|told|late|whole|lie|says|meet|pumpend|stays|left|two)$/;
  for (const a in ADMINS) for (let s = 0; s < 6; s++) { runs++; const first = {}, { v } = play(`chain-${s}`, a, (w, v) => { for (const x of v.hear(w)) { const y = v.why(x.id); if (!y.chain || x.answers) continue; const tell = `chain-${s} ${a} day ${w.day}: "${x.text}" (${y.chain} ${y.step})`, c = v.chains()[+y.chain.split(':')[0]];
      assert.ok(c.people.length <= 4, `${tell}: ${c.people.length} people`); assert.ok(!(first[y.chain] ??= new Set()).has(y.step), `${tell}: this step came twice`); first[y.chain].add(y.step); } });
    let n = 0; for (const c of v.chains()) if (c.on && (c.k !== 'leave' || c.bond)) { if (c.done.size > 1 && [...c.done].some(d => RESULT.test(d) && !(d === 'give' && c.k !== 'debt'))) { n++; kinds.add(c.k); } if (c.done.has('face')) faced++; } if (n) result++; }
  assert.ok(result / runs > 0.85, `something came of something in ${result} of ${runs} runs`); assert.ok(kinds.size >= 7, [...kinds].join()); assert.ok(faced > 5, `${faced} were told to their face`);
});

test('urgent choices', () => {
  const w = makeWorld('urgent', R), v = makeVoices(w); stepPart(w, ADMINS.steady); const guard = w.people.find(p => p.post === 'police').id, who = w.people.find(p => p.t.age > 20).id, other = w.people.find(p => p.t.age > 20 && p.id !== who && p.id !== guard).id;
  for (const kind of ['thief', 'boiler', 'bag', 'bread', 'free', 'arrest', 'accused', 'strike', 'levy', 'sick', 'speak', 'fence']) { const x = v.urgent(w, { kind, who: kind === 'arrest' ? guard : who, about: other }); assert.ok(x && x.text.length <= MAX && !/[{}]/.test(x.text), kind); }
  assert.equal(v.urgent(w, { kind: 'nonsense', who }), null);
});

test('the lines themselves', () => {
  let n = 0; for (const k in pools) for (const t of pools[k]) { n++; assert.ok(t.parts.length <= 2, t.id); for (const p of t.parts) { assert.ok(/^["A-Z{0-9]/.test(p) && /[.?!:]"?$/.test(p), `${k}: ${p}`); assert.ok(p.replace(/\{(he|him|his)\}/gi, 'her').replace(/\{[nmkb]\}/g, '12').replace(/\{\w+\}/g, 'Teodor').length <= (/^(capital|office)/.test(k) ? 100 : MAX + 4), `${k}: ${p}`); assert.ok(!/k[oö]kt|overcook/i.test(p)); } }
  // These were said to people who could not know what was meant. A line that leads a story names the thing.
  for (const k in pools) for (const t of pools[k]) assert.ok(!["You never skip one.", "There's no note.", "I'll say it if you won't.", "That wasn't wear. I've seen wear."].includes(t.parts[0]) && !/^You'll look after (it|them|\{it\})/.test(t.parts[0]), `${k}: ${t.id} points at nothing`);
  for (const k in pools) if (/^(escape\.first|lea\.ask)/.test(k)) for (const t of pools[k]) assert.ok(/fence|drain/.test(t.id), `${k}: ${t.id} does not say what is crossed`);
  // Longer than MAX is never said, however good it is: with a name of five letters every line has to fit.
  const five = { he: 'he', him: 'him', his: 'his', He: 'He', His: 'His', n: 'four', word: 'postcard', vn: "Anton's name", why: 'the bread' }; for (const k in pools) for (const t of pools[k]) if (t.way) assert.ok(t.parts[0].replace(/\{(\w+)\}/g, (a, b) => five[b] ?? 'Anton').length <= MAX, `${k}: ${t.id} is too long to be said`);
  assert.ok(n > 400); assert.throws(() => parse({ 'home.cold': 'Again.' }));
  const files = readdirSync(new URL('../src/voices/', import.meta.url), { recursive: true }).filter(f => f.endsWith('.js'));
  for (const f of files) assert.ok(!/node:|\bprocess\b|\bfetch\(|Math\.random|Date\.now/.test(readFileSync(new URL('../src/voices/' + f, import.meta.url), 'utf8')), `${f} needs more than a browser has`);
});

// Everybody has one way of speaking and keeps it, and several are heard in every run. It is strong at a turning point and under pressure, and light otherwise: in every line it would be a tic. Most of what is said belongs to a thread.
test('ways of speaking: one each, all of them heard, strong where it matters, and little talk beside the threads', () => {
  for (const k in WAYS) assert.ok(Object.values(pools).filter(a => a.some(t => t.way === k)).length > 100, `${k} has too few lines`);
  const seen = {}; let all = 0, side = 0, own = 0, adult = 0, plain = 0; const at = { strong: [0, 0], light: [0, 0] };
  for (const a in ADMINS) for (let s = 0; s < 6; s++) { const has = {}, { v } = play(`ways-${s}`, a, (w, v) => { for (const x of v.hear(w)) { const way = v.ways()[x.speaker], y = v.why(x.id); all++; if (!y.chain && (y.story === null || /^small/.test(y.key))) side++;
      if (w.people[x.speaker].t.age <= 12) continue; adult++; if (!x.answers) { const z = at[y.strong ? 'strong' : 'light']; z[0]++; if (y.way) z[1]++; } assert.ok(way && (has[x.speaker] ??= way) === way, `${w.people[x.speaker].name} changed`); if (y.way) { own++; if (!y.shaken) assert.equal(y.way, way, x.text); seen[way] = (seen[way] ?? 0) + 1; } else if (y.plain) plain++; else if (!y.any && !y.shaken) assert.ok(WAYS[way].own(x.text.replace(/\bmy (mother|father)\b/gi, 'Anton')), `"${x.text}" is not how ${way} speaks`); } });
    assert.ok(new Set(Object.values(v.ways())).size >= 5); }
  for (const k in WAYS) assert.ok(seen[k] / own > 0.06, `${k}: ${seen[k]} of ${own}`); assert.ok(side / all < 0.14, `${side} of ${all} belong to no thread`); assert.ok(plain / adult < 0.12, `${plain} of ${adult} are plain, because a way has no line for a step`); const share = k => at[k][1] / at[k][0]; assert.ok(share('strong') > 0.88, `${share('strong')} of the lines that matter are in a way of their own`); assert.ok(share('light') > 0.25 && share('light') < 0.55, `${share('light')} of the others are`);
});

// After an escape somebody who was left behind says what is known, which may be that nobody knows.
test('those who got out are spoken of', () => {
  let out = 0, said = 0; for (const a in ADMINS) for (let s = 0; s < 8; s++) { let spoken = false; const { w } = play(`gone-${s}`, a, (w, v) => { for (const x of v.hear(w)) { const k = v.why(x.id).key; if (/^(gone\.known|miss\.gone|last\.gone|eco\.out|lea\.(one|two)|escape\.(first|kin|heard))/.test(k)) spoken = true; } }); if (w.ev.some(e => e.type === 'escape' && e.day <= 26 && w.people[e.actor].gone)) { out++; if (spoken) said++; } }
  assert.ok(out > 5 && said / out > 0.8, `${said} of ${out}`);
});
