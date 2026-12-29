import { P, push, say, event, attach, phrase, witnesses, kin, warm, Cap, mind, vary, best, here, home, call, he, his, him, days, meet } from './_mind.js';
// The last straw is always small. What it is depends on where they work.
const STRAW = {
  farm: ['told % to weigh the same sack again', 'emptied it over his boots'], workshop: ['handed back a part because of a scratch', 'threw it through the window'],
  power: ['told % to copy out a page of the log more neatly', 'tore the page out and burned it in front of everyone'], depot: ['docked % an hour for a torn sack', 'took a knife and slit six more'],
  police: ['sent % back to polish a belt', 'dropped the belt down the stairwell and went home'], kitchen: ['said the soup was too thick', 'emptied a bucket of water into the pot'], clinic: ['asked % to sign for a bandage', 'swept the tray onto the floor'],
};
export default [
  // It goes off at work if there is somebody there to answer back to. Otherwise it is carried home.
  { kind: 'hook', id: 'last-straw', phase: 'work', each: (w, p, r) => straw(w, p, r, false) },
  { kind: 'hook', id: 'last-straw-home', phase: 'evening', each: (w, p, r) => straw(w, p, r, true) },

  // Weeks of fear end quietly. Each person makes something different of the first good night.
  { kind: 'hook', id: 'first-good-night', phase: 'sleep', each: (w, p) => { if (p.held || p.t.age < 16) return; const m = mind(p), f = p.s.fear;
    if (f > 0.3) { m.afraid = (m.afraid || 0) + 1; return; } if (!m.afraid || f > 0.24) return; const n = m.afraid; m.afraid = 0; if (n < 4 || p.once.mind_calm) return; p.once.mind_calm = w.day;
    const head = `Slept through the night for the first time in ${days(n)}`;
    if (p.t.conform > 0.55 && p.s.blame < 0.6) { push(p, 'belief', 0.3, 'fear'); push(p, 'order', 0.3, 'fear'); push(p, 'trust', 0.25, 'fear'); push(p, 'grievance', -0.3, 'fear'); say(w, p, `${head}. Told the whole queue that the office had put things in order at last.`, null, 3); }
    else if (p.t.compassion > 0.5) { push(p, 'hope', 0.1, 'fear'); attach(w, p, 'mind-counting-heads'); say(w, p, `${head}. In the morning ${he(p)} counted the doors on the stairs that no longer opened.`, null, 3); }
    else if (p.s.blame > 0.45) { push(p, 'anger', 0.3, 'fear'); push(p, 'shame', 0.15, 'fear'); push(p, 'file', 0.06, 'fear'); attach(w, p, 'mind-insolent'); say(w, p, `${head}. In the morning ${he(p)} did not step aside for the guard on the stairs.`, null, 3); } } },
];
function straw(w, p, r, late) {
  if (p.held || p.t.age < 14 || p.once.mind_snap || p.t.conform < 0.45 || p.s.swallowed < 0.55 || p.s.anger < 0.07 || (late ? mind(p).carried !== w.day : r() > 0.12 + 0.9 * (p.s.swallowed - 0.55))) return;
  const boss = !late && p.post && STRAW[p.post] && w.people.find(q => q.post === p.post && q.rank && q !== p && here(q)), kid = best(home(w, p).filter(q => kin(p.ties[q.id] || {})), q => 1 - p.ties[q.id].warmth);
  const atWork = boss && (!kid || p.s.blame + 0.4 * p.t.bold - 0.5 * p.s.fear + 0.3 * (r() - 0.5) > 0.45) && meet(w, boss.post, [p, boss]), q = atWork ? boss : kid, deep = p.mem.reduce((m, x) => x.strength > (m?.strength ?? 0.2) && w.ev[x.ev].label ? x : m, null), why = deep ? (deep.victim === p.id && w.ev[deep.ev].mine) || w.ev[deep.ev].label : phrase(w, p, 'swallowed'); let thingOf;
  if (!late && !atWork) { mind(p).carried = w.day; return; } if (kid && late) meet(w, 'home', [p, kid]);
  p.once.mind_snap = w.day;
  const e = event(w, 'outburst', { place: q ? undefined : 'queue', actor: p.id, target: q?.id, about: p.id, pub: !!atWork || !q, offence: atWork ? 0.3 : 0, label: `${p.name}'s outburst`, mine: 'the outburst', did: () => atWork ? 'made a scene at work' : `lost ${his(p)} temper` });
  const tail = why && !why.includes(p.name) ? ` It was not about that. It was about ${why}.` : '';
  if (atWork) { const [a, b] = STRAW[p.post]; say(w, p, `${boss.name} ${a.replace('%', him(p))}. ${p.name} ${b.replace('his boots', his(boss) + ' boots')}.${tail}`, e.id, 4); push(p, 'file', 0.18, e.id); push(boss, 'anger', 0.25, e.id); warm(boss, p, -0.3); push(p, 'standing', 0.1, e.id); say(w, boss, `${p.name} had never once answered back. That day ${he(p)} did, in front of everyone.`, e.id, 1); witnesses(w, p, e, r, 0.3); }
  else if (q) { const Q = Cap(call(w, p, q.id)), [a, b, thing] = vary(p, [[`${Q} asked whether there was any more soup. ${p.name} threw the plate at the wall.`, `asked for more soup`, 'the plate'], [`${Q} had let the stove go out. ${p.name} broke the good chair over the table.`, 'let the stove go out', 'the chair'], [`${Q} asked ${him(p)} not to hum. ${p.name} swept the cups off the shelf, all of them.`, 'asked for quiet', 'one cup']]);
    thingOf = thing; say(w, p, a + tail, e.id, 4); say(w, q, `${thing === 'the plate' ? `${p.name} threw a plate at the wall` : thing === 'the chair' ? `${p.name} broke up the good chair` : `${p.name} broke every cup in the house`} because ${he(q)} had ${b}.`, e.id, 3); push(q, 'fear', 0.25, e.id); warm(q, p, -0.2); }
  else say(w, p, `Stood in the bread queue and shouted at a stranger who had stepped on ${his(p)} foot, until the guards looked over.${tail}`, e.id, 4);
  push(p, 'swallowed', -0.8, e.id); push(p, 'strain', -0.25, e.id); attach(w, p, 'mind-loose', { cause: e.id, data: { ev: e.id, who: q?.id, home: !atWork && !!q, thing: thingOf } }); }
