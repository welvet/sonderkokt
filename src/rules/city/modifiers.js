const hides = p => (p.past?.kind === 'papers' ? 0.12 : 0) + (p.stash > 2.5 ? 0.05 : 0) + (p.knows.length > 2 ? 0.03 : 0) + 0.08 * p.s.file;
export default [
  { kind: 'modifier', id: 'higher-quota', label: 'the new quota', days: 9, world: { levy: 1.45 }, push: { hunger: (w, p) => p.post === 'workshop' ? -0.25 : 0,  fatigue: (w, p) => p.post === 'workshop' ? 0.07 : 0, strain: (w, p) => p.post === 'workshop' ? 0.03 : 0 } },
  { kind: 'modifier', id: 'eased-levy', label: 'the smaller levy', days: 9, world: { levy: 0.65, fuel: 0.8 } },
  { kind: 'modifier', id: 'inspection', label: 'the inspection', days: 6, push: { fear: (w, p) => hides(p) * (1 - 0.6 * p.t.bold) },
    utility: { steal: -0.15, sabotage: -0.15, recruit: -0.15, inform: 0.1, petition: 0.12 } },
  { kind: 'modifier', id: 'no-convoy', label: 'the convoy that did not come', days: 5, world: { fuel: 0.65 }, push: { strain: (w, p) => 0.05 * p.s.chill } },
  { kind: 'modifier', id: 'dark', label: 'the dark', days: 2, world: { power: 0.35, made: 0.6 }, push: { fear: (w, p) => p.t.age < 12 ? 0.12 : 0.03 * (1 - p.t.bold) },
    utility: { steal: 0.14, leave: 0.18, sabotage: 0.08, attack: 0.06, court: 0.12, visit: -0.05 } },
  { kind: 'modifier', id: 'quarantine', label: 'the quarantine', days: 5, push: { strain: 0.03, hope: -0.03 }, utility: { visit: -0.5, recruit: -0.4, court: -0.5, leave: -0.3, share: -0.4, gossip: -0.2 } },
  { kind: 'modifier', id: 'crowded', label: 'two families in one room', days: 5, push: { fatigue: 0.05, chill: -0.15, strain: (w, p) => 0.05 * p.t.volatile }, utility: { quarrel: 0.1, recruit: -0.1 } },
  { kind: 'modifier', id: 'heat-off', label: 'the cold pipes', days: 4, push: { chill: 0.16, strain: 0.04, illness: (w, p) => p.t.age > 66 || p.t.age < 10 ? 0.05 : 0 }, utility: { inform: 0.12, denounce: 0.06 } },
  // Three days in which there is no longer any reason to put things off.
  { kind: 'modifier', id: 'on-the-list', label: 'the list', days: 3, stack: 'ignore', push: { fear: (w, p, m) => w.day - m.since < 1 ? 0.15 : 0, fatigue: 0.03 }, utility: { leave: 0.2, confess: 0.35, attack: 0.12, court: 0.25, visit: 0.15, forgive: 0.2, steal: 0.05 } },
  { kind: 'modifier', id: 'hidden-guest', label: 'the stranger under the stairs', days: 5, push: { fear: (w, p) => 0.07 * (1 - p.t.bold), hunger: 0.05, hope: (w, p) => p.t.age < 16 ? 0.05 : 0 }, utility: { visit: -0.1, gossip: -0.15 } },
  { kind: 'sign', id: 'guest-bread', when: p => p.mods?.some(m => m.id === 'hidden-guest'), text: () => 'carries home two bowls of soup and goes back for a third' },
  { kind: 'sign', id: 'list-coat', when: p => p.mods?.some(m => m.id === 'on-the-list'), text: () => 'has been returning borrowed things' },
];
