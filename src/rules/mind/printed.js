import { event } from '../../api.js';
import { P, push, say, clamp, eff, warm, mind, here, he, his, him, best, tie, free } from './_mind.js';
// The habit left from before: the sheet knows better than the hand. Which one they obey stays with them for a week.
const SHEET = {
  power: ['The printed sheet said four full turns on the return valve', 'It felt wrong at two', 'the valve split along the seam', 'two turns', 'two turns on the return valve were enough'],
  workshop: ['The printed table gave the temper for the blades as nine minutes', 'The steel had the right colour at five', 'the blades snapped in the first cold', 'five minutes', 'five minutes were enough for the blades'],
  farm: ['The printed calendar said to open the vents at dawn', 'There was frost on the glass', 'the seedlings under the vents went black', 'after the frost', 'the vents should wait until the glass had cleared'],
  clinic: ['The printed card gave the dose as two spoons', 'The patient was very small', 'the patient could not be woken until evening', 'half a spoon', 'half a spoon of that medicine was enough'],
};
export default [
  { kind: 'event', id: 'the-printed-sheet', scope: 'person', once: true, max: 1, chance: (w, p) => SHEET[p.post] && !p.held && !p.rank && w.day > 2 && !mind(p).sheet ? (p.post === 'farm' ? 0.007 : 0.014) : 0,
    run: (w, p) => { const [a, b] = SHEET[p.post], own = 0.5 * p.skill + 0.35 * eff(p, 'bold') + 0.3 * p.s.efficacy - 0.4 * eff(p, 'conform') - 0.25 * p.s.fear > 0.25;
      const e = event(w, 'sheet', { actor: p.id, about: p.id, label: 'the printed sheet', did: () => own ? 'gone against the printed sheet' : 'followed the printed sheet' }); mind(p).sheet = { own, day: w.day, ev: e.id }; push(p, 'strain', 0.08, 'life'); say(w, p, `${a}. ${b}. ${p.name} ${own ? 'did it by hand and eye, and signed that the sheet had been followed' : 'did what the sheet said'}.`, e.id, 3); } },
  { kind: 'hook', id: 'sheet-comes-due', phase: 'work', each: (w, p) => { const x = mind(p).sheet; if (!x || x.due || p.held || w.day - x.day < 4) return; x.due = w.day; const [, , harm, right, full] = SHEET[p.post] || []; if (!harm) return;
    if (!x.own) { if (p.post !== 'clinic') w.condition = clamp(w.condition - 0.03);
      if (p.t.scruple > 0.5) { push(p, 'shame', 0.4, 'life'); say(w, p, `It had come out by then that ${harm}. The sheet was read aloud and ${p.name} was cleared. ${p.name} did not say that ${he(p)} had known.`, x.ev, 4); }
      else { push(p, 'efficacy', -0.15, 'life'); push(p, 'order', 0.1, 'life'); say(w, p, `It had come out by then that ${harm}. ${p.name} showed them the sheet, and kept it folded in ${his(p)} pocket afterwards.`, x.ev, 3); } return; }
    push(p, 'efficacy', 0.25, 'life'); const q = best(free(w).filter(q => q !== p && q.post === p.post && !q.rank && !mind(q).sheet?.own), q => (p.ties[q.id]?.warmth || 0));
    if (q && p.s.fear < 0.3 && p.t.compassion + 0.3 * p.t.bold > 0.55) { warm(q, p, 0.25); push(p, 'standing', 0.12, 'life'); push(q, 'efficacy', 0.1, 'life'); say(w, p, `Told ${q.name} that ${full}, whatever the sheet said, and showed ${him(q)} how to tell.`, x.ev, 3); say(w, q, `${p.name} showed ${him(q)} how to tell without the sheet. It took ten minutes. No one had ever offered.`, x.ev, 3); }
    else { push(p, 'fear', 0.1, 'life'); push(p, 'strain', 0.1, 'life'); say(w, p, `Wrote "${right}" on the underside of ${his(p)} bench, where no one would be asked to explain it.`, x.ev, 3); } } },
];
