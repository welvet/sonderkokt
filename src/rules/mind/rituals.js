import { P, push, say, warm, kin, mind, here, close, his, him } from './_mind.js';
// What the powerless do every night. Each ritual can end, and the ending says what became of them.
const START = { lamp: (p, v) => `Put a lamp in the window for ${v.name} and left it burning until curfew.`, boots: (p, v) => `Cleaned ${v.name}'s boots and stood them by the door.`, latch: () => `Got up three times in the night to check the latch.` };
const LATER = { lamp: p => `Traded ${his(p)} scarf for lamp oil.`, boots: (p, v) => `By then ${p.name} had worn through the polish on ${v.name}'s boots.`, latch: p => `It was nine times a night now. ${p.name} kept a chair by the door to sit on.` };
export default [
  { kind: 'hook', id: 'ritual-begins', phase: 'evening', each: (w, p) => { const m = mind(p); if (p.held || p.t.age < 12 || m.ritual || (m.rituals || 0) > 1 || p.s.efficacy > 0.34) return;
    const lossOf = f => p.mem.filter(x => x.victim !== p.id && x.strength > 0.4 && f(P(w, x.victim))).sort((a, b) => b.strength - a.strength)[0], h = lossOf(v => v.held), d = lossOf(v => v.dead && v.t.age > 5 && (v.household === p.household || kin(p.ties[v.id] || {})) && !mind(v).bootsWith);
    const kind = h ? 'lamp' : d && !m.loss ? 'boots' : p.s.fear > 0.45 && p.t.bold < 0.45 ? 'latch' : null; if (kind === 'boots') mind(P(w, d.victim)).bootsWith = p.id; if (kind) m.ritual = { kind, who: (h || d)?.victim, ev: (h || d)?.ev, n: 0, day: w.day }; } },
  { kind: 'action', id: 'mind-ritual', cd: 0, can: (w, p) => { const x = mind(p).ritual; return x ? { x } : null; },
    terms: (w, p, { x }) => [[0.12 + 0.35 * (1 - p.s.efficacy)], [0.25 * p.s.grief, 'grief'], [x.kind === 'latch' ? 0.45 * p.s.fear : 0, 'fear'], [x.n > 1 ? 0.06 : 0], [-0.15 * p.s.hope]],
    do: (w, p, { x }) => { x.n++; push(p, 'strain', -0.12, 'life'); push(p, 'fatigue', x.kind === 'latch' ? 0.12 : 0.04, x.ev ?? 'fear'); push(p, 'fear', -0.06, 'life'); const v = P(w, x.who);
      if (x.n === 1) say(w, p, START[x.kind](p, v), x.ev ?? null, 3); if (x.n === 5 && !p.once["mind_" + x.kind]) { p.once["mind_" + x.kind] = 1; say(w, p, LATER[x.kind](p, v), x.ev ?? null, 3); } } },
  { kind: 'hook', id: 'ritual-ends', phase: 'night', each: (w, p, r) => { const m = mind(p), x = m.ritual; if (!x || p.held) return; const v = P(w, x.who), done = () => { m.ritual = null; m.rituals = (m.rituals || 0) + 1; };
    if (!x.n) { if (w.day - x.day > 6 || x.kind === 'lamp' && !v.held) { m.ritual = null; if (x.kind === 'boots') mind(v).bootsWith = null; } return; }
    if (x.kind === 'lamp') { if (v.held) return; done();
      if (v.dead || v.gone) { push(p, 'hope', -0.4, x.ev); push(p, 'efficacy', -0.2, x.ev); say(w, p, `Let the lamp burn out, and did not fill it again.`, x.ev, 4); }
      else { warm(p, v, 0.2); warm(v, p, 0.2); push(p, 'efficacy', 0.2, x.ev); push(v, 'hope', 0.25, x.ev); push(v, 'shame', -0.3, x.ev); if (v.household !== p.household || !v.diary.some(d => d.day === w.day && d.text.startsWith('The lamp was still'))) say(w, v, v.household === p.household ? `The lamp was still burning in the window.` : `There was a lamp burning in ${p.name}'s window. Someone told ${v.name} it had been there every night.`, x.ev, 4); say(w, p, `Took the lamp out of the window.`, x.ev, 3); } }
    else if (x.kind === 'boots') { const poor = close(w, p, 0.1).find(q => q.sex === v.sex && Math.abs(q.t.age - v.t.age) < 14 && q.household !== v.household);
      if (p.s.hunger > 0.3 && p.stash < 0.2) { done(); p.stash += 1.5; push(p, 'shame', 0.35, x.ev); push(p, 'grief', 0.15, x.ev); say(w, p, `Took ${v.name}'s boots to the depot gate and came back with a bag of flour.`, x.ev, 4); }
      else if (x.n >= 3 && p.s.grief < 0.3 && poor && r() < 0.4) { done(); push(p, 'grief', -0.4, x.ev); push(p, 'hope', 0.2, x.ev); push(poor, 'hope', 0.15, x.ev); push(poor, 'chill', -0.2, x.ev); warm(poor, p, 0.2); say(w, p, `Gave ${v.name}'s boots to ${poor.name}, and laced them for ${him(poor)}.`, x.ev, 4); say(w, poor, `${p.name} gave ${him(poor)} ${v.name}'s boots. They fitted.`, x.ev, 3); } }
    else if (p.s.fear < 0.24) { done(); say(w, p, `Went to bed, and saw in the morning that the latch had been open all night.`, null, 3); push(p, 'hope', 0.15, 'life'); } } },
  { kind: 'reaction', id: 'latch-was-shut', on: 'arrest', run: (w, e) => { const p = P(w, e.target), x = p && mind(p).ritual; if (x?.kind === 'latch' && x.n) { mind(p).ritual = null; push(p, 'efficacy', -0.3, e.id); push(p, 'fear', -0.3, e.id); say(w, p, `The latch had been shut. They had a key.`, e.id, 4); } } },
];
