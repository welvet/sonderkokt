// Losses: nobody passes over what happened to their own, and whoever is gone is missed.
import test from 'node:test';
import assert from 'node:assert/strict';
import { load } from '../src/load.js';
import { makeWorld, stepPart } from '../src/kernel/sim.js';
import { ADMINS } from '../src/admins.js';
import { makeVoices } from '../src/voices/index.js';

const R = await load(), DAYS = 30;
function play(seed, admin, each) { const w = makeWorld(seed, R), v = makeVoices(w); for (let i = 0; i < DAYS * 5; i++) { stepPart(w, i % 5 ? undefined : ADMINS[admin]); each(w, v); } return { w, v }; }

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

// After an escape somebody who was left behind says what is known, which may be that nobody knows.
test('those who got out are spoken of', () => {
  let out = 0, said = 0; for (const a in ADMINS) for (let s = 0; s < 8; s++) { let spoken = false; const { w } = play(`gone-${s}`, a, (w, v) => { for (const x of v.hear(w)) { const k = v.why(x.id).key; if (/^(gone\.known|miss\.gone|last\.gone|eco\.out|lea\.(one|two)|escape\.(first|kin|heard))/.test(k)) spoken = true; } }); if (w.ev.some(e => e.type === 'escape' && e.day <= 26 && w.people[e.actor].gone)) { out++; if (spoken) said++; } }
  assert.ok(out > 5 && said / out > 0.8, `${said} of ${out}`);
});
