import { FACTIONS, P, he, his, him, Cap, say, event, push, tie, kin, clamp, call, fac, here, ok, adult, warm, most, cool, free } from './_lib.js';
import { move } from './_move.js';
import { learn, eff, witnesses } from '../../api.js';
// Is anyone up there? Nobody here knows, and no line in this file may settle it.
// Goods go up the line, fuel comes back. When less goes up, less comes back. Everyone sees that; nobody agrees what it means.
const sure = p => p.s.doubt < 0.36, unsure = p => p.s.doubt > 0.5;
const end = (w, why) => { const H = w.facHold; w.facHold = null; w.facHeld = w.day; if (H.days < 2) return;
  const l = P(w, H.by), e = event(w, 'fac-levy', { faction: H.f, actor: H.by, pub: true, causes: [H.ev], days: H.days, label: 'the days the crates stayed here' });
  // Somebody paid for it, and somebody was helped by it.
  const sick = most(free(w).filter(p => p.id !== H.by), p => p.s.illness + p.s.chill + 0.4 * (1 - p.s.health));
  push(sick, 'illness', 0.2, e.id); push(sick, 'chill', 0.2, e.id); push(sick, 'health', -0.08, e.id); say(w, sick, `The heating pipe in ${his(sick)} room was cold for ${H.days} nights. Less had gone up to the Capital, and less fuel had come back.`, e.id, 3);
  if (ok(l) && (l.ties[sick.id]?.warmth ?? 0) > 0.3) { push(l, 'shame', 0.3, e.id); push(l, 'torn', 0.25, e.id); say(w, l, `Sat by ${call(w, l, sick.id)}'s bed with a coat on. The crates ${he(l)} had kept back were stacked under the window.`, e.id, 5); }
  // One fact, two readings, preferably in one kitchen.
  const A = free(w).filter(adult), pr = A.filter(sure).flatMap(a => A.filter(b => unsure(b) && a.ties[b.id] && a.ties[b.id].warmth > 0.2).map(b => ({ a, b }))), x = most(pr, o => (o.a.household === o.b.household ? 1 : 0) + o.a.ties[o.b.id].warmth);
  for (const p of A) push(p, 'doubt', sure(p) ? -0.12 : unsure(p) ? 0.06 : (p.t.conform - 0.5) * -0.15, e.id);
  if (x) { say(w, x.a, `The fuel came two drums short. That was somebody noticing, ${he(x.a)} told ${call(w, x.a, x.b.id)}.`, e.id, 4); say(w, x.b, `The fuel came two drums short. ${Cap(call(w, x.b, x.a.id))} said that was somebody noticing. ${x.b.name} said a pair of scales could do that.`, e.id, 4); } };

export default [
  { kind: 'param', id: 'doubt', base: p => p.s0.doubt ?? 0.3, tau: 60, seen: 'never', // 0 sure that people are up there, 1 sure that no one is
    init: (p, r) => p.s0.doubt = clamp(0.1 + 0.3 * (1 - p.t.conform) + 0.25 * (1 - p.s0.belief) + 0.15 * p.s0.blame + (p.t.age > 55 ? -0.1 : p.t.age < 25 ? 0.08 : 0) + (r() - 0.5) * 0.45) },
  { kind: 'link', id: 'hunger->doubt', from: 'hunger', to: 'doubt', weight: 0.03, over: 0.4, gain: p => 0.4 + p.s.blame },
  { kind: 'link', id: 'belief->doubt', from: 'belief', to: 'doubt', weight: -0.03, over: 0.65 },
  // The bereaved need it to have been for something, or cannot bear that it might have been for nothing.
  { kind: 'link', id: 'grief->doubt', from: 'grief', to: 'doubt', weight: 0.05, over: 0.3, gain: p => p.t.conform > 0.5 ? -1 : 0.8 },
  { kind: 'line', id: 'doubt-high', param: 'doubt', above: 0.6, ok: p => adult(p) && p.s0.doubt < 0.52, text: (p, y) => `Did the sum on the back of a ration card: what had gone up to the Capital since autumn, and what had come back. Kept the card${y ? `. It was after ${y}` : ''}.`, weight: 4 },
  { kind: 'line', id: 'doubt-low', param: 'doubt', below: 0.24, ok: p => adult(p) && p.s0.doubt > 0.32, text: (p, y) => `Picked the best of the week's work for the Capital's crate and wrote ${his(p)} name inside the lid, small${y ? `. It was after ${y}` : ''}.`, weight: 4 },

  move({ id: 'levy-hold', place: 'depot', f: '*', does: 'Keep back a third of what is owed to the Capital for up to five days and share it out here. People eat better at once; less fuel comes back, so the plant, the beds and the sick go colder.', cooldown: 10, chance: 0.2,
    can: (w, F, ms, l) => w.day > 3 && !w.facHold && w.day - (w.facHeld ?? -9) > 5 && ms.length > 1 && l.s.doubt + 0.15 * l.s.grievance + 0.15 * eff(l, 'compassion') > 0.66 && free(w).some(p => p.s.hunger > 0.2 || p.s.illness > 0.4),
    run: (w, F, ms, l, x, r, f) => { const e = event(w, 'fac-move', { move: 'levy-hold', faction: f, actor: l.id, offence: 0.6, label: 'the crates that were kept back', did: () => 'kept back part of the levy' }), H = w.facHold = { f, by: l.id, ev: e.id, days: 0, share: 0.35 };
      say(w, l, l.once.facHold ? `Had the crates taken off the cart a second time. Fewer people offered to carry them.` : `Had every third crate for the Capital taken off the cart and put behind a wall. ${Cap(he(l))} would send it, ${he(l)} said, when somebody came down and asked for it by name.`, e.id, 5); l.once.facHold = 1;
      const h = free(w).filter(p => p.s.hunger > 0.1 || p.t.age < 12).sort((a, b) => b.s.hunger - a.s.hunger)[0]; if (h) { h.stash += 1.5; push(h, 'hope', 0.2, e.id); say(w, h, `Was handed a tin and a blanket out of a crate addressed to the Capital. The blanket was new.`, e.id, 3); }
      const b = most(ms.filter(p => p !== l && sure(p)), p => p.s.commitment + p.t.scruple); if (b) { push(b, 'torn', 0.35, e.id); F.rift += 0.25; if (b.t.scruple + 0.4 * eff(b, 'bold') - 0.6 * b.s.commitment > 0.35 + 0.2 * r()) { H.share = 0.2; const k = event(w, 'fac-leak', { actor: b.id, target: l.id, faction: f, causes: [e.id], label: `the crates ${b.name} put back`, did: () => 'put the crates back on the cart' }); say(w, b, `Was told to help hide the crates. Carried the first one behind the wall, and put the next four back on the cart.`, k.id, 5); for (const q of ms) if (q !== b && r() < 0.25) learn(w, q, { ev: k.id, actor: b.id }); }
        else say(w, b, `Carried the Capital's crates behind the wall with the others. One had a label in ${his(b)} own handwriting.`, e.id, 4); }
      witnesses(w, l, e, r, 0.08); } }),

  move({ id: 'levy-send', place: 'gate', f: '*', does: 'See to it that the Capital gets everything it is owed. Finds and returns held-back crates, or makes up the shortfall from members’ homes and spare parts. Keeps the fuel coming; leaves people and machines with less.', cooldown: 8, chance: 0.3,
    can: (w, F, ms, l, f) => w.day > 3 && l.s.doubt < 0.42 && (w.facHold ? w.facHold.f !== f && w.facHold.days > 1 : w.levyMiss > 0.08),
    run: (w, F, ms, l, x, r, f) => { const H = w.facHold, e = event(w, 'fac-move', { move: 'levy-send', faction: f, actor: l.id, target: H?.by, pub: true, causes: H ? [H.ev] : [], label: 'the crates that were sent', did: () => 'sent the crates' });
      w.levyMiss *= 0.5; if (H) { const o = P(w, H.by), G = fac(w, H.f); G.grudge[f] = (G.grudge[f] || 0) + 1; end(w); say(w, l, `Found the crates behind the wall, loaded them alone and walked beside the cart to the seal. The clinic was heated with what came back, ${he(l)} said, whoever it was that sent it.`, e.id, 4);
        if (ok(o) && !o.held) { push(o, 'file', 0.25, e.id); push(o, 'anger', 0.25, e.id); cool(o, l.id, -0.4); say(w, o, `${Cap(call(w, o, l.id))} took the crates back to the cart in daylight. A tin fell out and rolled, and nobody in the queue picked it up until the cart had gone.`, e.id, 4); } return; }
      w.condition = clamp(w.condition - 0.03); say(w, l, `Went round for whatever would fill the Capital's last two crates: spare fittings, a good coat, somebody's scales. They were rebuilding a world up there, ${he(l)} said, and this was the district's piece of it.`, e.id, 4);
      for (const p of ms) { p.stash *= 0.7; push(p, 'chill', 0.06, e.id); push(p, 'hope', sure(p) ? 0.12 : -0.05, e.id); } const d = most(ms.filter(p => p !== l && unsure(p)), p => p.s.doubt); if (d) { push(d, 'torn', 0.3, e.id); F.rift += 0.2; const n = most(w.people.filter(q => q !== d && ok(q) && q.household === d.household), q => q.s.chill); say(w, d, n ? `Gave ${call(w, d, n.id)}'s winter coat to the Capital's crate, because everyone at the table had given something.` : `Gave ${his(d)} winter coat to the Capital's crate, because everyone at the table had given something.`, e.id, 4); if (n) { cool(n, d.id, -0.2); push(n, 'chill', 0.15, e.id); } } } }),

  // Every held day: a little more to eat, a little less fuel coming back.
  { kind: 'hook', id: 'levy-day', phase: 'evening', run: w => { const H = w.facHold; if (!H) return; const l = P(w, H.by); if (++H.days > 5 || !ok(l) || l.held) { H.days--; end(w); return; }
    const was = w.levyMiss; w.levyMiss = clamp(was + 0.4 * H.share); w.fuel *= (1 - 0.45 * w.levyMiss) / (1 - 0.45 * was); w.food += 15 * H.share; for (const p of free(w)) push(p, 'chill', -0.05, H.ev); } },

  // The argument runs through kitchens, not between factions.
  { kind: 'event', id: 'who-is-it-for', scope: 'pair', weight: 3, once: true, chance: (w, p, q) => adult(p) && adult(q) && !p.held && !q.held && !p.once.facFor && !q.once.facFor && p.ties[q.id].warmth > 0.3 && p.s.doubt - q.s.doubt > 0.3 ? (p.household === q.household ? 0.013 : 0.003) * (w.facHold ? 2 : 1) : 0,
    run: (w, p, q, r) => { p.once.facFor = q.once.facFor = 1; const e = event(w, 'fac-doubt', { actor: p.id, target: q.id, label: `what ${p.name} said about the Capital`, did: () => 'said there was nobody in the Capital' }), home = p.household === q.household, gives = tie(q, p.id).trust * tie(q, p.id).warmth > 0.35 + 0.4 * q.t.conform * r(), row = p.t.volatile + q.t.volatile + p.s.anger + q.s.anger > 1.45;
      push(q, 'doubt', gives ? 0.25 : -0.12, e.id); push(p, 'doubt', gives ? 0.05 : -0.08, e.id); if (row) { cool(p, q.id, -0.2); cool(q, p.id, -0.25); }
      if (home) { say(w, p, `Said at supper that they were all packing crates for nobody. ${Cap(call(w, p, q.id))} went on wrapping a jar in newspaper, so that it would not break on the way.`, e.id, 4); say(w, q, gives ? `Was wrapping a jar for the Capital when ${call(w, q, p.id)} said there was nobody to unwrap it. Finished it, and did not start the next one.` : `Was wrapping a jar for the Capital when ${call(w, q, p.id)} said there was nobody to unwrap it. Wrapped it a second time.`, e.id, 4); }
      else { say(w, p, `Asked ${call(w, p, q.id)} who ${he(q)} thought ate what they sent. ${q.name} said people like them, who were cold too${row ? ', and told ' + him(p) + ' to go home' : ''}.`, e.id, 3); say(w, q, gives ? `Was asked by ${call(w, q, p.id)} who ate what they sent. Said people like them. Lay awake trying to remember a name from up there.` : `Was asked by ${call(w, q, p.id)} who ate what they sent. Said that somebody lit the lamps along the line, and it was not the district.`, e.id, 3); } } },
];
