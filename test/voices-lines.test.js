// The spoken lines: short, whole, said by somebody who is there, never twice in a run, in ways of speaking that last, and without a mark on the simulation.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { load } from '../src/load.js';
import { makeWorld, step, stepPart } from '../src/kernel/sim.js';
import { ADMINS } from '../src/admins.js';
import { PLACES } from '../src/map.js';
import { makeVoices } from '../src/voices/index.js';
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
