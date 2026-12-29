import { his, him, he, Cap } from '../../api.js';
// Slow hidden change shows up in a life only when it crosses a line.
export default [
  { kind: 'line', id: 'belief-low', param: 'belief', below: 0.22, ok: p => p.s0.belief > 0.4, text: (p, y) => `Stopped believing what the loudspeakers said${y ? `. It was ${y} that did it` : ''}.`, weight: 5 },
  { kind: 'line', id: 'belief-high', param: 'belief', above: 0.82, ok: p => p.s0.belief < 0.72, text: (p, y) => `Began to speak of the Administration with real love${y ? `. ${Cap(his(p))} faith had grown out of ${y}` : ''}.`, weight: 5 },
  { kind: 'line', id: 'militancy-high', param: 'militancy', above: 0.3, text: (p, y) => `Caught ${him(p)}self thinking about which doors at the plant were not locked${y ? `. It had begun with ${y}` : ''}.`, weight: 5 },
  { kind: 'line', id: 'efficacy-low', param: 'efficacy', below: 0.12, ok: p => p.s0.efficacy > 0.22, text: (p, y) => `Stopped expecting that anything ${he(p)} did would matter${y ? `, after ${y}` : ''}.`, weight: 4 },
  { kind: 'line', id: 'trust-low', param: 'trust', below: 0.15, ok: p => p.s0.trust > 0.35, text: (p, y) => `Lost the last of ${his(p)} trust in the administrator${y ? `, after ${y}` : ''}.`, weight: 3 },
  { kind: 'line', id: 'grievance-high', param: 'grievance', above: 0.42, ok: p => p.s0.blame > 0.45, text: (p, y) => `Had begun to keep count of what was owed to ${him(p)}${y ? `. First on the count was ${y}` : ''}.`, weight: 3 },
  { kind: 'line', id: 'hunger-high', param: 'hunger', above: 0.42, ok: p => p.t.ambition > 0.52, text: (p, y) => `Wiped the pot with a finger when ${he(p)} thought no one was looking.`, weight: 2 },
  { kind: 'line', id: 'numb-high', param: 'numb', above: 0.38, ok: p => p.t.compassion > 0.48, text: p => `Walked past a man being dragged from his door and did not slow down.`, weight: 4 },
  { kind: 'line', id: 'reserves-high', param: 'reserves', above: 0.45, text: (p, y) => `Had grown so thin that ${his(p)} ring would not stay on.`, weight: 3 },
  { kind: 'line', id: 'shame-high', param: 'shame', above: 0.65, ok: p => p.t.bold < 0.55, text: (p, y) => `Could not meet anyone's eyes${y ? ` after ${y}` : ''}.`, weight: 3 },
  { kind: 'line', id: 'repute-high', param: 'repute', above: 0.4, text: (p) => `Noticed that people stopped talking when ${he(p)} came in.${p.informer ? '' : ` ${Cap(he(p))} had never informed on anyone.`}`, weight: 4 },
  // Small things. They reach the story only in a life where nothing else has happened for days (see say()).
  { kind: 'line', id: 'chill-high', param: 'chill', above: 0.25, text: p => `Slept in ${his(p)} coat, with ${his(p)} boots under the blanket so that they would not freeze.`, weight: 1 },
  { kind: 'line', id: 'fatigue-high', param: 'fatigue', above: 0.29, ok: p => p.t.age >= 16, text: p => `Fell asleep over supper with the spoon still in ${his(p)} hand.`, weight: 1 },
  { kind: 'line', id: 'hope-high', param: 'hope', above: 0.46, text: p => `Hummed something on the stairs, and stopped on hearing a door open.`, weight: 1 },
  { kind: 'line', id: 'hope-low', param: 'hope', below: 0.27, text: p => `Let the kitchen clock run down, and did not wind it.`, weight: 1 },
  { kind: 'line', id: 'trust-high', param: 'trust', above: 0.62, ok: p => p.t.age >= 16, text: p => `Said in the queue that this administrator was at least trying. No one answered.`, weight: 1 },
];
