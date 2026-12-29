import { clamp, Cap, he, his, him, near, push } from './_t.js';
const bell = r => clamp((r() + r() + r()) / 3 * 1.5 - 0.25);
const STIFF = p => Math.max(0.1, 2 * p.t.unbending);
export default [
  { kind: 'param', id: 'constancy', trait: true, seen: 'never', gen: (p, r) => clamp(0.7 * bell(r) + 0.3 * p.t.scruple) },   // keeps faith when it costs
  { kind: 'param', id: 'unbending', trait: true, seen: 'sign', gen: (p, r) => clamp(0.75 * bell(r) + 0.25 * p.t.ambition) }, // cannot bear to ask, or to be helped
  { kind: 'param', id: 'credit', base: p => 0.35 + 0.35 * p.t.constancy, tau: 25, seen: 'sign' }, // is their word believed
  { kind: 'param', id: 'beholden', base: 0, tau: 14, seen: 'never' },
  { kind: 'param', id: 'solitude', base: 0.1, tau: 8, seen: 'sign' },
  { kind: 'link', id: 'beholden->anger', from: 'beholden', to: 'anger', weight: 0.12, over: 0.2, gain: STIFF },
  { kind: 'link', id: 'beholden->shame', from: 'beholden', to: 'shame', weight: 0.08, over: 0.2, gain: STIFF },
  { kind: 'link', id: 'solitude->hope', from: 'solitude', to: 'hope', weight: -0.12, over: 0.4 },
  { kind: 'hook', id: 'alone', phase: 'sleep', each: (w, p) => { if (p.held) return; const s = near(w, p).reduce((a, { t }) => a + Math.max(0, t.warmth), 0); if (s < 2.4) push(p, 'solitude', 0.05 * (2.4 - s), 'life'); } },
  { kind: 'line', id: 'solitude-high', param: 'solitude', above: 0.42, ok: p => p.t.age >= 16, weight: 3, text: p => `Had not spoken aloud to anyone for three days. ${Cap(he(p))} read the ration notice out to hear ${his(p)} own voice.` },
  { kind: 'sign', id: 'credit-low', when: p => p.s.credit < 0.25, text: () => 'neighbours no longer lend without a witness' },
  { kind: 'sign', id: 'stung', when: p => p.s.beholden > 0.35 && p.t.unbending > 0.5, text: p => `leaves the room when a certain neighbour is kind to ${him(p)}` },
  { kind: 'sign', id: 'two-doors', when: (p, w) => (w.bonds || []).some(t => t.k === 'affair' && !t.shut && t.a === p.id), text: () => 'takes the long way home' },
];
