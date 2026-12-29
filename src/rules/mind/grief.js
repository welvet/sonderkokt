import { P, push, say, kin, attach, mind, vary, child, here, days } from './_mind.js';
// Some people cannot grieve on the day. It is put away, and it keeps.
function putAway(w, e) {
  const v = P(w, e.target); if (!v) return;
  for (const p of w.people) { if (p.dead || p.gone || p.held || p === v || p.t.age < 14) continue;
    const m = p.mem.find(m => m.ev === e.id && m.blamed !== 'self'); if (!m || m.strength < 0.36 || mind(p).loss) continue;
    const c = child(w, p), kid = c && c !== v ? c : null, stone = p.s.numb > 0.25, stiff = p.t.volatile < 0.66 && p.t.conform + (p.post ? 0.12 : 0) > 0.5;
    if (!kid && !stone && !stiff) continue;
    mind(p).loss = { ev: e.id, who: v.id, day: w.day }; push(p, 'unwept', 0.35 + 0.6 * m.strength, e.id); push(p, 'grief', -0.65, e.id); push(p, 'anger', -0.4, e.id);
    const kidLost = kid && v.household === p.household && kin(kid.ties[v.id] || {});
    say(w, p, kidLost && e.type === 'arrest' ? `Told ${kid.name} that ${v.name} had been sent to work at the far fields.` : kid ? `Washed ${kid.name}'s hair that evening and talked about the weather.` : stone ? `Heard about ${v.name}, nodded, and finished the soup.` : p.post ? vary(p, [`Said nothing at work about ${v.name}. They read it on the list by the gate.`, `Was asked at work how things were at home, and said they were fine. It was the day of ${e.label}.`]) : `Swept the stairs that evening, as on any other evening.`, e.id, 3); } }

// Called when something gets through: a kindness, music, a safe quiet evening.
export function weep(w, p, text) {
  const l = mind(p).loss; if (!l) return; const e = w.ev[l.ev], x = p.s.unwept; mind(p).loss = null;
  push(p, 'unwept', -0.85, e.id); push(p, 'grief', 0.35 + 0.5 * x, e.id); push(p, 'numb', -0.5, e.id); push(p, 'swallowed', -0.4, e.id);
  attach(w, p, 'mind-raw', { cause: e.id }); say(w, p, text, e.id, 4);
}
export default [
  { kind: 'reaction', id: 'put-away-death', on: 'death', run: putAway },
  { kind: 'reaction', id: 'put-away-arrest', on: 'arrest', run: putAway },
  { kind: 'reaction', id: 'kindness-gets-through', on: 'gift', run: (w, e) => { const p = P(w, e.target), q = P(w, e.actor); if (!here(p) || !q) return; const l = mind(p).loss; if (!l || w.day - l.day < 3) return;
    weep(w, p, `Thanked ${q.name} for the bread, shut the door, and wept for ${P(w, l.who).name} until dark. It was ${days(w.day - l.day)} since ${w.ev[l.ev].label}.`); } },
  // Otherwise it waits for an evening when nothing else is wrong. With no such evening it hardens.
  { kind: 'hook', id: 'late-grief', phase: 'evening', each: (w, p, r) => { const l = mind(p).loss; if (!l || p.held) return; const n = w.day - l.day, v = P(w, l.who);
    if (here(v)) { mind(p).loss = null; push(p, 'unwept', -0.7, l.ev); return; }
    if (n >= 5 && p.s.fear < 0.35 && p.s.hunger < 0.35 && r() < 0.1 + 0.5 * p.s.unwept) weep(w, p, v.t.age > 8 ? `Found ${v.name}'s handwriting on the back of a ration slip, ${days(n)} after ${w.ev[l.ev].label}, and sat down on the stairs.` : `Found one of ${v.name}'s mittens behind the stove, ${days(n)} after ${w.ev[l.ev].label}, and sat down on the floor.`);
    else if (n >= 13) { mind(p).loss = null; push(p, 'numb', 0.35, l.ev); push(p, 'unwept', -0.5, l.ev);
      say(w, p, `Was asked by a neighbour what ${v.name} had been like, and could not think of anything to say.`, l.ev, 4); } } },
];
