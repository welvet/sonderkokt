import { event, say, his, him, he, Cap } from '../../api.js';
// Somebody who wants to leave has had a reason since long before day 1. It is a thing they carry, and it comes back when they go, or do not.
const WISH = [
  ['postcard', 'the postcard of the harbour', p => `Kept a postcard of a harbour in the lining of ${his(p)} cap. The people in it had their sleeves rolled up.`],
  ['key', 'the key to the other house', p => `Carried a key to a house on the far side of the seal, and oiled it every week.`],
  ['tram ticket', 'the return ticket', p => `Still had a return ticket for the tram to the lake. ${Cap(he(p))} had only ever used the half that came here.`],
  ['letter', 'the unfinished letter', p => `Had one letter from outside, eleven years old. It stopped in the middle of a sentence, and ${he(p)} wanted to know how it ended.`],
  ['seed packet', 'the seed packet', p => `Kept an empty seed packet with a yellow field on it. Nothing had ever grown like that in here.`],
];
export default [
  { kind: 'hook', id: 'wish', phase: 'morning', run: (w, r) => { if (w.day !== 1) return; let i = Math.floor(r() * WISH.length);
    for (const p of w.people) { if (p.goal?.kind !== 'leave' || p.goal.ev !== undefined) continue; const [thing, label, text] = (p.t.age < 28 ? WISH.filter(x => !['tram ticket', 'letter'].includes(x[0])) : WISH)[i++ % (p.t.age < 28 ? 3 : WISH.length)]; p.wish = thing;
      const e = event(w, 'wish', { actor: p.id, about: p.id, label, did: () => `kept ${label}` }); p.goal.ev = e.id; say(w, p, text(p), e.id, 3); } } },
];
