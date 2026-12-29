// Four slow stores. None is felt as it fills; each shows only in what the person finally does.
export default [
  { kind: 'param', id: 'unwept', base: 0, tau: 50, seen: 'never' },     // grief put away because someone had to go on
  { kind: 'param', id: 'swallowed', base: 0, tau: 30, seen: 'never' },  // anger never shown
  { kind: 'param', id: 'excused', base: 0, tau: 45, seen: 'never' },      // what a believer has had to explain away
  { kind: 'param', id: 'envy', base: 0, tau: 10, seen: 'never' },       // of one particular person

  // Only those who hide anger store it: the frightened, the obedient, the slow to flare.
  { kind: 'link', id: 'anger-is-swallowed', from: 'anger', to: 'swallowed', weight: 0.55, over: 0.09, gain: p => 1.7 - p.t.volatile, when: (w, p) => p.t.conform > 0.52 || p.s.fear > 0.3 || p.t.age < 16 },
  { kind: 'link', id: 'swallowed-wears', from: 'swallowed', to: 'strain', weight: 0.08, over: 0.2 },
  { kind: 'link', id: 'unwept-numbs', from: 'unwept', to: 'numb', weight: 0.09, over: 0.15 },
  { kind: 'link', id: 'unwept-sleepless', from: 'unwept', to: 'fatigue', weight: 0.25, over: 0.15 },
  // The same evidence makes the obedient believe harder and the stubborn believe less.
  { kind: 'link', id: 'excused-denied', from: 'excused', to: 'belief', weight: 0.06, over: 0.08, when: (w, p) => p.t.conform > 0.5 && !p.mind?.cracked },
  { kind: 'link', id: 'excused-heard', from: 'excused', to: 'belief', weight: -0.09, over: 0.12, when: (w, p) => p.t.conform <= 0.5 },
  { kind: 'link', id: 'envy-blames', from: 'envy', to: 'grievance', weight: 0.06, over: 0.25, gain: p => p.s.blame * 1.5 },
  { kind: 'link', id: 'envy-shames', from: 'envy', to: 'shame', weight: 0.08, over: 0.25, gain: p => Math.max(0.1, 2 * p.t.scruple) },
];
