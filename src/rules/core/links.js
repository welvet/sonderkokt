// Hidden links, one row each: [from, to, weight, over, gain]. Daily push = weight * excess over threshold * gain(p).
const on = (k, a = 1.6) => p => Math.max(0.1, 1 + a * (p.t[k] - 0.5));
const off = (k, a = 1.6) => on(k, -a);
const LINKS = [
  ['hunger',  'reserves',  0.16, 0.25],
  ['hunger',  'strain',    0.18, 0.2],
  ['hunger',  'anger',     0.14, 0.45, on('volatile')],
  ['reserves','health',   -0.20, 0.22],
  ['reserves','illness',   0.06, 0.4],
  ['reserves','trust',    -0.06, 0.25],
  ['reserves','order',    -0.03, 0.4],              // the starved stop caring for rules
  ['chill',   'illness',   0.10, 0.4],
  ['chill',   'strain',    0.12, 0.3],
  ['fatigue', 'strain',    0.14, 0.45],
  ['fatigue', 'fear',      0.05, 0.6, off('bold')],
  ['strain',  'illness',   0.07, 0.55],
  ['strain',  'hope',     -0.10, 0.4],
  ['illness', 'health',   -0.13, 0.35],
  ['illness', 'fatigue',   0.15, 0.3],
  ['grief',   'fear',     -0.20, 0.5],              // nothing left to lose
  ['grief',   'strain',    0.10, 0.3],
  ['grief',   'health',   -0.05, 0.55, p => p.t.age > 55 ? 2.2 : 0.6],
  ['grief',   'hope',     -0.14, 0.25],
  ['fear',    'numb',      0.05, 0.5],              // terror wears out
  ['fear',    'trust',    -0.05, 0.5],
  ['numb',    'fear',     -0.15, 0.4],
  ['numb',    'hope',     -0.05, 0.5],
  ['shame',   'strain',    0.10, 0.4],
  ['shame',   'standing', -0.05, 0.5],
  ['anger',   'grievance', 0.13, 0.2],              // residue
  ['hope',    'strain',   -0.12, 0.4],
  ['hope',    'efficacy',  0.03, 0.5],
  ['trust',   'belief',    0.02, 0.6],
  ['grievance','commitment',0.04, 0.45, p => p.faction ? 1 : 0],
  ['militancy','fear',    -0.06, 0.4],
];
export default LINKS.map(([from, to, weight, over = 0, gain]) => ({ kind: 'link', id: `${from}->${to}`, from, to, weight, over, gain }));
