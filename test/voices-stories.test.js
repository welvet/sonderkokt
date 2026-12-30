// Stories: they begin plainly, turn where they can be heard, and come to something.
import test from 'node:test';
import assert from 'node:assert/strict';
import { load } from '../src/load.js';
import { makeWorld, stepPart } from '../src/kernel/sim.js';
import { ADMINS } from '../src/admins.js';
import { makeVoices } from '../src/voices/index.js';

const R = await load(), DAYS = 30, SEEDS = 12;
function play(seed, admin, each) { const w = makeWorld(seed, R), v = makeVoices(w); for (let i = 0; i < DAYS * 5; i++) { stepPart(w, i % 5 ? undefined : ADMINS[admin]); each(w, v); } return { w, v }; }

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

// Somebody wants something, does something for it, and it comes to something. Four people at most.
test('chains: a want, an act and a result, between few people', () => {
  let runs = 0, result = 0, faced = 0; const kinds = new Set(), RESULT = /^(out|caught|stood|without|neither|stuck|alone|unpack|paid|broke|give|stove|echo|shamed|grave|found|face|tell|hit|back|yes|letx|no|told|late|whole|lie|says|meet|pumpend|stays|left|two)$/;
  for (const a in ADMINS) for (let s = 0; s < 6; s++) { runs++; const first = {}, { v } = play(`chain-${s}`, a, (w, v) => { for (const x of v.hear(w)) { const y = v.why(x.id); if (!y.chain || x.answers) continue; const tell = `chain-${s} ${a} day ${w.day}: "${x.text}" (${y.chain} ${y.step})`, c = v.chains()[+y.chain.split(':')[0]];
      assert.ok(c.people.length <= 4, `${tell}: ${c.people.length} people`); assert.ok(!(first[y.chain] ??= new Set()).has(y.step), `${tell}: this step came twice`); first[y.chain].add(y.step); } });
    let n = 0; for (const c of v.chains()) if (c.on && (c.k !== 'leave' || c.bond)) { if (c.done.size > 1 && [...c.done].some(d => RESULT.test(d) && !(d === 'give' && c.k !== 'debt'))) { n++; kinds.add(c.k); } if (c.done.has('face')) faced++; } if (n) result++; }
  assert.ok(result / runs > 0.85, `something came of something in ${result} of ${runs} runs`); assert.ok(kinds.size >= 7, [...kinds].join()); assert.ok(faced > 5, `${faced} were told to their face`);
});
