import { P, push, say, event, warm, free, eff, mind, best, here, he, his, him } from './_mind.js';
import { meet } from '../../api.js';
import { weep } from './grief.js';
// One thing a person does for no reason. It stops before they do, and it can be sold.
const THING = {
  violin: { a: 'the violin', first: `Played the violin after curfew with a cloth over the strings.`, stop: `The violin stayed in its case.`, again: `Took the violin out again. It was badly out of tune.` },
  chess: { a: 'the chess set', first: `Set out the chess board, played both sides, and lost.`, stop: `The chess pieces stood in the middle of a game, and dust settled on them.`, again: `Sat down to the game that had been left standing, and took a bishop.` },
  chives: { a: 'the window box', first: `Counted the chives in the window box. There were eleven.`, stop: `The chives in the window box went yellow.`, again: `Found one green shoot in the window box and turned it to the light.` },
  birds: { a: 'the carving knife', first: `Carved a small bird out of a broken chair leg.`, stop: `The new bird stayed on the table without wings.`, again: `Took up the knife and gave the bird its wings.` },
  atlas: { a: 'the atlas', first: `Read the atlas in bed, the pages with the south coast.`, stop: `The atlas went under the short leg of the table.`, again: `Took the atlas out from under the table and let the table rock.` },
};
const BREAK = { violin: 'Took up the violin and stopped halfway through', chess: 'Set out the chess board for two', chives: 'Began to water the window box', birds: 'Began to carve a bird' };
export default [
  { kind: 'hook', id: 'keepsakes', phase: 'morning', each: (w, p, r) => { if (w.day !== 1 || p.t.age < 12 || r() > 0.42) return; const ks = Object.keys(THING);
    mind(p).pastime = { kind: p.goal?.kind === 'leave' ? 'atlas' : ks[Math.floor(r() * 4)], on: true, has: true }; } },
  { kind: 'action', id: 'mind-pastime', cd: 1, can: (w, p) => { const x = mind(p).pastime; return x?.has && x.on ? { x } : null; },
    terms: (w, p) => [[0.16], [0.35 * p.s.hope], [0.2 * (0.5 - p.t.ambition)], [-0.3 * p.s.fatigue], [-0.3 * p.s.hunger], [0.12 * p.s.strain]],
    do: (w, p, { x }) => { push(p, 'strain', -0.12, 'life'); push(p, 'hope', 0.08, 'life'); push(p, 'swallowed', -0.12, 'life'); x.n = (x.n || 0) + 1; if (x.n === 1) say(w, p, THING[x.kind].first, null, 2);
      const l = mind(p).loss; if (l && w.day - l.day > 2 && BREAK[x.kind]) weep(w, p, `${BREAK[x.kind]}. ${P(w, l.who).name} used to do this with ${him(p)}. ${p.name} sat down on the floor and wept.`); } },
  { kind: 'hook', id: 'pastime-stops', phase: 'evening', each: (w, p) => { const x = mind(p).pastime; if (!x?.has || p.held) return; const low = p.s.grief * 0.9 + p.s.strain * 0.6 + p.s.shame * 0.5 + p.s.hunger * 0.4 - 0.35 * p.s.hope;
    if (x.on && low > 0.24) { x.on = false; x.since = w.day; push(p, 'hope', -0.1, ['grief', 'shame', 'hunger', 'strain'].sort((a, b) => p.s[b] - p.s[a])[0]); if (x.n) say(w, p, THING[x.kind].stop, null, 3); }
    else if (!x.on && low < 0.05 && w.day - x.since > 4) { x.on = true; push(p, 'hope', 0.15, 'life'); if (x.n) say(w, p, THING[x.kind].again, null, 3); } } },
  // The buyer is whoever has bread. What the buyer is like decides the rest.
  { kind: 'action', id: 'mind-pawn', cd: 5, can: (w, p) => { const x = mind(p).pastime; if (!x?.has || p.s.hunger < 0.22 || p.stash > 0.3) return null; const q = best(free(w).filter(q => q.household !== p.household && q.stash > 1.3 && q.t.age > 15 && (q.block === p.block || p.ties[q.id])), q => q.stash); return q && { x, q }; },
    terms: (w, p, { x }) => [[0.05], [0.9 * p.s.hunger, 'hunger'], [x.on ? -0.1 : 0.08], [-0.15 * p.s.hope]],
    do: (w, p, { x, q }, r, causes) => { const T = THING[x.kind], hard = q.t.greed > 0.5, n = hard ? 0.8 : 1.3; x.has = false; x.on = false; p.stash += n; q.stash -= n; const e = event(w, 'pawn', { actor: p.id, target: q.id, about: p.id, causes, label: `the sale of ${T.a}`, did: () => `sold ${T.a}` }); x.buyer = q.id; x.ev = e.id; x.day = w.day;
      push(p, 'hope', -0.2, e.id); push(p, 'strain', 0.1, e.id); if (hard) { warm(p, q, -0.3); if (mind(p).envied === undefined) { mind(p).envied = q.id; mind(p).envyKind = 'bread'; push(p, 'envy', 0.2, e.id); } }
      say(w, p, `Sold ${T.a} to ${q.name} for ${hard ? 'one loaf. They both knew what it was worth' : 'three loaves, which was all there was'}.`, e.id, 4); } },
  { kind: 'hook', id: 'brought-back', phase: 'evening', each: (w, p, r) => { const x = mind(p).pastime; if (x?.buyer === undefined || p.held || w.day - x.day < 5) return; const q = P(w, x.buyer); if (!here(q)) return; const T = THING[x.kind];
    if (eff(q, 'compassion') > 0.5 && q.s.hunger < 0.3 && r() < 0.25 && meet(w, 'home', [p, q])) { x.has = x.on = true; x.buyer = undefined; warm(p, q, 0.5); warm(q, p, 0.2); push(p, 'hope', 0.4, x.ev); push(p, 'envy', -0.8, x.ev); say(w, p, `${q.name} brought back ${T.a} and would not hear about the bread.`, x.ev, 4); say(w, q, `Went up to ${p.name}'s room with ${T.a} under ${his(q)} coat, and left it there.`, x.ev, 3); }
    else if (q.t.compassion < 0.4 && x.kind !== 'chives' && w.cold > 0.55 && r() < 0.15) { x.buyer = undefined; warm(p, q, -0.5); push(p, 'anger', 0.5, x.ev); push(p, 'swallowed', 0.3, x.ev); say(w, p, x.kind === 'birds' ? `Saw ${q.name} prising open a crate with the carving knife. The blade was broken.` : `Learned that ${q.name} had burned ${T.a} for heat.`, x.ev, 4); } } },
];
