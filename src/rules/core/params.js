// Everything a person is made of. 0..1 unless noted.
// base: where it drifts back to (number or fn of person). tau: days to drift back.
// seen: 'card' = player always sees it, 'sign' = only through behaviour, 'never' = hidden.
const TRAITS = {
  bold: 'sign', compassion: 'sign', scruple: 'sign', conform: 'sign',
  greed: 'sign', ambition: 'sign', volatile: 'never', age: 'card',
};
const STATE = {
  hunger:     { base: 0, tau: 3, seen: 'sign' },
  reserves:   { base: 0, tau: 14, seen: 'sign' },   // chronic hunger: 0 fine, 1 starved
  fatigue:    { base: 0.15, tau: 3, seen: 'sign' },
  chill:      { base: 0, tau: 3, seen: 'sign' },
  illness:    { base: 0, tau: 7, seen: 'sign' },
  health:     { base: p => p.s0.health, tau: 40, seen: 'sign' },
  fear:       { base: p => 0.25 * (1 - p.t.bold), tau: 4, seen: 'sign' },
  anger:      { base: 0.05, tau: 3, seen: 'sign' },
  grief:      { base: 0, tau: 11, seen: 'sign' },
  shame:      { base: 0, tau: 8, seen: 'sign' },
  hope:       { base: 0.3, tau: 6, seen: 'sign' },
  strain:     { base: 0.1, tau: 6, seen: 'sign' },
  expect:     { base: null, tau: 0, seen: 'never' }, // living standard they feel owed
  belief:     { base: p => p.s0.belief, tau: 40, seen: 'never' },
  trust:      { base: p => p.s0.trust, tau: 25, seen: 'sign' },   // in the administrator
  blame:      { base: p => p.s0.blame, tau: 40, seen: 'never' },  // 0 fate/self, 1 authority
  efficacy:   { base: p => p.s0.efficacy, tau: 30, seen: 'never' }, // "acting works"
  grievance:  { base: 0, tau: 25, seen: 'sign' },
  militancy:  { base: 0.03, tau: 45, seen: 'never' },
  order:      { base: p => p.s0.order, tau: 40, seen: 'never' },  // 0 autonomy, 1 order
  commitment: { base: 0, tau: 30, seen: 'never' },
  file:       { base: 0, tau: 12, seen: 'card' },   // what the office holds against them
  standing:   { base: p => p.s0.standing, tau: 20, seen: 'sign' },
  repute:     { base: 0, tau: 12, seen: 'sign' },   // others think they inform
  numb:       { base: 0, tau: 60, seen: 'never' },
};
export const FACTS = {
  household: 'card', block: 'card', post: 'card', rank: 'card', custody: 'card', stash: 'sign',
  faction: 'never', informer: 'never', goal: 'sign', past: 'never', grievanceTarget: 'never',
};
export default [
  ...Object.entries(TRAITS).map(([id, seen]) => ({ kind: 'param', id, trait: true, core: true, seen })),
  ...Object.entries(STATE).map(([id, d]) => ({ kind: 'param', id, ...d })),
];
