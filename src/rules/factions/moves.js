import { pow } from '../../kernel/exact.js';
import { FACTIONS, P, he, his, him, Cap, say, event, push, tie, clamp, call, fac, The, own, here, chief, ok, adult, warm, most, cool, need, quit, free, names } from './_lib.js';
import { move } from './_move.js';
import { attach, learn, loss, eff, phrase, causeIds, witnesses, fit } from '../../api.js';

const mv = (w, id, f, l, o) => event(w, 'fac-move', { move: id, faction: f, actor: l.id, pub: true, ...o });
const recent = (w, type, n, f = () => true) => w.ev.findLast(e => e.type === type && w.day - e.day <= n && f(e));
const hungry = w => free(w).filter(p => p.s.hunger > 0.33).sort((a, b) => b.s.hunger - a.s.hunger);
const slighted = (w, by, q) => { if (q.faction && q.faction !== by) { const G = fac(w, q.faction).grudge; G[by] = (G[by] || 0) + 1; } };
// People who understand a machine, rather than only its instruction card.
const knower = w => most(free(w).filter(p => p.post === 'power' && p.skill > 0.74), p => p.skill);

const PACTS = {
  'ledger+wards': 'the sick would be counted as working, and nobody would slow a shift on purpose', 'ledger+vigil': 'two of the Vigil would stand at the depot scales, and the count would be left alone',
  'door+ledger': 'the Door would be shown the true harvest once a week and print none of it', 'vigil+wards': 'no searches in homes with children, and no hiding anyone who had blood on his hands',
  'door+wards': 'the Wards would feed the families of people who had gone through the tunnel', 'door+vigil': 'the drain would go unwatched one night a week, and the plant would be left alone' };

export default [
  // --- The Ledger: a sealed place lives on what it can make. Without the quota there is no fuel.
  move({ id: 'ledger-drive', place: 'power', f: 'ledger', does: 'Run the plant and workshop by the printed schedule for four days. More goods and warmth now; the schedule is slightly wrong and gets worse.', cooldown: 7,
    can: w => w.day > 2 && (w.levyMiss > 0.05 || w.power < 0.8 || w.goods < 14),
    run: (w, F, ms, l, x, r) => { const err = w.facError = Math.min(0.6, 0.03 * pow(1.11, w.day)); // small, unnoticed, compounding
      const e = mv(w, 'drive', 'ledger', l, { label: 'the printed schedule', did: () => 'posted the printed schedule' }); for (const g of ['power', 'workshop']) attach(w, 'post:' + g, 'fac-schedule', { cause: e.id }); w.condition = clamp(w.condition - 0.25 * err);
      say(w, l, `Put the printed schedule up at the plant and had everyone work to it. When each shift did its own sums, ${he(l)} said, there had been nine answers and no heat.`, e.id, 3);
      const crew = free(w).filter(p => p.post === 'power'), k = knower(w);
      if (k && k !== l && err > 0.05) { push(k, 'strain', 0.15, e.id); const quiet = k.s.fear + 0.4 * k.t.conform - 0.5 * eff(k, 'bold') - 0.2 * eff(k, 'scruple') > 0.12 + r() * 0.2;
        if (quiet) { push(k, 'shame', 0.25, e.id); k.facSaw = e.id; say(w, k, `Saw that the printed schedule left bearing four dry for a day too long. Asked who else had noticed. Nobody had, and ${he(k)} let it go.`, e.id, 4); }
        else { push(k, 'file', 0.12, e.id); push(k, 'standing', 0.1, e.id); w.condition = clamp(w.condition + 0.2 * err); F.rift += 0.15; say(w, k, `Did the schedule over again in pencil, found it a day out at bearing four, and told ${l.name}. ${l.name} asked ${him(k)} who had checked the pencil.`, e.id, 4); } }
      const hurt = r() < err * 1.6 && most(crew.filter(p => p !== k), p => p.s.fatigue + 0.3 * r());
      if (hurt) { const a = event(w, 'accident', { target: hurt.id, about: hurt.id, pub: true, causes: [e.id], label: `${hurt.name}'s accident`, mine: 'the accident', fate: 'was hurt at work', did: () => 'followed the printed schedule' }); push(hurt, 'health', -0.35, a.id); push(hurt, 'strain', 0.2, a.id);
        say(w, hurt, `Did what the schedule said, at the hour it said, and ${hurt.once.facHurt ? 'was burned to the elbow this time' : 'lost two fingers'}. The report had a line for whose mistake it was. It was left empty.`, a.id, 5); hurt.once.facHurt = 1; loss(w, a, hurt, 0.4, { office: false }); push(l, 'shame', 0.3 * l.t.scruple, a.id);
        if (k?.facSaw === e.id) { push(k, 'shame', 0.45, a.id); say(w, k, `${hurt.name} was hurt at bearing four. ${k.name} had seen the error on the first day and told no one.`, a.id, 5); } } } }),

  move({ id: 'ledger-books', place: 'depot', f: 'ledger', does: 'Read the true harvest figures aloud and name whoever signed the false ones. Corrects the office’s books; ruins the signer.', cooldown: 9,
    can: w => recent(w, 'falsify', 7, e => { const b = P(w, e.actor); return !e.facRead && ok(b) && !b.held; }),
    run: (w, F, ms, l, src, r) => { const b = P(w, src.actor); src.facRead = 1;
      const m = ms.map(p => ({ p, t: p.ties[b.id] })).filter(o => o.p !== b && o.t?.warmth > 0.3).sort((a, b) => b.t.warmth - a.t.warmth)[0];
      if (m && m.t.warmth + 0.3 * eff(m.p, 'compassion') + 0.4 * m.p.s.torn > m.p.s.commitment + 0.35 + 0.2 * r()) { const e = event(w, 'fac-leak', { actor: m.p.id, target: b.id, about: b.id, faction: 'ledger', causes: [src.id], label: `the missing page`, did: n => `hidden what ${n} signed` }); F.rift += 0.3; push(m.p, 'torn', 0.3, e.id); cool(b, m.p.id, 0.2).owes++; for (const q of ms) if (q !== m.p && r() < 0.3) learn(w, q, { ev: e.id, actor: m.p.id });
        say(w, m.p, `Took a page out of the harvest book an hour before the Ledger was to read it aloud. ${Cap(call(w, m.p, b.id))}'s signature was on it.`, e.id, 5); say(w, b, `Waited for ${his(b)} name to be read out with the harvest. The page was missing. ${m.p.name} would not look at ${him(b)}.`, e.id, 4); return; }
      const mine = b.faction === 'ledger', e = mv(w, 'books', 'ledger', l, { target: b.id, about: b.id, causes: [src.id], label: `the reading of the harvest books`, did: n => `read out what ${n} had signed` });
      push(b, 'file', 0.35, e.id); push(b, 'shame', 0.35, e.id); push(b, 'standing', -0.3, e.id); w.bookFood = Math.min(w.bookFood, w.food + 10); if (b !== l) cool(b, l.id, -0.4); slighted(w, 'ledger', b); if (mine) F.rift += 0.3;
      if (b === l) { say(w, l, `Read the true harvest aloud at the depot door, and then read out who had signed the false one. It was ${his(l)} own name.`, e.id, 5); return; }
      say(w, l, `Read the true harvest aloud at the depot door, and the name of the one who had signed the false one. ${mine ? `${b.name} was of the Ledger too.` : `People cannot eat a number, ${he(l)} said.`}`, e.id, 4); say(w, b, `Heard ${his(b)} own name read out at the depot door, with the two figures, the one ${he(b)} had signed and the true one.`, e.id, 5);
      if (m) { push(m.p, 'torn', 0.35, e.id); cool(b, m.p.id, -0.2); say(w, m.p, `Still wore the Ledger's band while ${call(w, m.p, b.id)}'s name was read out. ${b.name} saw it.`, e.id, 4); } } }),

  // --- The Wards: nobody is written off. If one plate may be empty, any plate may.
  move({ id: 'wards-pot', place: 'kitchen', f: 'wards', does: 'Members empty their own shelves into a common pot for the hungriest households.', cooldown: 6,
    can: (w, F, ms) => hungry(w).some(p => p.faction !== 'wards') && ms.reduce((s, p) => s + p.stash, 0) > 0.9,
    run: (w, F, ms, l) => { const e = mv(w, 'pot', 'wards', l, { label: `the Wards' pot` }); let pot = 0; for (const p of ms) { pot += p.stash * 0.6; p.stash *= 0.4; } const z = hungry(w).filter(p => p.faction !== 'wards'), seen = new Set(), fed = z.filter(p => !seen.has(p.household) && seen.add(p.household)).slice(0, 3);
      for (const q of fed) { q.stash += pot / fed.length; push(q, 'hope', 0.25, e.id); push(q, 'grievance', -0.08, e.id); cool(q, l.id, 0.2); say(w, q, `Was given soup from the Wards' pot${q.faction ? `, though ${he(q)} was known to be of ${FACTIONS[q.faction]}` : ''}. Nobody wrote ${his(q)} name down.`, e.id, 2); }
      say(w, l, `Went from door to door with a pot for whatever people could spare, and fed ${names(fed.map(q => q.name))}.`, e.id, 2);
      for (const p of ms) { const n = need(w, p); if (n && n.q.s.hunger > 0.33) { push(p, 'torn', 0.22, e.id); push(n.q, 'anger', 0.15, e.id); cool(n.q, p.id, -0.12); say(w, p, `Gave to the Wards' pot. ${Cap(call(w, p, n.q.id))} ${n.what}.`, e.id, 3); } } } }),

  move({ id: 'wards-cupboards', f: 'wards', does: 'Announce among members that tomorrow a hoarder’s cupboard will be opened and shared out. Feeds a block by force.', cooldown: 7,
    can: (w, F) => hungry(w).length > 2 && most(free(w).filter(p => p.stash > 2 && p.t.age > 15 && p.faction !== 'wards' && p.faction !== F.pact?.with), p => p.stash),
    run: (w, F, ms, l, q) => { const e = event(w, 'fac-plan', { faction: 'wards', move: 'cupboards', actor: l.id, target: q.id, about: q.id, label: `the Wards' plan for ${q.name}'s cupboard` }); F.plan = { kind: 'cupboards', target: q.id, day: w.day, ev: e.id }; say(w, l, `Told the others that ${q.name}'s cupboard would be opened tomorrow, and that nobody was to enjoy it.`, e.id, 2); } }),

  move({ id: 'wards-demand', f: 'wards', does: 'Petition the office for equal rations with every member’s name on it. An answer calms them; silence hardens them.', cooldown: 8,
    can: (w, F, ms) => ms.length > 1 && (hungry(w).length > 4 || ms.reduce((s, p) => s + p.s.grievance, 0) / ms.length > 0.2),
    run: (w, F, ms, l) => { const e = event(w, 'petition', { actor: l.id, faction: 'wards', pub: true, causes: causeIds(l, 'grievance', 1), label: `the Wards' petition` }); (w.petitions ??= []).push(e.id); for (const p of ms) push(p, 'file', p === l ? 0.12 : 0.05, e.id);
      say(w, l, `Petitioned the office for the same plate for everyone, guards and foremen too. ${ms.length} names were on it, in a circle, so that no one's came first.`, e.id, 4); } }),

  // --- The Vigil: hungry people hurt each other, and somebody has to be awake.
  move({ id: 'vigil-patrol', f: 'vigil', does: 'Walk one block every night for five days after violence or theft there. The frightened sleep; those with something to hide do not.', cooldown: 6,
    can: w => recent(w, 'attack', 4) || recent(w, 'sabotage', 4) || recent(w, 'theft', 2, e => e.pub),
    run: (w, F, ms, l, s) => { const v = P(w, s.target ?? s.actor), e = mv(w, 'patrol', 'vigil', l, { causes: [s.id], block: v.block, label: `the Vigil's patrols` }); attach(w, 'block:' + v.block, 'fac-patrol', { cause: e.id }); say(w, l, `Began walking block ${v.block} from lamp-out until morning, after ${s.label}.`, e.id, 2);
      if (s.type === 'attack' && ok(v) && !v.held) { push(v, 'fear', -0.4, e.id); cool(v, l.id, 0.3); say(w, v, `${l.name} of the Vigil walked ${him(v)} to work and home again for five days, and asked nothing for it.`, e.id, 3); } } }),

  move({ id: 'vigil-search', f: 'vigil', does: 'Decide to search one home tomorrow, on suspicion. May find papers, stolen food, or an innocent person’s bed turned over.', cooldown: 5,
    can: (w, F, ms) => most(free(w).filter(p => adult(p) && w.day - (p.facSearched ?? -99) > 9 && p.faction !== 'vigil' && p.faction !== F.pact?.with && (p.s.file > 0.22 || p.facPapers !== undefined || ms.some(m => m.knows.some(k => k.actor === p.id && w.ev[k.ev].offence)))), p => p.s.file + 0.3 * p.s.repute + (p.facPapers !== undefined ? 0.15 : 0)),
    run: (w, F, ms, l, q) => { const e = event(w, 'fac-plan', { faction: 'vigil', move: 'search', actor: l.id, target: q.id, about: q.id, causes: causeIds(q, 'file', 1), label: `the Vigil's plan to search ${q.name}'s home` }); q.facSearched = w.day; F.plan = { kind: 'search', target: q.id, day: w.day, ev: e.id }; say(w, l, `Told the others that ${q.name}'s home would be searched tomorrow.`, e.id, 2); } }),

  move({ id: 'vigil-keep', f: 'vigil', does: 'Put someone who really understands the plant under guard, for safety. If that person is lost, nobody can start the pumps.', cooldown: 14, chance: 0.2,
    can: w => { const k = knower(w); return k && k.facKept === undefined && w.day > 4 ? k : null; },
    run: (w, F, ms, l, k) => { const e = mv(w, 'keep', 'vigil', l, { target: k.id, about: k.id, label: `the guard at ${k.name}'s door`, mine: 'the guard at the door' }); k.facKept = w.day; const only = k === l; push(k, 'strain', 0.2, e.id); push(k, 'standing', 0.15, e.id); push(k, 'file', -0.15, e.id); slighted(w, 'vigil', k);
      if (only) { say(w, k, `Was the best hand left at the pumps, knew it, and ordered a guard on ${his(k)} own door.`, e.id, 4); return; }
      say(w, k, `Was told that if anything happened to ${him(k)}, nobody could start the pumps without the card. From that night one of the Vigil slept across ${his(k)} door. It was not clear which way the guard was facing.`, e.id, 4); say(w, l, `Put a guard on ${k.name}'s door. If ${he(k)} fell on the ice, ${l.name} said, there would be a card on the wall and nobody who knew what it was for.`, e.id, 3);
      const n = warm(w, k, 0.4, q => q.household === k.household && adult(q))[0]; if (n) { push(n.q, 'strain', 0.15, e.id); push(n.q, 'anger', 0.2, e.id); say(w, n.q, `Had to give ${his(n.q)} name to a guard to get into ${his(n.q)} own kitchen.`, e.id, 3); } } }),

  // --- The Door: people decide badly on false figures, and a sealed room is not a plan.
  move({ id: 'door-leaflets', f: 'door', does: 'Print the harvest as counted by hand, against the official figure. The number is right; what people do with it is not in the Door’s control.', cooldown: 7,
    can: w => w.claimed - w.grown > 4 || recent(w, 'claim', 4) || w.facError > 0.12,
    run: (w, F, ms, l, x, r) => { const e = mv(w, 'leaflets', 'door', l, { offence: 0.5, causes: [recent(w, 'falsify', 9)?.id].filter(x => x !== undefined), label: `the Door's leaflet`, did: () => 'printed the leaflet' }); w.bookFood = Math.min(w.bookFood, w.food + 25);
      say(w, l, `Had the sacks counted by hand, twice, by people who could still add, and put the number under every door. The office had a larger one.`, e.id, 4); push(l, 'file', 0.12, e.id);
      for (const p of free(w)) if (adult(p) && p.faction !== 'door') { const near = Math.max(0, ...ms.map(m => p.ties[m.id]?.warmth || 0)), take = 0.3 * p.s.blame + 0.4 * p.s.hunger + 0.4 * near - 0.4 * p.s.belief; if (take > 0) { push(p, 'belief', -0.25 * take, e.id); push(p, 'blame', 0.15 * take, e.id); } push(p, 'fear', p.t.age > 0 && p.s.hope < 0.3 ? 0.08 : 0.02, e.id); }
      const s = recent(w, 'falsify', 9), b = s && P(w, s.actor); if (b && ok(b) && b.faction !== 'door') { push(b, 'fear', 0.25, e.id); push(b, 'file', 0.15, e.id); slighted(w, 'door', b); say(w, b, `Read the leaflet standing up. It gave the true harvest to the sack, and everybody knew who had signed for the other one.`.replace('Read', `${b.name} read`), e.id, 4); }
      const m = ms.find(p => p !== l && !p.once.facLeaf && warm(w, p, 0.4, q => q.faction !== 'door' && q.s.hope < 0.35).length); if (m) { const q = warm(w, m, 0.4, q => q.faction !== 'door' && q.s.hope < 0.35)[0].q; m.once.facLeaf = 1; push(m, 'torn', 0.25, e.id); push(q, 'fear', 0.2, e.id); say(w, m, `Asked ${call(w, m, q.id)} what ${he(q)} thought of the leaflet. ${q.name} had slept better before it came. ${m.name} had carried half of them.`, e.id, 4); } } }),

  move({ id: 'door-names', place: 'queue', f: 'door', does: 'Read the names of the recent dead and arrested aloud in the bread queue. Breaks the numbness; the reader is marked.', cooldown: 7,
    can: w => { const a = w.ev.filter(e => ['death', 'arrest'].includes(e.type) && w.day - e.day < 6 && !e.facRead); return a.length ? a : null; },
    run: (w, F, ms, l, a, r) => { a.forEach(e => e.facRead = 1); const vs = [...new Set(a.map(e => e.target))].map(i => P(w, i)).slice(-5), rd = most(ms, p => eff(p, 'bold') + p.s.commitment + 0.3 * r()), e = mv(w, 'names', 'door', rd, { offence: 0.3, causes: a.slice(-2).map(e => e.id), label: `the names read in the queue`, did: () => 'read the names' }); push(rd, 'file', 0.3, e.id); push(rd, 'efficacy', 0.1, e.id);
      for (const p of free(w)) { push(p, 'numb', -0.12, e.id); push(p, 'grief', 0.03, e.id); }
      say(w, rd, `Told the bread queue ${vs.length === 1 ? 'one name' : 'these names'}, loudly, and what had happened${vs.length === 1 ? '' : ' to each'}: ${names(vs.map(v => v.name))}. Nobody lost their place.`, e.id, 4);
      const k = most(free(w).filter(p => p !== rd && adult(p)).flatMap(p => vs.filter(v => p.ties[v.id]?.warmth > 0.45 && v !== p).map(v => ({ p, v }))), o => o.p.ties[o.v.id].warmth);
      if (k) { const glad = k.p.s.blame + k.p.s.anger - k.p.s.fear - 0.3 * k.p.t.conform > 0.3; cool(k.p, rd.id, glad ? 0.3 : -0.3); push(k.p, glad ? 'grievance' : 'anger', 0.2, e.id); push(k.p, 'grief', glad ? -0.2 : 0.15, e.id); say(w, k.p, glad ? `Heard ${rd.name} say ${call(w, k.p, k.v.id)}'s name in the bread queue. It was the first time anyone had said it aloud.` : `Heard ${rd.name} shout ${call(w, k.p, k.v.id)}'s name in the bread queue, between two others. ${Cap(he(k.p))} had not been asked.`, e.id, 4); } } }),

  move({ id: 'door-teach', place: 'power', f: 'door', does: 'Get someone who understands the plant to teach others at night. Spreads skill for good; also spreads the knowledge of how to stop it.', cooldown: 6, chance: 0.25,
    can: w => { const k = knower(w); return k && w.day > 3 && w.day - (k.facTaught ?? -99) > 9 && free(w).some(p => p.post === k.post && p.skill < 0.6) ? k : null; },
    run: (w, F, ms, l, k, r) => { k.facTaught = w.day; const pupils = free(w).filter(p => p !== k && p.post === k.post && p.skill < 0.65).slice(0, 4), e = event(w, 'fac-move', { move: 'teach', faction: 'door', actor: k.id, offence: k.facKept !== undefined ? 0.35 : 0.15, label: `${k.name}'s lessons`, did: () => 'taught the pumps to anyone who asked' }); const no = k.t.conform + k.s.fear + 0.4 * (k.t.ambition + k.t.greed) - 0.5 * eff(k, 'compassion') - 0.5 * eff(k, 'bold') > 0.62 + r() * 0.3;
      if (no) { k.facTaught = 99; say(w, k, `Was asked by the Door to teach the pumps to the others. Said ${he(k)} would think about it. As long as few others knew, nobody would let ${him(k)} go hungry.`, e.id, 4); push(k, 'shame', 0.15, e.id); return; }
      for (const p of pupils) { p.skill = clamp(p.skill + 0.15); push(p, 'efficacy', 0.12, e.id); cool(p, k.id, 0.15); } if (pupils.length > 1) w.condition = clamp(w.condition + 0.04); push(k, 'hope', 0.2, e.id); push(k, 'fear', 0.08, e.id);
      say(w, k, `Took the instruction card off the wall and made ${pupils.length === 1 ? pupils[0].name : names(pupils.map(p => p.name))} start the pump without it.${k.facKept !== undefined ? ` The Vigil's guard stood outside and pretended not to hear.` : ''}`, e.id, 4);
      const s = most(pupils, p => p.t.age + 20 * p.t.ambition); if (!s.once.facCard) say(w, s, `Had ${s.t.age > 27 ? 'started the pump by the card for years' : 'always started the pump by the card'}. Asked ${k.name}, very quietly, what the third line on it meant.`, e.id, 4); s.once.facCard = 1; push(s, 'shame', 0.1, e.id); } }),

  move({ id: 'door-tunnel', place: 'grate', f: 'door', does: 'Offer a hunted person a guide through the old drain. They may go, or stay for somebody.', cooldown: 8,
    can: (w, F, ms) => w.day > 5 && most(free(w).filter(q => adult(q) && !q.facOffered && q.s.file > 0.4 && (q.faction === 'door' || ms.some(m => (m.ties[q.id]?.warmth || 0) > 0.15))), q => q.s.file),
    run: (w, F, ms, l, q, r) => { const g = most(ms.filter(m => m !== q), m => m.ties[q.id]?.warmth || 0) || null, k = warm(w, q, 0.4)[0], stay = 0.7 * (k?.t.warmth || 0) + 0.3 * q.s.hope - 0.45 * eff(q, 'bold') - 0.45 * q.s.file - 0.2 * q.s.fear;
      if (!g) return; q.facOffered = w.day; if (stay < 0.02 + (r() - 0.5) * 0.2) { const e = event(w, 'escape', { actor: q.id, target: q.id, about: q.id, faction: 'door', guide: g.id, pub: true, causes: causeIds(q, 'file', 1), label: `${q.name}'s disappearance`, fate: 'was gone in the morning', did: () => 'gone' }), h = event(w, 'fac-move', { move: 'tunnel', faction: 'door', actor: g.id, target: q.id, offence: 0.7, causes: [e.id], label: `the guide in the drain`, did: n => `taken ${q.name} through the drain` });
        say(w, q, `${g.name} walked ahead with a covered lamp as far as the grating. ${q.name} went on alone.${k ? ` ${Cap(he(q))} had left a note for ${call(w, q, k.q.id)} and then gone back and taken it, in case it was found.` : ''}`, e.id, 5); q.gone = w.day; loss(w, e, q, 0.55); const t = g.ties[q.id]?.warmth || 0; if (t > 0.35) push(g, 'torn', 0.35, h.id);
        say(w, g, `Took ${call(w, g, q.id)} through the drain as far as the grating.${t > 0.35 ? ` ${Cap(he(g))} could have asked ${him(q)} to stay, and did not.` : ''}`, h.id, 4); if (k && k.q !== g) (k.q.facGuide = { ev: h.id, g: g.id }); witnesses(w, g, h, r, 0.06); }
      else { const e = event(w, 'fac-move', { move: 'tunnel', faction: 'door', actor: g.id, target: q.id, offence: 0.4, label: `the offer of the tunnel`, did: n => `offered ${n} the tunnel` }); push(q, 'hope', 0.1, e.id); say(w, q, `${g.name} offered to take ${him(q)} out through the drain that night. ${Cap(he(q))} thanked ${him(g)} and went home${k ? ` to ${call(w, q, k.q.id)}` : ''}.`, e.id, 4); } } }),

  // --- Any faction.
  { kind: 'event', id: 'pact', scope: 'pair', weight: 5, once: true, move: { faction: '*', does: 'Two people who like each other, one from each side, arrange a trade between their factions. Some members cannot stomach it.' },
    chance: (w, p, q) => { if (!p.faction || !q.faction || p.id > q.id || p.faction === q.faction || p.held || q.held || w.day < 6) return 0; const F = fac(w, p.faction), G = fac(w, q.faction); return !F.pact && !G.pact && !F.plan && !G.plan && p.ties[q.id].warmth > 0.25 && here(w, p.faction).length > 1 && here(w, q.faction).length > 1 && (F.grudge[q.faction] || 0) + (G.grudge[p.faction] || 0) < 3 ? 0.12 : 0; },
    run: (w, p, q, r) => { const f = p.faction, g = q.faction; if (!f || !g || f === g || fac(w, f).pact || fac(w, g).pact) return; const e = event(w, 'fac-pact', { actor: p.id, target: q.id, factions: [f, g], label: `the agreement between ${FACTIONS[f]} and ${FACTIONS[g]}`, did: n => `made terms with ${n}` }); fac(w, f).pact = { with: g, until: w.day + 9, ev: e.id }; fac(w, g).pact = { with: f, until: w.day + 9, ev: e.id }; const text = PACTS[[f, g].sort().join('+')];
      for (const [a, b] of [[p, q], [q, p]]) { push(a, 'standing', 0.12, e.id); push(a, 'hope', 0.15, e.id); push(a, 'torn', -0.15, e.id); say(w, a, `Sat with ${call(w, a, b.id)} for two hours and came away with terms between ${FACTIONS[a.faction]} and ${FACTIONS[b.faction]}: ${text}.`, e.id, 4); }
      for (const [x, y] of [[f, g], [g, f]]) for (const m of here(w, x)) { if (m === p || m === q) continue; const hurt = m.mem.find(k => typeof k.blamed === 'number' && (P(w, k.blamed).faction === y || P(w, k.blamed).facWas === y) && k.strength > 0.1), foe = here(w, y).find(z => (m.ties[z.id]?.warmth || 0) < -0.25); if (!hurt && !foe) continue; const z = hurt ? P(w, hurt.blamed) : foe;
        push(m, 'torn', 0.35, e.id); push(m, 'commitment', -0.15, e.id); fac(w, x).rift += 0.3; if (m.once.facPact) continue; m.once.facPact = 1; say(w, m, `Was told that ${z.name} was a friend of ${own(x)} now. ${hurt ? `${Cap(he(m))} had not forgotten ${w.ev[hurt.ev].label}.` : `${Cap(he(m))} asked who had voted.`}`, e.id, 4); } } },

  move({ id: 'split', f: '*', does: 'The faction breaks in two: a challenger walks out with whoever trusts them more than the leader.', cooldown: 12, chance: 0.4,
    can: (w, F, ms, l) => ms.length > 3 && F.rift > 0.55 && most(ms.filter(p => p !== l && !p.facWas && (p.ties[l.id]?.warmth ?? 0) < 0.5), p => p.t.ambition + p.s.standing + eff(p, 'bold') + 0.5 * p.s.torn - (p.ties[l.id]?.warmth ?? 0)),
    run: (w, F, ms, l, c, r, f) => { F.rift = 0; const go = ms.filter(p => p !== l && p !== c && (p.ties[c.id]?.warmth ?? 0) + 0.3 * p.s.torn > (p.ties[l.id]?.warmth ?? 0) + 0.1), softer = c.t.compassion > l.t.compassion, to = ['ledger', 'wards', 'vigil', 'door'].filter(g => g !== f).sort((a, b) => fit(c, b) - fit(c, a))[0];
      const e = event(w, 'fac-split', { faction: f, actor: c.id, target: l.id, to, pub: true, label: `the split in ${FACTIONS[f]}`, did: n => `broken with ${n}` });
      for (const p of [c, ...go]) { p.faction = to; p.facWas = f; push(p, 'commitment', p === c ? 0.2 : -0.15, e.id); push(p, 'torn', p === c ? -0.3 : 0.15, e.id); cool(l, p.id, -0.3); } F.hard = clamp(F.hard + (softer ? 0.15 : -0.15));
      say(w, c, `Told ${l.name} in front of everyone that ${FACTIONS[f]} ${softer ? 'had stopped caring whom it stepped on' : 'had grown too soft to be any use'}, and walked out to ${FACTIONS[to]}${go.length ? ` with ${names(go.map(p => p.name))}` : ', alone'}.`, e.id, 5); say(w, l, `Lost ${names([c, ...go].map(p => p.name))}, who went over to ${FACTIONS[to]}.`, e.id, 4);
      for (const p of go) say(w, p, `Followed ${c.name} out of ${FACTIONS[f]}.`, e.id, 3);
      for (const p of ms) if (p !== c && !go.includes(p)) { const q = [c, ...go].find(q => (p.ties[q.id]?.warmth || 0) > 0.35); if (q) { push(p, 'torn', 0.3, e.id); if (p !== l) say(w, p, `Still sat where ${he(p)} had always sat. ${Cap(call(w, p, q.id))}'s chair was empty.`, e.id, 4); } } } }),
];
