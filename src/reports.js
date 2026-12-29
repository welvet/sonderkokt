// What the office is told in words: only what nobody could see, or what needs an order. The rest is shown (src/signs.js). Used by game.js.
// Two sources: w.office (somebody reports back by hand, at once) and public events, each in one plain sentence, which wait for the morning.
// A kind of event that is in neither list below is not told. Reports never name whoever did it, unless everybody saw.
import { boss } from './kernel/orders.js'; import { PLACES } from './map.js';
export const MOST = 3;
const list = a => a.length < 2 ? a[0] ?? '' : `${a.slice(0, -1).join(', ')} and ${a.at(-1)}`, uniq = a => [...new Set(a)], some = a => list(a.length > 3 ? [...a.slice(0, 3), `${a.length - 3} more`] : a);
const from = e => PLACES[e.place]?.kind === 'home' ? `block ${PLACES[e.place].block}` : (PLACES[e.place]?.name ?? 'the depot').replace(/^The /, '').toLowerCase().replace(/^(?!the )/, 'the ');

// In this order of importance. who: which person of the event it is about. quiet: how many days the same thing is not repeated, unless
// more than twice as many are in it. x.N: their names, x.are and x.were: the verb that goes with them, x.L: the events, x.first: the first.
const KINDS = {
  missing: { who: 'about', say: x => `${x.N} ${x.are} not at home.` }, transfer: { who: 'about', say: x => `${x.N} ${x.are} gone. Signed for.` }, stopped: { who: 'about', say: x => `${x.N} ${x.were} stopped at the grate.` },
  'infant-death': { sign: 'clinic', say: x => `${some(x.L.map(e => e.label.replace(/'s death$/, '')))}, born this month, ${x.are} dead.` },
  'long-strike': { say: () => 'People stay at home until the cells are opened.' }, fever: { sign: 'clinic', say: x => `There is fever in block ${list(uniq(x.L.map(e => e.block)).sort())}.` }, 'cell-fever': { sign: 'clinic', say: () => 'There is fever in the cells.' },
  requisition: { say: x => `The Capital took ${Math.round(x.first.sacks)} sacks from the depot.` }, 'labour-list': { say: () => 'The Capital wants people for the northern works.' }, quota: { say: () => 'The Capital raised the quota.' }, amnesty: { say: () => 'The Capital offered the prisoners an amnesty.' },
  'strange-order': { say: x => x.first.block ? `The Capital wants the beds in block ${x.first.block} moved from the north wall.` : 'The Capital asked for a glassblower.' },
  inspection: { say: () => 'An inspector from the Capital is here.' }, verdict: { say: () => 'The inspector has left. His report is in.' }, 'no-convoy': { sign: 'depot', say: () => 'The convoy did not come.' },
  sabotage: { say: () => 'Somebody wrecked the turbine.' }, receipt: { sign: 'depot', say: () => 'Two drums of fuel are missing.' }, stranger: { who: 'actor', say: x => `${x.N} brought a stranger to the police.` },
  theft: { quiet: 6, say: x => `${x.again ? 'Things keep disappearing' : 'Something is gone'} from ${some(uniq(x.L.map(from)))}.` },
  audit: { sign: 'depot', say: () => 'The depot was weighed. The books were wrong.' }, shortfall: { sign: 'depot', say: () => 'The depot holds less than the book says.' }, misreading: { sign: 'clinic', quiet: 8, say: () => 'The dispenser in the clinic counts wrong.' },
};
const kindOf = (e, p) => e.type === 'escape' ? (p?.gone ? 'missing' : 'stopped') : e.type === 'misreading' && e.dial !== 'dispenser' ? null : e.type;
// Somebody has already told the same by hand.
const SAID = { missing: /not at home|went through/, transfer: /had a coat|so they took/, stopped: /came at midnight/ };
// Several answers that say the same about different people become one.
function merge(T) {
  const out = []; for (const r of T) { const p = r.name, rest = p && r.text.startsWith(p + ' ') ? r.text.slice(p.length) : /^Found nothing at .*'s\.$/.test(r.text) ? 'N' : /^Nobody was there to question /.test(r.text) ? 'Q' : null, same = rest && !/^ (says|has) /.test(rest) && out.find(o => o.rest === rest);
    if (!same) { if (!out.some(o => o.text === r.text)) out.push({ ...r, rest, of: rest === 'N' ? [r.text.slice(17, -1)] : [p] }); continue; }
    same.people = uniq([...same.people, ...r.people]); same.of = uniq([...same.of, rest === 'N' ? r.text.slice(17, -1) : p]);
    same.text = rest === 'N' ? `Found nothing at ${some(same.of)}.` : rest === 'Q' ? `Nobody was there to question ${some(same.of)}.` : `${some(same.of)}${same.of.length > 1 ? rest.replace(/^ is /, ' are ').replace(/^ was /, ' were ') : rest}`; }
  return out;
}

export function makeReports(w) {
  const last = {}; let waiting = [];
  return function hear() {
    const now = { day: w.day, part: w.part }, P = id => Number.isInteger(id) ? w.people[id] : null, morning = w.part === 'morning';
    const told = (w.office ?? []).filter(r => !r.seen && r.text.length <= 100).map(r => ({ ...now, kind: 'answer', text: r.text, place: r.place, by: r.by, people: r.people ?? (r.person === null ? [] : [r.person]), name: P(r.person)?.name })); w.office = [];
    const by = {}; for (const e of w.ev.slice(w.partFrom)) { if (!e.pub) continue; const victim = P(e.target ?? e.about ?? e.actor), kind = kindOf(e, victim), K = KINDS[kind]; if (!K || victim?.kept) continue;
      const p = K.who ? P(e[K.who]) ?? victim : null; if ((K.who && !p) || told.some(r => SAID[kind]?.test(r.text) && r.text.includes(p.name))) continue; (by[kind] ??= []).push({ ...e, p }); }
    for (const kind in by) { const K = KINDS[kind], S = last[kind] ??= { day: -99, n: 0, held: [] }, L = [...S.held, ...by[kind]], open = waiting.find(r => r.kind === kind && !r.late); if (open) L.unshift(...open.L.filter(e => !L.includes(e)));
      const people = uniq(L.map(e => e.p).filter(Boolean)), n = K.who ? people.length : L.length, near = w.day - S.day; if (K.quiet && near < K.quiet && n <= 2 * S.n && !open) { S.held = L; continue; } S.held = [];
      const text = K.say({ L, n, first: L[0], N: some(people.map(p => p.name)), are: n > 1 ? 'are' : 'is', were: n > 1 ? 'were' : 'was', again: near < 8 }), e = L.at(-1), sign = boss(w, K.sign ?? 'police'); if (open) waiting.splice(waiting.indexOf(open), 1); else last[kind] = { day: w.day, n, held: [] };
      waiting.push({ ...now, kind, L, text, place: L.every(x => x.place === e.place) ? e.place ?? null : null, by: sign && !people.includes(sign) ? sign.id : null, people: people.map(p => p.id) }); }
    // Answers come at once, the rest in the morning, most important first. What finds no room comes in the next part.
    const order = Object.keys(KINDS), ready = [...waiting.filter(r => r.kind === 'answer'), ...merge(told), ...waiting.filter(r => r.kind !== 'answer' && (morning || r.late)).sort((a, b) => order.indexOf(a.kind) - order.indexOf(b.kind))], out = [];
    for (const r of ready) if (out.length < MOST && !out.some(o => o.text === r.text || (o.kind === r.kind && r.kind !== 'answer'))) out.push(r);
    waiting = [...ready.filter(r => !out.includes(r) && !out.some(o => o.text === r.text)).map(r => ({ ...r, late: true })), ...waiting.filter(r => !ready.includes(r))];
    return out.map(r => ({ day: r.day, part: r.part, kind: r.kind, text: r.text, place: r.place ?? null, person: r.people[0] ?? null, people: r.people, by: r.by ?? null }));
  };
}
