import { he, his } from '../../api.js';
// What an attentive administrator could notice. Behaviour only: never a number, never the reason.
const SIGNS = [
  [p => p.s.reserves > 0.35, p => 'clothes hang loose'], [p => p.s.hunger > 0.5, p => 'first in the bread queue, every day'],
  [p => p.s.fatigue > 0.55, p => 'seen asleep standing up'], [p => p.s.illness > 0.4, p => 'coughing'], [p => p.s.grief > 0.45, p => 'sets a place at the table for someone who is not there'],
  [p => p.s.fear > 0.55, p => 'praises the office without being asked'], [p => p.s.fear < 0.15 && p.s.militancy > 0.25, p => 'has stopped looking over ' + his(p) + ' shoulder'],
  [p => p.s.anger > 0.45, p => 'slammed a door on a neighbour'], [p => p.s.shame > 0.45, p => 'crosses the street to avoid people'], [p => p.stash > 2.5, p => 'not losing weight'],
  [p => p.s.repute > 0.3, p => 'eats alone'], [p => p.s.standing > 0.65, p => 'others wait to hear what ' + he(p) + ' thinks'], [p => p.goal?.kind === 'truth', p => 'has been asking questions'],
  [p => p.goal?.kind === 'avenge', p => 'keeps watching one particular door'], [p => p.s.trust < 0.2, p => 'no longer returns a greeting'], [p => p.faction && p.s.commitment > 0.5, p => 'out late twice this week'],
  [p => p.s.militancy > 0.35, p => 'asked a colleague about the plant night shift'], [p => p.informer, p => 'has white bread'], [p => p.s.numb > 0.35, p => 'did not react to the arrest next door'], [p => p.past?.kind === 'wasting', p => 'buys no new boots for winter'],
];
export default SIGNS.map(([when, text], i) => ({ kind: 'sign', id: 'sign' + i, when, text }));
