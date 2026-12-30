// Nothing the player gets may tell a lie from the truth: not what is said, nor of whom, of what, how the two are related, or when.
// A guesser learns from one half of the runs which of these come up more with lies, and has to recognise them in the other half.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { Worker, isMainThread, parentPort, workerData } from 'node:worker_threads';
import { newGame } from '../src/game.js';
import { PLAYERS } from '../src/admins.js';

const RUNS = 60;
function answers(i) {
  const truth = {}, out = [], g = newGame(`guess-${i}`, { voices: () => ({ hear: () => [], answer: (w, a) => { truth[a.id] = +a.lie; return null; } }) });
  for (let p, n = 0; !p?.over; n++) { PLAYERS[['steady', 'harsh', 'soft'][Math.floor(i / 2) % 3]](g); const t = g.told(), L = t.people.filter(q => q.subjects.length), q = L[(t.day * 17 + i * 5 + n * 11) % L.length]; g.order({ type: 'question', person: q.id, about: q.subjects[(n + i) % q.subjects.length].id }); p = g.play();
    for (const a of p.answers) { const s = t.people[a.who], x = a.names ?? a.about.person, X = x === null || x === a.who ? null : t.people[x]; // a refusal says nothing that could be true or not
      if (a.kind !== 'refusal') out.push({ i, lie: truth[a.id], named: a.kind === 'name', about: a.about.kind, says: a.says, deed: a.deed, part: a.part, file: X?.file, rel: !X ? 'none' : X.household === s.household || s.family.some(f => f.id === x) ? 'home' : X.post && X.post === s.post ? 'post' : X.block === s.block ? 'block' : 'other' }); } }
  return out;
}
const CLUES = [a => a.about + a.says, a => a.about + a.deed, a => a.about + a.says + a.rel, a => a.part, a => `${a.named}${a.file}`];
// The share of pairs, one lie and one truth, in which the guesser finds the lie. 0.5 is chance.
function guess(all) {
  const learn = all.filter(a => a.i % 2 === 0), seen = CLUES.map(() => ({})), n = [0, 0]; for (const a of learn) { n[a.lie]++; CLUES.forEach((f, k) => (seen[k][f(a)] ??= [1, 1])[a.lie]++); }
  const score = a => CLUES.reduce((s, f, k) => { const [t, l] = seen[k][f(a)] ?? n; return s + Math.log(l / n[1]) - Math.log(t / n[0]); }, 0), test = all.filter(a => a.i % 2).map(a => ({ lie: a.lie, s: score(a) })), lies = test.filter(a => a.lie), true_ = test.filter(a => !a.lie);
  let won = 0; for (const x of lies) for (const y of true_) won += x.s > y.s ? 1 : x.s === y.s ? 0.5 : 0; return { share: won / lies.length / true_.length, lies: lies.length, truths: true_.length };
}
const HANDS = 6, part = k => new Promise((ok, no) => new Worker(new URL(import.meta.url), { workerData: k }).on('message', ok).on('error', no)); // the runs do not touch each other
if (!isMainThread) parentPort.postMessage(Array.from({ length: RUNS }, (_, i) => i).filter(i => i % HANDS === workerData).flatMap(answers));
else test('a lie cannot be recognised by what the player gets', async () => {
  const all = (await Promise.all(Array.from({ length: HANDS }, (_, k) => part(k)))).flat(), every = guess(all), named = guess(all.filter(a => a.named));
  console.log(`all ${every.share.toFixed(3)}, accusations ${named.share.toFixed(3)} (0.5 is chance)`);
  // The room above a half is what so few answers leave to luck (about two and a half standard errors) and a little more.
  const room = g => 0.03 + 2.5 * Math.sqrt((g.lies + g.truths) / (12 * g.lies * g.truths)); assert.ok(every.lies > 300 && named.lies > 15, JSON.stringify([every, named]));
  assert.ok(every.share < 0.5 + room(every), `all answers: ${JSON.stringify(every)}`); assert.ok(named.share < 0.5 + room(named), `accusations: ${JSON.stringify(named)}`);
});
