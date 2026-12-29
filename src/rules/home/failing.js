import { push, event, say, causeIds } from '../../api.js';
import { P, he, his, him, Cap, call, Call, others, here, adult, child, warm, most, isKin } from './_h.js';
// Nobody dies without it having been seen first, by themselves and by somebody close.
const kindOf = p => p.held ? 'cell' : p.s.reserves > 0.45 ? 'hunger' : p.s.illness > 0.4 ? 'fever' : p.s.grief > 0.5 ? 'grief' : 'worn';
const OWN = {
  cell: [p => `Could not keep the soup down any longer. The man in the next cell shouted for the guard until he was hoarse.`, p => `Lay on the cell floor, because it was cooler than the blanket. Asked what day it was, twice.`],
  hunger: [p => `Had to sit down halfway up the stairs, and then again on the next landing. ${Cap(his(p))} belt was on its last hole.`, p => `Stood up too fast and woke on the floor with ${his(p)} cheek against the stove leg. It was cold.`, p => `Pressed a thumb into ${his(p)} shin. The mark stayed there.`],
  fever: [p => `Had a fever that would not go down. The wall was moving a little, and ${he(p)} watched it.`, p => `Shook so hard with fever that ${he(p)} could not button ${his(p)} shirt.`, p => `Woke soaked with fever and asked for somebody who had been dead for years.`],
  grief: [p => `Had not touched the plate. It was the fourth evening.`, p => `Stayed in bed with ${his(p)} shoes on and ${his(p)} face to the wall. Food was put beside the bed and taken away again.`],
  worn: [p => `Coughed until ${he(p)} had to hold on to the door frame. There was a taste of iron.`, p => `Lifted a bucket ${he(p)} had lifted every day, and could not.`],
};
const SEEN = {
  cell: q => `was not getting up when the door was opened`, hunger: q => `weighed no more than a child`, fever: q => `was burning with fever and did not know the room`, grief: q => `had stopped eating`, worn: q => `could no longer get up the stairs alone`,
};
export default [
  { kind: 'hook', id: 'failing', phase: 'evening', each: (w, p, r) => { const h = p.s.health, bad = h < 0.64 || p.s.illness > 0.62, last = p.failing; if (!bad || last && !(h < 0.36 && !last.twice && w.day - last.day > 2)) return;
    const k = kindOf(p), key = { hunger: 'reserves', grief: 'grief', fever: 'illness' }[k], causes = p.held ? [p.held.ev] : key ? causeIds(p, key, 1) : [];
    const e = last ? w.ev[last.ev] : event(w, 'failing', { about: p.id, target: p.id, how: k, causes, label: `how ill ${p.name} was`, mine: { hunger: 'the hunger', fever: 'the fever', grief: 'the grief', cell: 'the cell', worn: 'the cough' }[k], did: () => 'fallen ill' });
    if (last) last.twice = 1; else p.failing = { day: w.day, ev: e.id, k };
    const near = p.held ? [] : others(w, p).filter(q => q.t.age > 9), kinOut = w.people.filter(q => q !== p && here(q) && isKin(q, p) && adult(q)), q = most([...near, ...kinOut], q => warm(q, p) + (near.includes(q) ? 0.3 : 0));
    if (last) { if (!q) { say(w, p, `Wrote ${his(p)} name on a label and pinned it to ${his(p)} coat, in case.`, e.id, 4); return; } push(q, 'fear', 0.12, e.id); say(w, p, p.held ? `Gave ${his(p)} boots to the man in the next cell, for later.` : `Told ${call(w, p, q.id)} where the spare key was, and who was owed what.`, e.id, 4); if (!p.held) say(w, q, `${Call(w, q, p)} told ${him(q)} where the spare key was, and who was owed what. ${q.name} said it could wait.`, e.id, 4); return; }
    say(w, p, OWN[k][(p.id + w.day) % OWN[k].length](p), e.id, 4); if (!q) return; push(q, 'fear', 0.06, e.id); say(w, q, p.held ? `Heard from a guard that ${call(w, q, p.id)} ${SEEN.cell()}.` : `Saw that ${call(w, q, p.id)} ${SEEN[k]()}.${!child(q) && k === 'hunger' ? ` ${Cap(he(q))} did not say it aloud.` : ''}`, e.id, 4); } },
];
