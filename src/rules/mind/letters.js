import { P, push, say, kin, warm, mind, vary, adult, home, he, his, him, Cap } from './_mind.js';
// Writing to the Capital. No one in this file ever learns whether a letter was read.
const unsure = p => p.s.doubt ?? 0.3; // 0 sure that people are up there, 1 sure that no one is. Owned by the factions pack.
const sway = (p, d, ev) => { if (p.s.doubt !== undefined) push(p, 'doubt', d, ev); };
const about = (w, p) => p.mem.filter(m => m.victim !== p.id && m.strength > 0.25 && kin(p.ties[m.victim] || {}) && (P(w, m.victim).held || P(w, m.victim).dead) && w.day - m.day > 0).sort((a, b) => b.strength - a.strength)[0];
export default [
  // Those who have given up on the office but not on everyone.
  { kind: 'action', id: 'mind-write-capital', place: 'gate', scene: 'letter', cd: 2, can: (w, p) => { if (!adult(p) || mind(p).letters?.done) return null; const x = mind(p).letters, m = x ? null : about(w, p);
      return x ? (x.n < 4 ? { x } : null) : m && unsure(p) < 0.55 && p.s.trust < 0.36 && p.s.order > 0.45 ? { x: { n: 0, who: m.victim, ev: m.ev, day: w.day } } : null; },
    terms: (w, p, { x }) => [[0.16], [0.35 * p.s.grief, 'grief'], [0.25 * p.s.order], [0.2 * (1 - unsure(p))], [x.n ? 0.25 : 0], [-0.2 * p.s.fear]],
    do: (w, p, { x }) => { mind(p).letters = x; x.n++; x.last = w.day; const v = P(w, x.who); push(p, 'strain', -0.1, 'life'); push(p, 'hope', x.n < 3 ? 0.08 : -0.06, x.ev);
      if (x.n === 1) say(w, p, `Wrote to the Capital about ${v.name}, two pages, and gave the letter to the convoy driver.`, x.ev, 3);
      if (x.n === 3) say(w, p, `Wrote to the Capital a third time. ${vary(p, [`It was one line long.`, `This one said nothing about ${v.name}. It asked whether they had snow.`, `${Cap(he(p))} left out ${his(p)} own name.`])}`, x.ev, 3); } },
  { kind: 'hook', id: 'no-answer', phase: 'evening', each: (w, p) => { const x = mind(p).letters; if (!x || x.done || p.held) return; const v = P(w, x.who), e = w.ev[x.ev];
    // It may have been the letter. It may have been the date.
    if (e.type === 'arrest' && !v.dead && !v.held && !v.gone) { x.done = w.day; if (p.t.conform + p.s.belief > 0.95) { sway(p, -0.3, x.ev); push(p, 'order', 0.25, x.ev); push(p, 'belief', 0.2, x.ev); say(w, p, `Wrote to the Capital to thank them for ${v.name}. The clerk at the gate said ${he(v)} had only served ${his(v)} days.`, x.ev, 4); }
      else say(w, p, `Asked ${v.name} whether anyone had mentioned a letter. No one had mentioned a letter.`, x.ev, 3); return; }
    if (x.n < 2 || w.day - x.last < (x.n > 2 ? 2 : 4)) return; x.done = w.day;
    if (p.t.conform > 0.6) { sway(p, -0.15, x.ev); push(p, 'strain', -0.25, x.ev); push(p, 'efficacy', -0.15, x.ev); push(p, 'grief', -0.2, x.ev); say(w, p, `Kept a copy of each letter to the Capital in order of date, and told people they were being considered.`.replace(/^Kept/, `${p.name} kept`), x.ev, 4); }
    else if (p.t.bold + p.s.efficacy > 0.95) { sway(p, 0.35, x.ev); push(p, 'order', -0.35, x.ev); push(p, 'efficacy', 0.3, x.ev); push(p, 'fear', -0.3, x.ev); push(p, 'grief', -0.15, x.ev); say(w, p, `Used the last of the writing paper to light the stove. Whoever they were, ${he(p)} said, ${he(p)} was done asking them.`.replace(/^Used/, `${p.name} used`), x.ev, 4); }
    else { sway(p, 0.25, x.ev); push(p, 'hope', -0.4, x.ev); push(p, 'order', -0.15, x.ev); const q = home(w, p)[0]; if (q) warm(q, p, 0.05); say(w, p, `Wrote another letter to the Capital, sealed it, and put it in the drawer. ${q ? `${q.name} asked when it would be sent. ${p.name} said the convoy was late.` : `The convoy came and went.`}`, x.ev, 4); } } },
];
