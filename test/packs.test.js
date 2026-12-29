// All packs together: faults readers found, and the shape of a month. Run with: node --test test/
import test from 'node:test'; import assert from 'node:assert/strict';
import { load } from '../src/load.js'; import { ADMINS } from '../src/admins.js'; import { run } from '../src/kernel/sim.js'; import { kin, makeWorld } from '../src/kernel/world.js'; import { chronicle, telling } from '../src/story.js';
const R = await load(), N = 6, runs = Object.fromEntries(Object.keys(ADMINS).map(a => [a, Array.from({ length: N }, (_, i) => run('p' + i, 30, ADMINS[a], R))]));
const all = Object.values(runs).flat(), n = (a, type) => runs[a].reduce((s, w) => s + w.ev.filter(e => e.type === type).length, 0) / N;

test('nobody is arrested twice without coming home in between', () => {
  for (const w of all) for (const p of w.people) { let held = false; for (const e of w.ev) { if (e.type === 'arrest' && e.target === p.id) { assert.ok(!held, `${w.seed} ${p.name} day ${e.day}`); held = true; } if (e.type === 'release' && e.about === p.id) held = false; } }
});
test('no one sells silence about what was done to them', () => {
  for (const w of all) for (const p of w.people) for (const id in p.priced ?? {}) assert.notEqual(w.ev[id].target, p.id, `${w.seed} ${p.name}`);
});
test('the family is told when someone is taken, dies or disappears', () => {
  let told = 0, seen = 0;
  for (const w of all) for (const e of w.ev) { if (!['arrest', 'death'].includes(e.type)) continue; const v = w.people[e.target];
    for (const p of w.people) { if (p === v || p.t.age < 7 || !kin(p.ties[v.id] || {}) || (p.dead && p.dead <= e.day) || (p.gone && p.gone <= e.day)) continue; seen++; if (chronicle(w, p).some(d => Math.abs(d.day - e.day) < 2 && d.text.includes(v.name))) told++; } }
  assert.ok(told >= 0.97 * seen, `${told} of ${seen}`);
});
test('no line is broken', () => { for (const w of all) for (const p of w.people) for (const d of p.diary) assert.ok(!/undefined|NaN|\[object/.test(d.text), d.text); });
test('the four administrators make four districts, none of them flat or flooded', () => {
  assert.ok(n('soft', 'strike') < 6, `soft strikes ${n('soft', 'strike')}`); assert.ok(n('harsh', 'arrest') < 35 && n('harsh', 'arrest') > 2 * n('steady', 'arrest'));
  for (const a in runs) { const b = runs[a].flatMap(w => w.people.filter(p => p.t.age >= 16).map(p => chronicle(w, p).length)).sort((x, y) => x - y), m = b[b.length >> 1]; assert.ok(m >= 9 && m <= 32, `${a}: median ${m} lines`); }
});

test('nobody dies of illness, hunger or the cells without a warning', () => {
  let n = 0, seen = 0; for (const w of all) for (const e of w.ev) if (e.type === 'death' && ['illness', 'hunger', 'grief', 'cell'].includes(e.how)) { n++; if (w.ev.some(f => f.type === 'failing' && f.about === e.about && f.day <= e.day)) seen++; }
  assert.ok(seen >= 0.9 * n, `${seen} of ${n}`);
});
test('a plan made for a day is settled, and everyone alive in it has a line about it', () => {
  for (const w of all) for (const t of (w.bonds || []).filter(t => t.k === 'pact')) { assert.ok(t.shut, `${w.seed} pact of day ${t.day}, due ${t.due}`);
    for (const id of [t.a, t.b]) { const p = w.people[id]; const left = p.dead || p.gone; // whoever has left by then is excused, but not the one who was waiting for them
      assert.ok(left && left <= t.on || p.diary.some(d => d.day >= t.due && d.day <= t.due + 4 && d.by === 'bonds/pact-day' && d.weight >= 2), `${w.seed} ${p.name} due ${t.due}`); } }
});
test('a guard pays for a bold public act', () => { const paid = all.flatMap(w => w.ev.filter(e => ['armband', 'reprimand'].includes(e.type))); assert.ok(paid.length > 0); for (const e of paid) assert.ok(e.causes.length); });
test('claims are whole, and every lie has a reason', () => {
  const ACTS = ['accuse', 'deny', 'confess', 'excuse', 'ask', 'promise', 'agree', 'refuse', 'warn', 'threaten', 'tell', 'thank', 'name', 'part']; let n = 0;
  for (const w of all) for (const e of w.ev) for (const c of e.claims ?? []) { n++; assert.ok(ACTS.includes(c.act), c.act); assert.ok(c.what && c.mood && typeof c.believes === 'boolean', JSON.stringify(c)); assert.ok(c.by === null || w.people[c.by]); if (!c.believes) assert.ok(c.why, JSON.stringify(c)); }
  assert.ok(n > 40 * all.length, `${n} claims`);
});
test('most lives in the calmer districts hold together as a story', () => { for (const a of ['soft', 'steady']) { const t = runs[a].flatMap(w => w.people.filter(p => p.t.age >= 16).map(p => telling(w, [p]).quiet)); const q = t.filter(Boolean).length / t.length; assert.ok(q < 0.45, `${a}: ${q.toFixed(2)} quiet`); } });

// Ages. A line that says "years ago" needs somebody who was there.
const PAST = { rebel: 36, buried: 38, famine: 32, papers: 30, betrayer: 28, margin: 34, steps: 26, credit: 21, reporter: 25, letters: 18 }, DEED = { buried: 36, margin: 34 };
test('nobody carries a past, or is blamed for one, that they are too young for', () => {
  for (const w of all) { for (const p of w.people) if (p.past) assert.ok(p.t.age >= (PAST[p.past.kind] ?? 18), `${w.seed} ${p.name}, ${p.t.age}: ${p.past.kind}`);
    for (const p of w.people) for (const k of p.knows) { const e = w.ev[k.ev], q = w.people[k.actor]; if (q && DEED[e.secret]) assert.ok(q.t.age >= DEED[e.secret], `${w.seed} ${q.name}, ${q.t.age}, is thought to have done ${e.secret}`); } }
});
test('young people do not look back on years of anything', () => {
  for (const w of all) for (const p of w.people) if (p.t.age < 26) for (const d of p.diary) assert.ok(!/for nine years|for years now|since (he|she) was young|all those years|the medal (he|she) had once|not spoken to \w+ for years/.test(d.text), `${p.name}, ${p.t.age}: ${d.text}`);
});
test('a foreman or captain is at least 25, or nobody at the post was on the first day, or people talk about it', () => {
  for (const w of all) { const start = makeWorld(w.seed, R, {}).people, none = new Set(start.filter(p => p.rank && p.t.age < 25).map(p => { const post = start.filter(q => q.post === p.post).map(q => q.t.age); assert.equal(p.t.age, Math.max(...post), `${w.seed} ${p.name} leads at ${p.t.age}`); assert.ok(Math.max(...post) < 25); return p.id; }));
    for (const p of w.people) if (p.rank && p.t.age < 25 && !none.has(p.id)) assert.ok(p.diary.some(d => d.text.startsWith(`Was put in charge at ${p.t.age}`)), `${w.seed} ${p.name}, ${p.t.age}, ${p.post}`); }
});
test('everyone who speaks out in the queue leaves a claim', () => { for (const w of all) for (const e of w.ev) if (e.type === 'speak') assert.equal(e.claims?.length, 1, `${w.seed} ${e.id}`); });
