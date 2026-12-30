// The game as the screen uses it. RUNS=30 node --test test/game.test.js plays the full set.
import test from 'node:test'; import assert from 'node:assert/strict'; import { readFileSync } from 'node:fs';
import { newGame, restore, DOING, SCENES } from '../src/game.js'; import { PLAYERS } from '../src/admins.js'; import { makeVoices } from '../src/voices/index.js'; import { PLACES } from '../src/map.js'; import { packList, packsOnDisk } from '../tools/packs.js';
const RUNS = +(process.env.RUNS || 5), J = JSON.stringify;
function play(seed, name, each, opts) { const g = newGame(seed, opts); let p; do { PLAYERS[name](g); p = g.play(); each?.(p, g); } while (!p.over); return g; }
function walk(x, f, path = []) { f(x, path); if (x && typeof x === 'object') for (const k in x) walk(x[k], f, [...path, k]); }

test('src/packs.js lists every rule file (if not: node tools/packs.js)', () => assert.equal(packsOnDisk(), packList()));

test('everything game.js loads runs in a browser', () => {
  const seen = new Set(), visit = u => { if (seen.has(u.href)) return; seen.add(u.href); const s = readFileSync(u, 'utf8'); assert.doesNotMatch(s, /Math\.random|Date\.now|new Date|process\.|require\(/, u.pathname.split('/').pop());
    for (const [, x] of s.matchAll(/(?:^|; ?)(?:import|export) [^'\n;]*?from '([^']+)'/gm)) { assert.match(x, /^\.\.?\//, `${x} in ${u.pathname.split('/').pop()}`); visit(new URL(x, u)); } };
  visit(new URL('../src/game.js', import.meta.url)); assert.ok(seen.size > 40);
});

for (const name in PLAYERS) test(`${RUNS} runs with the player "${name}"`, () => {
  let days = 0, urgent = 0, busy = 0, dead = 0, early = 0; const ends = {};
  for (let i = 0; i < RUNS; i++) { const per = {}; const g = play('g' + i, name, (p, g) => {
      for (const s of p.stays) { assert.ok(DOING.includes(s.doing)); assert.ok(PLACES[s.place]); } for (const s of p.scenes) { assert.ok(SCENES.includes(s.kind)); assert.ok(PLACES[s.place]); }
      for (const r of p.reports) assert.ok(r.text.length <= 100 && !/undefined|null|NaN/.test(r.text), r.text);
      for (const u of p.urgent) { if (!u.kind.startsWith('ask-')) per[p.day] = (per[p.day] || 0) + 1; assert.ok(u.line.text.length <= 100); assert.ok(u.options.length >= 2 && u.options.length <= 4); assert.ok(u.options.some(o => o.id === u.silent)); assert.notEqual(u.until, p.part); }
    }); const e = g.end(); days += e.days; dead += e.counts.dead; ends[e.over.kind] = (ends[e.over.kind] || 0) + 1; if (e.over.kind !== 'done') early++; assert.ok(e.people.length && e.people.length <= 6);
    for (const d in per) { urgent += per[d]; busy++; assert.ok(per[d] <= 2); } }
  console.log(name, J(ends), `days ${(days / RUNS).toFixed(1)}, dead ${(dead / RUNS).toFixed(1)}, urgent ${(urgent / RUNS).toFixed(1)}`);
  assert.ok(busy < 0.5 * days, 'most days have no choice that is an emergency'); if (name === 'nothing') assert.ok(dead / RUNS < 8 && early < RUNS, 'silence is bad, not absurd');
});

test('the same seed and orders give the same run, and a saved game continues as if nothing had happened', () => {
  const full = play('same', 'random'); assert.equal(J(play('same', 'random').end()), J(full.end()));
  for (const stop of [1, 23, 61]) { let g = newGame('same'), h = null; for (let i = 0; !g.told().over; i++) { PLAYERS.random(g); if (i === stop) { h = restore(JSON.parse(J(g.save()))); assert.equal(J(h.told().orders.map(({ id, ...o }) => o)), J(g.told().orders.map(({ id, ...o }) => o))); } else if (h) PLAYERS.random(h); const a = g.play(); if (h) assert.equal(J(h.play()), J(a)); }
    assert.equal(J(h.end()), J(g.end())); }
  const s = newGame('same'); s.play(); const bad = s.save(); bad.sum++; assert.throws(() => restore(bad), /other rules/);
});

test('the voices only listen', () => {
  const day = voices => { const g = newGame('voices', voices), out = []; for (let i = 0; i < 60; i++) { const { lines, sheet, letters, urgent, ...p } = g.play(); out.push(p); } return J([out, g.sum()]); }; assert.equal(day({ voices: null }), day({}));
  const g = play('voices', 'steady', p => { for (const l of [...p.lines, ...p.sheet, ...p.letters]) assert.ok(l.text.length <= 100 && !/undefined|[{}]/.test(l.text), l.text); }); assert.ok(g.end().lines.length);
});

test('nothing hidden can be reached', () => {
  let W = null; const voices = w => { W = w; return makeVoices(w); };
  const KEYS = new Set('day part over next people numbers rules petitions urgent orders reports warnings id name first sex age job post block household home family kind status file signs key value unit by ration levy patrols closed closable person free until place line who text options silent answer type to on yes stays doing with scenes weight dark lines scene sheet letters level fresh counts living held dead missing levySent levyDue arrests days last subjects about answers says names deed by stores food mouths harvest eats full short thin half levy due sent light stays all none next guards cells free held of soon came ask'.split(' '));
  const look = x => { assert.equal(J(JSON.parse(J(x))), J(x)); walk(x, (v, path) => { assert.notEqual(typeof v, 'function'); if (path.length && isNaN(path.at(-1))) assert.ok(KEYS.has(path.at(-1)), `unexpected key ${path.join('.')}`); if (typeof v === 'number') assert.ok(Number.isInteger(v), `${path.join('.')} = ${v} is not something a person would say`); });
    const s = J(x, (k, v) => ['people', 'stays'].includes(k) ? 0 : v).toLowerCase(); for (const e of W.ev) if (e.day > W.day - 3 && !e.pub && e.label !== e.type && e.label.length > 12) assert.ok(!s.includes(J(e.label).slice(1, -1).toLowerCase()), `a secret event is told: ${e.label} in ${s.match(new RegExp(`.{80}${e.label}.{40}`, "i"))}`); };
  for (const name of ['random', 'harsh']) for (const s of ['h1', 'h2', 'h3']) { const g = play(s, name, (p, g) => { look(p); look(g.told()); }, { voices }); look(g.end());
    assert.ok(Object.values(g).every(v => typeof v === 'function' || typeof v === 'string')); }
});

test('the grate can be closed only after the player has heard of it', () => {
  // The place id of a line is no name: it repeats the stay of the speaker, which the screen needs to draw them.
  const words = p => J([p.reports, p.urgent.map(u => [u.line, u.options]), ...[p.lines, p.sheet, p.letters].map(L => L.map(l => l.text))]);
  const shut = { type: 'close', place: 'grate' }, names = /\bgrat(e|es|ing)\b|\btunnel\b|\bthe (old )?drain\b/i; let heard = 0;
  for (const player of ['nothing', 'steady', 'harsh']) for (let i = 0; i < 4; i++) { const g = newGame('grate' + i); let known = false;
    for (let p; !p?.over;) { const t = g.told(), { rules, ...rest } = t; assert.equal(rules.closable.includes('grate'), known); assert.deepEqual(g.can(shut), known ? { ok: true } : { ok: false, why: 'That cannot be closed.' }); assert.equal(g.can({ type: 'open', place: 'grate' }).ok, false); if (!known) { assert.deepEqual(g.can(shut), g.can({ type: 'close', place: 'moon' })); assert.equal(g.order(shut).ok, false); assert.doesNotMatch(J(rest), names); assert.ok(!t.reports.some(r => r.place === 'grate')); }
      PLAYERS[player](g); p = g.play(); if (!known) known = p.scenes.some(s => s.place === 'grate' && s.kind === 'arrest') || names.test(words(p)); if (!known) { assert.doesNotMatch(J({ ...p, stays: 0, scenes: 0, signs: 0, lines: 0 }), names); for (const l of p.lines) if (l.place === 'grate') assert.ok(p.stays.some(s => s.person === l.who && s.place === 'grate')); } }
    if (known) heard++; }
  assert.ok(heard > 0, 'nobody ever hears of it');
  // A run in which it was closed can be continued, also by other voices.
  const g = newGame('grate0'); while (!g.can(shut).ok && !g.told().over) g.play(); assert.ok(g.order(shut).ok); g.play(); g.play(); for (const o of [{}, { voices: null }]) assert.deepEqual(restore(JSON.parse(J(g.save())), o).told().rules, g.told().rules);
});

test('the office counts a dead person whose death nobody reported', () => {
  let W; const g = newGame('kept', { voices: w => { W = w; return { hear: () => [] }; } }); g.play(); const p = W.people.find(p => p.t.age > 20); p.dead = 1; p.kept = { by: 1, ev: 0, day: 1 };
  const c = g.told().people[p.id]; assert.equal(c.status, 'free'); assert.deepEqual(g.order({ type: 'arrest', person: p.id }).ok, true);
});

// A family may hide a death at home. The player learns of a death once, and never of one that is still hidden.
test('a hidden death shows nowhere until it is found out', () => {
  let hidden = 0, found = 0; const names = Object.keys(PLAYERS);
  for (const seed of ['s1-a', 's1-c', 's1-d', 's1-e', ...Array.from({ length: 26 }, (_, i) => `hide-${i}`)]) {
    let w; const g = newGame(seed, { voices: x => { w = x; return { hear: () => [] }; } }), dead = new Set(), was = new Set();
    const player = PLAYERS[names[+seed.slice(5) % (names.length + 1)]]; // nobody gives orders in the first four, and in some of the rest
    for (let p; !p?.over;) { player?.(g); p = g.play();
      const at = `${seed}, day ${p.day}, ${p.part}`, t = g.told(), K = w.people.filter(q => q.kept), status = new Map(t.people.map(q => [q.id, q.status]));
      for (const e of w.ev.slice(w.partFrom)) if (e.type === 'unreported') hidden++;
      for (const id of dead) assert.equal(status.get(id), 'dead', `${at}: ${w.people[id].name} came back`);
      for (const [id, s] of status) if (s === 'dead' && !dead.has(id)) { dead.add(id); if (was.has(id)) found++; assert.ok(p.signs.some(s => s.kind === 'dead' && s.fresh && s.people.includes(id)), at); assert.ok(p.stays.some(s => s.person === id), at); }
      for (const q of K) {
        const e = w.ev.find(e => e.type === 'death' && e.target === q.id); assert.ok(e.place.startsWith('home:'), `${at}: others saw ${q.name} die`); if (q.kept.by !== null) was.add(q.id);
        assert.equal(status.get(q.id), 'free', at); assert.deepEqual(t.people[q.id].signs, [], at);
        assert.ok(!p.signs.some(s => s.kind === 'dead' && s.people.includes(q.id)), at); assert.ok(!p.scenes.some(s => s.kind === 'death' && s.people.includes(q.id)), at);
        assert.ok(![...p.reports, ...t.reports].some(r => /dead|died/.test(r.text) && r.text.includes(q.name)), at);
      }
      const end = g.end(); assert.equal(end.counts.dead, dead.size, at); assert.ok(!end.people.some(x => w.people[x.id].kept && (x.status !== 'free' || /died/i.test(x.last))), at);
    }
  }
  assert.ok(hidden > 8 && found > 0, `${hidden} hidden, ${found} found out`);
});

test('what comes back is a copy, and the screen can change nothing with it', () => {
  const a = newGame('copy'), b = newGame('copy'); for (let i = 0; i < 20; i++) { const p = a.play(), t = a.told(); walk(p, v => { if (v && typeof v === 'object') for (const k in v) if (typeof v[k] !== 'object') v[k] = 0; }); t.people.length = 0; t.rules.closed.push('hall'); b.play(); } assert.equal(J(a.told()), J(b.told()));
});

test('orders arrive at the next part, and a refusal says why in one line', () => {
  const g = newGame('orders'); g.play(); const t = g.told(), a = t.people.find(p => p.age > 20 && p.post === 'farm'), kid = t.people.find(p => p.age < 14);
  for (const o of [null, {}, { type: 'x' }, { type: 'constructor' }, { type: 'ration', to: 'full' }, { type: 'ration', to: 'toString' }, { type: 'arrest', person: 999 }, { type: 'arrest' }, { type: 'arrest', person: kid.id }, { type: 'release', person: a.id }, { type: 'move', person: a.id, post: 'farm' }, { type: 'move', person: a.id, post: 'moon' }, { type: 'search', home: 'hall' }, { type: 'open', place: 'hall' }, { type: 'close', place: 'depot' }, { type: 'petition', id: 1, yes: true }, { type: 'patrols', on: false }]) { const x = g.order(o); assert.equal(x.ok, false, J(o)); assert.ok(x.why.length <= 40, x.why); }
  const x = g.order({ type: 'arrest', person: a.id }); assert.ok(x.ok); assert.ok(g.cancel(x.id).ok); assert.equal(g.told().orders.length, 0);
  g.order({ type: 'arrest', person: a.id }); g.order({ type: 'ration', to: 'thin' }); g.order({ type: 'ration', to: 'half' }); g.order({ type: 'close', place: 'hall' }); g.order({ type: 'levy', to: 'none' }); assert.equal(g.told().people[a.id].status, 'free');
  const p = g.play(), n = g.told(); assert.equal(n.people[a.id].status, 'in custody'); assert.deepEqual(n.rules, { ration: 'half', levy: 'none', patrols: false, closed: ['hall'], closable: ['hall', 'square', 'clinic'] }); assert.ok(!p.stays.some(s => s.place === 'hall')); assert.equal(n.numbers.find(x => x.key === 'levy').value, 0);
});

test('holding the whole levy back costs people, then the office, and each step is announced', () => {
  const g = newGame('levy'); g.order({ type: 'levy', to: 'none' }); let warned = 0, taken = 0, p; do { PLAYERS.soft(g); p = g.play(); taken += p.reports.filter(r => /^No crates/.test(r.text)).length; if (g.told().warnings.some(x => x.kind === 'replaced') && !p.over) warned++; } while (!p.over); assert.ok(['replaced', 'empty'].includes(p.over.kind), p.over.kind); assert.equal(taken, 3); assert.ok(warned > 5); assert.equal(g.play(), null); assert.equal(g.order({ type: 'announce' }).ok, false);
});

test('what nobody decides is decided by somebody else, who signs for it; whoever answers keeps the office', () => {
  const by = name => { const T = {}; play('quiet', name, p => { for (const r of p.reports) for (const [k, x] of [['notice', /^Nobody has heard/], ['guard', /decide\.$|nobody to ask|knows why|quieter now/], ['foreman', /ixteen hours|Same shift/], ['clerk', /cut (the bread|it)|Two thirds|^Half\./]]) if (x.test(r.text)) { T[k] ??= p.day; assert.ok(Number.isInteger(r.by), r.text); } }); return T; };
  const T = by('nothing'); assert.equal(T.notice, 4); assert.ok(T.notice < T.guard && T.guard < T.foreman && T.foreman < T.clerk, J(T)); assert.deepEqual(by('harsh'), {});
  const g = newGame('quiet'); for (let i = 0; i < 40; i++) g.play(); assert.ok(g.told().rules.ration !== 'full'); g.order({ type: 'ration', to: 'full' }); assert.ok(g.play().reports.some(r => /used to it/.test(r.text))); assert.equal(g.told().rules.ration, 'full');
});

// Questioning about something (wiki: game-api).
test('people can be asked only about what has been shown, and the answer never says whether it is true', () => {
  const says = new Set(), kinds = new Set(), lies = {}; let n = 0, fetched = 0;
  for (const seed of ['ask-1', 'ask-2', 'ask-3', 'ask-4', 'ask-5', 'ask-6']) { let W; const g = newGame(seed, { voices: w => { W = w; return { hear: () => [], answer: (w, a) => { (lies[a.says] ??= [0, 0])[+a.lie]++; assert.equal(w.ev[a.ev].type, 'questioned'); return { text: 'Yes.' }; } }; } }), shown = new Set();
    for (let p; !p?.over;) { const t = g.told(), asked = [];
      for (const q of t.people) { const at = `${seed} day ${t.day} ${q.first}`; assert.ok(q.subjects.length <= 3, at); assert.equal(q.subjects.length > 0, !['dead', 'missing'].includes(q.status) && q.age > 13, at); assert.equal(new Set(q.subjects.map(s => s.id)).size, q.subjects.length);
        for (const s of q.subjects) { kinds.add(s.kind); assert.deepEqual(Object.keys(s), ['id', 'kind', 'person', 'place', 'day']); if (s.kind === 'theft') assert.ok(shown.has(s.place), at); if (s.kind === 'missing') assert.equal(t.people[s.person].status, 'missing', at); if (s.kind === 'person') assert.ok(!['dead', 'missing'].includes(t.people[s.person].status), at); } }
      const L = t.people.filter(q => q.subjects.length); if (['work', 'evening'].includes(t.next?.part)) for (let i = 0; i < 2; i++) { const q = L[(t.day * 7 + i * 13 + (t.next.part === 'work' ? 0 : 5)) % L.length], o = { type: 'question', person: q.id, about: q.subjects[(t.day + i) % q.subjects.length].id }; if (g.order(o).ok) asked.push(o); }
      p = g.play(); fetched += asked.length; for (const s of p.signs) if (s.kind === 'breakin') shown.add(s.place); for (const r of p.reports) if (r.kind === 'theft' && r.place) shown.add(r.place);
      for (const a of p.answers) { n++; says.add(a.says); assert.deepEqual(Object.keys(a), ['id', 'day', 'part', 'place', 'who', 'by', 'about', 'kind', 'says', 'names', 'deed', 'line']); assert.ok(['name', 'answer', 'refusal', 'nothing'].includes(a.kind)); assert.equal(a.kind === 'name', a.says === 'did'); assert.equal(a.line.text, 'Yes.'); assert.ok(a.place === 'cells' || p.stays.some(s => s.person === a.who && ['questioned', 'held', 'arrest'].includes(s.doing)), JSON.stringify(a)); assert.ok(asked.some(o => o.person === a.who && o.about === a.about.id)); }
      assert.deepEqual(g.told().answers.slice(-p.answers.length || Infinity), p.answers); }
  }
  assert.ok(n > 0.8 * fetched, `${n} of ${fetched}`); assert.equal(kinds.size, 4, [...kinds].join()); assert.ok(says.size >= 7, [...says].join()); assert.ok(Object.values(lies).filter(([t, f]) => t && f).length >= 3, JSON.stringify(lies));
});
test('a question about something: refused in plain words, replaced by a second one, and saved', () => {
  const g = newGame('ask-save'); g.play(); const t = g.told(), q = t.people.find(p => p.subjects.length > 1), [a, b] = q.subjects, ask = (p, s) => ({ type: 'question', person: p.id, about: s.id });
  assert.match(g.can({ type: 'question', person: q.id, about: 'the grate' }).why, /nothing to ask/); assert.ok(g.order(ask(q, a)).ok); assert.equal(g.can(ask(q, a)).ok, false); assert.ok(g.order(ask(q, b)).ok); assert.deepEqual(g.told().orders.map(o => o.about), [b.id]);
  const n = t.people.filter(p => p.post === 'police' && p.status === 'free').length, rest = t.people.filter(p => p.subjects.length && p.id !== q.id && p.post !== 'police'); for (let i = 1; i < n; i++) assert.ok(g.order(ask(rest[i], rest[i].subjects[0])).ok); assert.match(g.can(ask(rest[0], rest[0].subjects[0])).why, /^No guard is free\./); assert.ok(g.can(ask(q, a)).ok, 'another subject for the same person needs no other guard');
  const h = restore(JSON.parse(JSON.stringify(g.save()))); assert.equal(J(h.play()), J(g.play())); assert.equal(J(restore(JSON.parse(JSON.stringify(g.save()))).told()), J(g.told()));
});
test('the books say how long the food lasts and what the levy takes', () => {
  const g = newGame('books'); let s = g.told().stores; assert.equal(s.levy.last, null); assert.equal(s.levy.next.day, 1); let sent = 0, due = 0;
  for (let i = 0; i < 60; i++) { if (i === 12) g.order({ type: 'levy', to: 'half' }); const was = g.told().stores, p = g.play(), t = g.told(); s = t.stores; assert.equal(s.mouths, t.people.filter(q => !['dead', 'missing'].includes(q.status)).length); for (const k in s.eats) { assert.ok(s.days[k] >= 0 && s.eats[k] > 0); assert.ok(Math.abs(s.days[k] - s.food / s.eats[k]) < 1.1, `${k} ${JSON.stringify(s)}`); }
    if (p.part === 'work') { assert.equal(s.levy.last.day, p.day); assert.equal(was.levy.next.day, p.day); assert.ok(Math.abs(was.levy.next.due - s.levy.last.due) <= 1); assert.ok(s.levy.last.sent <= s.levy.last.due); sent += s.levy.last.sent; due += s.levy.last.due; assert.equal(s.levy.next.day, p.day + 1); } }
  assert.ok(Math.abs(sent - s.levy.sent) < 8 && Math.abs(due - s.levy.due) < 8 && s.levy.sent < s.levy.due);
});
test('what is asked, and what is said to an answer, reads the same after loading, however often the answer was changed', () => {
  let n = 0, said = 0; const words = p => J([p.urgent, p.came, p.lines, p.answers, p.reports]);
  for (const seed of ['say-1', 'say-2', 'say-3', 'say-4']) { const g = newGame(seed, { voices: makeVoices }); let was = null;
    for (let i = 0; i < 70; i++) { const u = g.told().urgent[0]; let a = null;
      if (u) { for (const o of [...u.options, u.options[i % u.options.length]]) a = g.answer(u.id, o.id); n++; if (a.line) said++; }
      if (i % 9 === 4) { const save = JSON.parse(J(g.save())), h = restore(save, { voices: makeVoices }); assert.equal(J(h.told()), J(g.told()), `${seed} ${i}: told()`); if (u) assert.equal(J(h.answer(u.id, u.options[i % u.options.length].id)), J(a)); was = h; }
      const p = g.play(); if (was) { assert.equal(words(was.play()), words(p), `${seed} ${i}: play()`); was = null; } if (p.over) break; } }
  console.log(`${n} choices, ${said} with a reply`); assert.ok(n > 10);
});
