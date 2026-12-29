export default [
  { kind: 'modifier', id: 'no-coat', label: 'going without a coat', days: 40, push: { chill: w => 0.16 * w.cold } },
  { kind: 'modifier', id: 'lit', label: 'the fire', days: 4, push: { chill: -0.35, hope: 0.02 } },
  { kind: 'modifier', id: 'one-stove', label: 'living two families to a room', days: 9, push: { chill: -0.3, strain: 0.02 } },
  { kind: 'modifier', id: 'bark-soup', label: 'the bark soup', days: 8, push: { hunger: -0.16, illness: 0.008 } },
  { kind: 'modifier', id: 'ruler', label: 'the bread cut with a ruler', days: 30, push: { strain: 0.015, hope: -0.02 } },
  { kind: 'modifier', id: 'dead-card', label: 'the ration card of the dead', days: 60, push: { unsaid: 0.07, hunger: -0.08, shame: (w, p) => p.t.age >= 16 ? 0.05 * p.t.scruple : 0 } },
  { kind: 'modifier', id: 'unburied', label: 'having no grave to go to', days: 25, push: { grief: 0.05, anger: (w, p) => 0.04 * p.s.blame } },
  { kind: 'modifier', id: 'expecting', label: 'the pregnancy', days: 60, push: { fatigue: 0.05, hunger: 0.05 } },
  { kind: 'modifier', id: 'nursing', label: 'feeding the baby', days: 60, push: { hunger: 0.07, fatigue: 0.06, burden: 0.07, hope: 0.03 } },
];
