import { he, his } from '../../api.js';
const member = p => p.faction ? 1 : 0;
export default [
  // What the cause and private life pull apart. Fades slowly, eats commitment and sleep.
  { kind: 'param', id: 'torn', base: 0, tau: 9, seen: 'sign' },
  { kind: 'link', id: 'torn->commitment', from: 'torn', to: 'commitment', weight: -0.12, over: 0.3, gain: member },
  { kind: 'link', id: 'torn->strain', from: 'torn', to: 'strain', weight: 0.1, over: 0.3 },
  { kind: 'line', id: 'torn-high', param: 'torn', above: 0.42, ok: p => p.faction, text: (p, y) => `Walked to the corner where the meetings were held, stood there, and walked round the block instead${y ? `. It was because of ${y}` : ''}.`, weight: 4 },
  { kind: 'sign', id: 'torn-sign', when: p => p.s.torn > 0.35, text: p => `leaves home at dusk, comes back before the lamps are out, leaves again` },
  { kind: 'modifier', id: 'fac-schedule', label: 'the printed schedule', days: 4, world: { made: 1.15, power: 1.08 }, push: { fatigue: 0.07 } },
  { kind: 'modifier', id: 'fac-patrol', label: "the Vigil's patrols", days: 5, utility: { steal: -0.2, attack: -0.25, sabotage: -0.15, visit: -0.05, 'fac-warn': -0.05 }, push: { fear: (w, p) => p.s.file > 0.3 || p.facPapers !== undefined ? 0.07 : -0.05 } },
  { kind: 'modifier', id: 'fac-martyr', label: 'the name on the wall', days: 7, push: { commitment: 0.03 }, utility: { recruit: 0.12, petition: 0.06, 'fac-quit': -0.1 } },
];
