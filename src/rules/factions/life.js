import { FACTIONS, P, he, his, him, Cap, say, event, push, tie, kin, clamp, call, fac, The, own, here, chief, ok, adult, warm, most, cool, mates, need, quit, deedFor } from './_lib.js';
import { attach, learn, deed, phrase, eff, witnesses, causeIds } from '../../api.js';

const WHERE = { ledger: 'behind the depot office', wards: 'in the wash-house', vigil: 'in the old gatehouse', door: 'in the boiler cellar' };
// How a member answers when the cause asks for something that touches a person they love.
const obeys = (p, F, warmth, r) => p.s.commitment + 0.25 * p.s.fear + 0.25 * p.t.conform + 0.2 * F.hard - 0.65 * warmth - 0.3 * eff(p, 'compassion') - 0.35 * p.s.torn + (r() - 0.5) * 0.3 > 0.02;
const refused = (w, p, q, f, e) => { const F = fac(w, f), l = chief(w, f); push(p, 'commitment', -0.25, e.id); push(p, 'torn', 0.12, e.id); F.rift += 0.3; if (l && l !== p) { cool(l, p.id, -0.15).trust *= 0.6; } };
const by = (w, p, f) => { const l = chief(w, f); return l && l !== p ? Cap(call(w, p, l.id)) : The(f); };
// An order: find() picks what is asked of whom, yes()/no() are the two lives that follow.
const order = ({ id, f, find, yes, no, chance = 0.4 }) => ({ kind: 'event', id, scope: 'group', group: 'faction', cooldown: 4,
  chance: (w, g, ms) => g === 'faction:' + f && ms.some(p => ready(w, p) && find(w, p)) ? chance : 0,
  run: (w, g, ms, r) => { const F = fac(w, f), c = most(ms.filter(p => ready(w, p)).map(p => ({ p, x: find(w, p) })).filter(o => o.x), o => o.x.t.warmth + 0.4 * r()); if (!c) return;
    const { p, x } = c; p.facAsked = w.day; const will = obeys(p, F, x.t.warmth, r);
    const e = event(w, 'fac-order', { actor: p.id, target: x.q.id, faction: f, order: id, obeyed: will, causes: x.ev !== undefined ? [x.ev] : [], label: `what ${FACTIONS[f]} asked of ${p.name}`, mine: `what ${FACTIONS[f]} asked`, did: n => x.did(n) });
    (will ? yes : no)(w, p, x, e, r, by(w, p, f)); if (!will) refused(w, p, x.q, f, e); } });
const ready = (w, p) => adult(p) && !p.held && w.day - (p.facAsked ?? -99) > 7;

export default [
  // The weekly meeting costs an evening that somebody at home may have needed.
  { kind: 'event', id: 'meeting', scope: 'group', group: 'faction', cooldown: 4, chance: (w, g, ms) => ms.filter(p => !p.held).length > 1 ? 0.5 : 0,
    run: (w, g, ms, r) => { const f = g.slice(8), F = fac(w, f), at = ms.filter(p => !p.held && adult(p)), e = event(w, 'fac-meeting', { faction: f, label: `the evenings given to ${FACTIONS[f]}` });
      for (const p of at) { const n = need(w, p); push(p, 'commitment', 0.08, e.id);
        if (!n) { push(p, 'hope', 0.08, e.id); if (!p.once.facMeet) { p.once.facMeet = 1; say(w, p, `Sat with ${at.length - 1 === 1 ? 'one other' : at.length - 1 + ' others'} ${WHERE[f]} until the lamps went out. It was ${own(f)} night.`, e.id, 1.5); } continue; }
        const home = 0.6 * p.ties[n.q.id].warmth + 0.8 * n.x + 0.3 * eff(p, 'compassion') + 0.4 * p.s.torn, cause = 0.75 * p.s.commitment + 0.3 * F.hard + (F.leader === p.id ? 0.3 : 0) + 0.25;
        if (home > cause + (r() - 0.5) * 0.25) { push(p, 'commitment', -0.1, 'torn'); push(p, 'torn', -0.12, e.id); push(n.q, 'hope', 0.12, 'life'); if (!p.once.facHome) { p.once.facHome = 1; say(w, p, `Did not go to ${own(f)} meeting, because ${call(w, p, n.q.id)} ${n.what}.`, e.id, 2); } }
        else { const m = (p.facMissed ??= {}); m[n.q.id] = (m[n.q.id] || 0) + 1; push(p, 'torn', 0.12 + 0.25 * n.x, e.id); push(n.q, 'strain', 0.06, e.id); cool(n.q, p.id, -0.08);
          say(w, p, m[n.q.id] === 1 ? `Went to ${own(f)} meeting. At home ${call(w, p, n.q.id)} ${n.what}.` : `Was out with ${FACTIONS[f]} again while ${call(w, p, n.q.id)} ${n.what}.`, e.id, m[n.q.id] === 1 ? 2 : 3); } } } },

  // The one who waited has had enough.
  { kind: 'event', id: 'ultimatum', scope: 'pair', weight: 4, once: true, chance: (w, p, q) => p.faction && !p.held && !q.held && (p.facMissed?.[q.id] || 0) > 1 && q.household === p.household && q.t.age > 6 ? 0.45 : 0,
    run: (w, p, q, r) => { const f = p.faction, t = p.ties[q.id]; if (!f) return; const young = q.t.age < 14, e = event(w, 'fac-ultimatum', { actor: q.id, target: p.id, about: p.id, faction: f, label: `what ${q.name} said about the meetings`, did: () => 'asked for a choice' });
      if (t.warmth * 0.75 + p.s.torn * 0.6 + 0.2 * eff(p, 'compassion') > p.s.commitment + 0.2 * p.t.ambition + 0.15 + (r() - 0.5) * 0.2) {
        quit(w, p, e.id, young ? `${p.name} found ${call(w, p, q.id)} asleep on the stairs in ${his(q)} coat, waiting. Did not go to ${FACTIONS[f]} again.` : `${q.name} asked ${him(p)} to choose. ${Cap(he(p))} gave up ${own(f)} meetings that night.`); cool(q, p.id, 0.2); push(q, 'hope', 0.25, e.id); if (!young) say(w, q, `Told ${call(w, q, p.id)} that it was ${FACTIONS[f]} or this table. ${Cap(he(p))} stayed.`, e.id, 4); }
      else { cool(q, p.id, -0.3); push(p, 'torn', 0.3, e.id); push(q, 'grief', 0.2, e.id); p.facMissed[q.id] = 0;
        say(w, p, young ? `${Cap(call(w, p, q.id))} no longer asked where ${he(p)} went in the evenings.` : `${Cap(call(w, p, q.id))} asked ${him(p)} to choose between ${FACTIONS[f]} and home. ${Cap(he(p))} went to the meeting. When ${he(p)} came back ${his(p)} blanket was on the kitchen floor.`, e.id, 5); if (!young) say(w, q, `Told ${call(w, q, p.id)} to choose, and heard the door close. Put ${his(p)} blanket in the kitchen.`, e.id, 4); } } },

  // Two people who love each other on different sides.
  { kind: 'event', id: 'other-side', scope: 'pair', weight: 3, once: true, chance: (w, p, q) => p.id < q.id && !p.once.facSides && !q.once.facSides && p.faction && q.faction && p.faction !== q.faction && !p.held && !q.held && p.ties[q.id].warmth > 0.35 && (q.ties[p.id]?.warmth ?? 0) > 0.3 && p.s.commitment + q.s.commitment > 0.5 ? 0.03 + 0.15 * ((fac(w, p.faction).grudge[q.faction] || 0) + (fac(w, q.faction).grudge[p.faction] || 0) > 0) : 0,
    run: (w, p, q, r) => { if (!p.faction || !q.faction || p.faction === q.faction) return; const e = event(w, 'fac-sides', { actor: p.id, target: q.id, label: `belonging to different sides`, did: n => `argued with ${n}` }), heat = 0.5 * (p.t.volatile + q.t.volatile) + 0.4 * (p.s.anger + q.s.anger) + 0.3 * (p.s.commitment + q.s.commitment) - 0.7 * p.ties[q.id].warmth;
      const split = heat > 0.55 + r() * 0.2; for (const [a, b] of [[p, q], [q, p]]) { a.once.facSides = 1; push(a, 'torn', split ? 0.2 : 0.3, e.id); cool(a, b.id, split ? -0.5 : 0.05);
        say(w, a, split ? `Said to ${call(w, a, b.id)} what people in ${FACTIONS[a.faction]} say about ${FACTIONS[b.faction]}, and could not take it back.` : `${a.name} agreed with ${call(w, a, b.id)} never to talk about ${FACTIONS[a.faction]} or ${FACTIONS[b.faction]}. ${a.household === b.household ? 'At supper they talked about the stove.' : 'They still met, and talked about the weather, which was the same every day.'}`, e.id, 4); } } },

  order({ id: 'order-name', f: 'vigil',
    find: (w, p) => most(p.knows.map(k => ({ k, e: w.ev[k.ev], q: P(w, k.actor), t: p.ties[k.actor], ev: k.ev, did: n => `given the Vigil a name` })).filter(o => o.e.offence && o.t?.warmth > 0.3 && ok(o.q) && !o.q.held && !p.told?.[o.k.ev]), o => o.t.warmth),
    yes: (w, p, { q, k, e: src }, e, r, who) => { (p.told ??= {})[k.ev] = 1; const i = event(w, 'inform', { actor: p.id, target: q.id, about: q.id, source: src.id, causes: [e.id], wrong: src.actor !== q.id, faction: 'vigil', label: `the report against ${q.name}`, did: n => `given ${n === undefined ? 'a name' : n} up to the Vigil` });
      push(q, 'file', 0.35 + 0.4 * src.offence, i.id); push(p, 'torn', 0.4, i.id); push(p, 'shame', 0.4 * p.t.compassion + 0.1, i.id); cool(p, q.id, -0.05); deedFor(p, q, i.id, 'given the name');
      say(w, p, `${who} went round the table asking each of them for one name. ${Cap(he(p))} gave ${call(w, p, q.id)}, who had ${deed(w, p, src)}. ${p.s.fear > 0.35 ? `They would have asked for ${his(p)} own next.` : p.t.conform > 0.55 ? 'Everyone before had given one.' : p.t.ambition > 0.6 ? `${Cap(he(p))} was the first to answer, and that was noticed.` : `It was out before ${he(p)} had decided anything.`}`, i.id, 5); (i.claims ??= []).push({ by: p.id, to: null, act: 'name', about: q.id, what: src.type, ev: src.id, believes: true, why: p.s.fear > 0.35 ? 'fear' : 'duty', mood: 'flat' }); witnesses(w, p, i, r, 0.04); },
    no: (w, p, { q, e: src }, e, r, who) => { push(p, 'fear', 0.15, e.id); say(w, p, `${who} went round the table asking each of them for one name. ${Cap(he(p))} said ${he(p)} knew of nobody. ${Cap(call(w, p, q.id))} had ${deed(w, p, src)}.`, e.id, 4); } }),

  order({ id: 'order-fit', f: 'ledger',
    find: (w, p) => warm(w, p, 0.3, q => q.post && (q.s.illness > 0.35 || q.s.fatigue > 0.5 || q.s.health < 0.45)).map(o => ({ ...o, did: n => `signed ${n} fit for work` }))[0],
    yes: (w, p, { q }, e) => { push(q, 'fatigue', 0.3, e.id); push(q, 'illness', q.s.illness > 0.2 ? 0.2 : 0, e.id); push(q, 'health', -0.1, e.id); push(p, 'torn', 0.3, e.id); push(p, 'standing', 0.08, e.id); cool(q, p.id, -0.25); deedFor(p, q, e.id, 'signed the form');
      say(w, p, `Signed the form that said ${call(w, p, q.id)} was fit for work. The plant was two hands short, and without it the whole block would freeze.`, e.id, 4); say(w, q, `Was sent back to work ${q.s.illness > 0.35 ? 'with a fever' : 'half asleep'}. The form had ${call(w, q, p.id)}'s signature on it.`, e.id, 4); },
    no: (w, p, { q }, e, r, who) => { push(q, 'fatigue', -0.25, e.id); cool(q, p.id, 0.1); push(p, 'standing', -0.1, e.id); say(w, p, `Was handed a form that said ${call(w, p, q.id)} was fit for work. Wrote "not fit" across it and gave it back${who === The('ledger') ? '' : ` to ${chief(w, 'ledger').name}`}.`, e.id, 4); } }),

  order({ id: 'order-share', f: 'wards', chance: 0.35,
    find: (w, p) => p.stash > 0.35 ? warm(w, p, 0.3, q => q.household === p.household && q.s.hunger > 0.08).map(o => ({ ...o, did: () => 'given the household food away' })).filter(() => w.people.some(x => ok(x) && x.household !== p.household && x.s.hunger > 0.25))[0] : null,
    yes: (w, p, { q }, e) => { const z = most(w.people.filter(x => ok(x) && !x.held && x.household !== p.household), x => x.s.hunger), n = p.stash * 0.8; p.stash -= n; z.stash += n; tie(z, p.id).owes++; cool(z, p.id, 0.35); push(z, 'hope', 0.25, e.id); push(p, 'torn', 0.25, e.id); push(p, 'standing', 0.08, e.id); push(q, 'anger', 0.25, e.id); cool(q, p.id, -0.25); deedFor(p, q, e.id, 'emptied the shelf');
      say(w, p, `Took what was on the shelf at home to ${z.name}, who had less. ${Cap(call(w, p, q.id))} watched ${him(p)} wrap it.`, e.id, 4); say(w, z, `${p.name} of the Wards came with food and would not sit down.`, e.id, 3); },
    no: (w, p, { q }, e) => { push(p, 'shame', 0.2 * p.t.compassion, e.id); say(w, p, `Told the Wards there was nothing on the shelf at home. There was enough for ${call(w, p, q.id)} for two days.`, e.id, 4); } }),

  order({ id: 'order-papers', f: 'door', chance: 0.3,
    find: (w, p) => p.facPapers === undefined && !p.once.facNoPapers ? warm(w, p, 0.35, q => q.household === p.household).map(o => ({ ...o, did: () => "kept the Door's papers at home" }))[0] : null,
    yes: (w, p, { q }, e) => { e.offence = 0.5; p.facPapers = e.id; p.once.facNoPapers = 1; push(p, 'torn', 0.2, e.id); push(p, 'fear', 0.12, e.id); deedFor(p, q, e.id, 'brought the papers home'); if (adult(q)) learn(w, q, { ev: e.id, actor: p.id });
      say(w, p, `Took ${own('door')} papers home and put them under ${call(w, p, q.id)}'s mattress. Did not say so.`, e.id, 4); if (adult(q)) say(w, q, `${q.name} turned the mattress and found papers that could put them both in the cells. Put them back exactly as they were.`, e.id, 4); },
    no: (w, p, { q }, e, r, who) => (p.once.facNoPapers = 1) && say(w, p, `Was asked to keep ${own('door')} papers for a week. Said no, because ${call(w, p, q.id)} slept in the same room.`, e.id, 3) }),

  // Between the plan and the knock there is one night.
  { kind: 'action', id: 'fac-warn', cd: 2, can: (w, p) => { const pl = p.faction && fac(w, p.faction).plan; if (!pl || pl.warned !== undefined || pl.day >= w.day + 1) return null; const q = P(w, pl.target), t = p.ties[q.id]; return q !== p && ok(q) && !q.held && t?.warmth > 0.2 ? { q, t, pl } : null; },
    terms: (w, p, { t, pl }) => [[0.15], [0.7 * t.warmth], [0.3 * eff(p, 'compassion')], [0.4 * p.s.torn, 'torn'], [-0.4 * p.s.commitment], [-0.25 * p.s.fear], [0, pl.ev]],
    do: (w, p, { q, pl }, r) => { pl.warned = p.id; const f = p.faction, e = event(w, 'fac-leak', { actor: p.id, target: q.id, about: q.id, faction: f, causes: [pl.ev], label: `the warning ${p.name} gave`, did: n => `warned ${n}` }); cool(q, p.id, 0.25).owes++; push(p, 'torn', 0.15, e.id); push(p, 'fear', 0.12, e.id);
      say(w, p, `Went to ${call(w, p, q.id)}'s door after dark and said that ${FACTIONS[f]} would come tomorrow.`, e.id, 5); say(w, q, `${p.name} came after dark and said that ${FACTIONS[f]} would come tomorrow. ${Cap(he(p))} was one of them.`, e.id, 4); for (const m of mates(w, p)) if (r() < 0.12) learn(w, m, { ev: e.id, actor: p.id }); } },

  { kind: 'action', id: 'fac-quit', cd: 5, can: (w, p) => p.faction && (p.s.torn > 0.3 || p.s.commitment < 0.1) ? {} : null,
    terms: (w, p) => [[-0.02], [0.8 * p.s.torn, 'torn'], [-0.5 * p.s.commitment], [0.25 * fac(w, p.faction).hard * eff(p, 'compassion')], [p.faction === 'vigil' ? -0.2 * p.s.fear : 0]],
    do: (w, p, _, r, causes) => { const f = p.faction, y = phrase(w, p, 'torn'); quit(w, p, causes[0], `Told ${own(f)} people not to keep a place for ${him(p)}${y ? `. ${Cap(he(p))} did not mention ${y}` : ''}.`); } },
];
