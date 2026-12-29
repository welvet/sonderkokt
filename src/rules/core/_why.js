import { P, he, his, him, Cap, kin, call, phrase, eff } from '../../api.js';
// Why somebody does it, in one short sentence, from what is already in the simulation. Empty when there is nothing to say.
const OPEN = ['blackmail', 'attack', 'refusal', 'brokenword', 'said', 'docked', 'turned-away', 'fac-order']; // done to somebody's face
const HURTS = [...OPEN, 'theft', 'inform', 'betrayal', 'false-report', 'questioning'];
// What q has done to p that p knows of.
export const wrong = (w, p, q) => w.ev.findLast(e => e.actor === q.id && e.target === p.id && HURTS.includes(e.type) && (OPEN.includes(e.type) || p.knows.some(k => k.ev === e.id && k.actor === q.id)));
// An old quarrel is about something small, and both sides remember the same thing.
const OLD = ['a ladder that came back with a rung missing', 'a place in the coal queue, two winters ago', 'a dog', 'who had left the yard door open the night the pipes froze', 'a coat button', 'a game of cards', 'the wall between their beds, which was thin', 'a jar of beetroot'];
export const over = (p, q) => OLD[(Math.min(p.id, q.id) * 7 + Math.max(p.id, q.id) * 3) % OLD.length];
export const grudge = (w, p, q, not) => { const e = wrong(w, p, q); return e && e.id === not ? '' : e ? `${Cap(he(p))} had not forgotten ${e.mine && e.about === p.id ? e.mine : e.label.endsWith(' ' + p.name) ? e.label.slice(0, -p.name.length) + him(p) : e.label}.` : p.ties[q.id]?.kind === 'rival' ? `They had not spoken properly since a quarrel over ${over(p, q)}.` : ''; };
// The heaviest of several motives, as [weight, key, sentence].
export const motive = list => list.filter(x => x[2]).sort((a, b) => b[0] - a[0])[0] ?? [0, 'habit', ''];
export const pickBy = (p, xs) => xs[p.id % xs.length];
export const BEGAN = ['a borrowed needle', 'walking home from the same shift, slowly', 'a game of cards that went on past curfew', 'an argument about salt', 'one umbrella'];
export const began = (p, q) => BEGAN[(p.id + q.id) % BEGAN.length];
// What the act looked like, because of who did it.
export const manner = (p, o) => { const t = p.t, x = [['bold', eff(p, 'bold')], ['compassion', eff(p, 'compassion')], ['scruple', eff(p, 'scruple')], ['conform', eff(p, 'conform')], ['greed', t.greed], ['ambition', t.ambition]]
  .map(([k, v]) => [Math.abs(v - 0.5), k + (v > 0.5 ? '+' : '-')]).filter(([d, k]) => d > 0.17 && o[k]).sort((a, b) => b[0] - a[0])[0]; return x ? ' ' + o[x[1]] : ''; };
export const claim = (e, by, to, act, o = {}) => { (e.claims ??= []).push({ by: by?.id ?? by, to: to?.id ?? to ?? null, act, believes: true, mood: 'flat', ...o }); return e; };
export { phrase, call, kin, his };
