import { mind, he, his } from './_mind.js';
// Behaviour only. Two different stories can show the same sign.
export default [
  { kind: 'sign', id: 'too-steady', when: p => p.s.unwept > 0.3, text: () => 'has not missed a shift, and has not mentioned it' },
  { kind: 'sign', id: 'very-polite', when: p => p.s.swallowed > 0.28, text: p => `says "of course" before ${he(p)} has heard the question` },
  { kind: 'sign', id: 'portrait', when: p => mind(p).cracked, text: () => 'has a bare nail on the wall' },
  { kind: 'sign', id: 'portrait-stairs', when: p => mind(p).zealot && !mind(p).cracked, text: p => `has turned ${his(p)} portrait of the Administrator to face the stairs` },
  { kind: 'sign', id: 'watches', when: p => p.s.envy > 0.28, text: () => 'can say what the neighbours had for supper' },
  { kind: 'sign', id: 'night-light', when: p => mind(p).ritual?.n > 0, text: p => ({ lamp: 'burns lamp oil every night', boots: 'has a pair of clean boots by the door that no one wears', latch: 'can be heard at the door several times a night' })[mind(p).ritual.kind] },
];
