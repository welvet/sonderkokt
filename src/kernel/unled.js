// What happens when the office decides nothing. Somebody else does: the captain of the guards, a foreman, the clerk, then whichever
// faction is loudest. They decide for themselves first. Also what the Capital takes when the levy stays out: people. Only in a game (opts.urgent).
import { stream } from './rng.js';
import { push, eff } from './engine.js';
import { alive, atLiberty, FACTIONS } from './world.js';
import { P, event, say, loss, learn, his, he, him, Cap } from './events.js';
import { bring, canBe, homeOf } from './places.js';
import { boss, tell } from './orders.js';
import { arrest, release } from './sim.js';

const adult = p => p.t.age >= 16, warm = (p, q) => p.ties[q.id]?.warmth ?? 0, idOf = x => x.id ?? x[0].id, // x: a person, or a household as a list
  most = (a, f) => a.map(x => [x, f(x)]).sort((x, y) => y[1] - x[1] || idOf(x[0]) - idOf(y[0]))[0]?.[0] ?? null;
const cool = (a, b, d) => { const t = a.ties[b.id] ??= { kind: 'acquaintance', warmth: 0, trust: 0.3, owes: 0 }; t.warmth = Math.max(-1, t.warmth - d); };
const heard = o => o && (o.arrest?.length || o.release?.length || o.actions?.length || o.ration !== undefined || o.searches !== undefined || o.claim || Object.keys(o.answers ?? {}).length || o.replied);

const DECIDE = {
  // The captain clears his own list. Nobody he takes is let go again.
  guard: { part: 'evening', run(w, n) { const g = boss(w, 'police'); if (!g) return; const q = most(atLiberty(w).filter(p => adult(p) && p !== g && p.post !== 'police' && warm(g, p) < 0.3), p => p.s.file - 0.6 * warm(g, p) + 0.2 * p.s.grievance); if (!q || w.people.filter(p => p.held).length >= 12) return;
    push(q, 'file', 0.4, w.unled.ev); arrest(w, q); w.grip = Math.min(1, w.grip + 0.06); return [g, `${['I took', 'Took', 'I have', 'Also'][n % 4]} ${q.name} ${q.last}. ${['Somebody had to decide.', 'I did not ask, there was nobody to ask.', 'He knows why. So do I.', 'It is quieter now.'][n % 4]}`.replace('He knows', `${Cap(he(q))} knows`), 'police', q]; } },
  // A foreman wants his figures, and has somebody he does not mind losing.
  foreman: { part: 'work', run(w, n) { const f = boss(w, ['farm', 'workshop', 'power'][n % 3]); if (!f) return; const C = atLiberty(w).filter(p => p.post === f.post && p !== f), q = most(C.filter(p => p.s.illness < 0.6), p => -warm(f, p) + 0.3 * p.s.fatigue); if (!q) return;
    const e = event(w, 'long-shift', { actor: f.id, target: q.id, about: q.id, place: f.post, pub: true, label: `the double shift ${f.name} gave ${q.name}`, mine: 'the double shift', fate: 'was hurt on a double shift', did: m => `worked ${m} until ${he(q)} fell` });
    for (const p of C) { push(p, 'fatigue', 0.22, e.id); push(p, 'grievance', 0.08 * (0.3 + 0.7 * p.s.blame), e.id); } push(q, 'health', -0.28, e.id); push(q, 'anger', 0.35, e.id); cool(q, f, 0.5); say(w, q, `${f.name} kept ${him(q)} at the bench for sixteen hours. ${Cap(he(q))} fell asleep standing, and then fell.`, e.id, 5); loss(w, e, q, 0.3, { culprit: f.id }); bring(w, q, f.post, 'work');
    return [f, `${['Sixteen hours now.', 'Same shift again.', 'Still sixteen hours.'][n % 3]} ${q.name} fell. I need another one.`, f.post, q]; } },
  // The clerk keeps the depot full, and keeps some of it.
  clerk: { part: 'evening', run(w, n) { const c = boss(w, 'depot'); if (!c) return; const to = [0.85, 0.68, 0.68, 0.5][Math.min(n, 3)], e = event(w, 'clerk-cut', { actor: c.id, pub: true, label: `the bread ${c.name} cut`, did: () => 'cut the bread without being asked' });
    if (to < w.ration) { w.ration = to; w.rationEv = e.id; } for (const p of atLiberty(w)) { push(p, 'trust', -0.08, e.id); push(p, 'grievance', 0.06 * (0.3 + 0.7 * p.s.blame), e.id); } const own = atLiberty(w).filter(p => p === c || warm(c, p) > 0.4), x = Math.min(1, w.food / (4 * own.length)); w.food -= x * own.length; for (const p of own) p.stash += x;
    return [c, ['I cut the bread a little. It was that or run out.', 'I cut it again. You did not say no.', 'Two thirds. My cousin says it is enough.', 'Half. The door stays locked otherwise.'][Math.min(n, 3)], 'depot', null]; } },
  // Whoever shouts loudest makes a rule for everybody.
  faction: { part: 'night', run(w, n) {
    const F = Object.keys(FACTIONS).map(f => [f, atLiberty(w).filter(p => p.faction === f)]).filter(x => x[1].length > 1).sort((a, b) => b[1].reduce((s, p) => s + p.s.commitment, 0) - a[1].reduce((s, p) => s + p.s.commitment, 0)), r = stream(w.seed, w.day, 'loudest'); if (!F.length) return; const [f, M] = F[0], l = most(M, p => p.s.commitment + 0.3 * eff(p, 'bold')), out = atLiberty(w).filter(p => p.faction !== f && adult(p));
    const act = (label, did, o = {}) => event(w, 'loudest', { actor: l.id, faction: f, pub: true, label, did, ...o });
    if (f === 'vigil') { const q = most(out.filter(p => p.post !== 'police'), p => p.s.file + 0.5 * p.s.grievance - 0.5 * warm(l, p) + 0.2 * r()); const e = act(`what the Vigil did to ${q.name}`, m => `held ${m} down`, { target: q.id, about: q.id, offence: 0.7, mine: 'what the Vigil did', fate: 'was beaten by the Vigil', place: `yard:${q.block}` }); push(q, 'health', -0.3, e.id); push(q, 'fear', 0.4, e.id); push(q, 'anger', 0.3, e.id); cool(q, l, 0.6); say(w, q, `Four people from the Vigil waited in the yard. ${l.name} counted.`, e.id, 5); loss(w, e, q, 0.45, { culprit: l.id }); for (const p of atLiberty(w)) if (p.block === q.block) push(p, 'fear', 0.12, e.id); return [l, `We keep the yards at night now. ${q.name} was out.`, `yard:${q.block}`, q]; }
    if (f === 'ledger') { const H = {}; for (const p of out) (H[p.household] ??= []).push(p); const h = most(Object.values(H).filter(a => !a.some(p => p.post === 'police')), a => -Math.max(...a.map(p => p.s.standing)) + 0.2 * r()), q = h[0], e = act(`the list ${q.name} was not on`, () => 'wrote the list for the queue', { target: q.id, about: q.id, mine: 'the list', fate: 'was left off the list' }); for (const p of alive(w)) if (p.household === q.household && !p.held) { push(p, 'hunger', 0.4, e.id); push(p, 'grievance', 0.2, e.id); push(p, 'health', -0.06, e.id); } for (const p of M) p.stash += 0.8; say(w, q, `There was a list at the hatch. ${Cap(he(q))} was not on it, and neither was anybody at ${his(q)} table.`, e.id, 5); return [l, `There is a list for the queue. ${q.name} ${q.last} is not on it.`, 'queue', q]; }
    if (f === 'wards') { const s = w.ev.filter(e => e.type === 'inform' && w.day - e.day < 12 && !P(w, e.actor).dead && !P(w, e.actor).gone && !P(w, e.actor).held && P(w, e.actor).faction !== f).at(-1), q = s ? P(w, s.actor) : most(out.filter(p => p.post === 'police' || p.post === 'depot'), p => -warm(l, p)); if (!q) return; const e = act(`the evening ${q.name} was made to stand`, m => `made ${m} stand before the hall`, { target: q.id, about: q.id, mine: 'being made to stand', fate: 'was made to stand before the hall' }); push(q, 'shame', 0.4, e.id); push(q, 'fear', 0.35, e.id); push(q, 'standing', -0.6, e.id); push(q, 'strain', 0.3, e.id); for (const p of atLiberty(w)) if (p !== q && p.household !== q.household && p.ties[q.id]) cool(p, q, 0.35); if (canBe(w, q, 'hall')) bring(w, q, 'hall', 'speak'); say(w, q, `Was made to stand in the hall until everybody had looked.`, e.id, 5); if (s?.target !== undefined) learn(w, P(w, s.target), { ev: s.id, actor: q.id, how: `had heard ${q.name}'s name read out in the hall` }); return [l, `We asked ${q.name} some questions in the hall. Everybody watched.`, 'hall', q]; }
    const q = most(out.filter(p => p.t.age < 60 && !w.at[p.id]?.bed), p => p.s.grievance + (p.goal?.kind === 'leave' ? 0.6 : 0) - p.s.order + 0.2 * r()); if (!q) return; const e = event(w, 'escape', { actor: q.id, target: q.id, about: q.id, faction: f, pub: true, label: `${q.name}'s disappearance`, fate: 'was gone in the morning', did: () => 'gone' }); say(w, q, `The Door had left the grate open and lit nothing. ${Cap(he(q))} went.`, e.id, 5); q.gone = w.day; loss(w, e, q, 0.6); return [l, `The grate is ours. ${q.name} went through. More will.`, 'grate', q]; } },
};
const ROUND = ['guard', 'foreman', null, 'clerk', 'faction', null];

export function unled(w, o) {
  const U = w.unled ??= { silent: 0, n: {}, plan: null, ev: null, held: [] };
  if (heard(o)) { U.silent = 0; U.plan = null; // whoever had got used to deciding gives it back, and remembers
    if (U.held.length) { const e = event(w, 'keys-back', { pub: true, label: 'the keys going back to the office', did: () => '' }), H = [...new Set(U.held)].map(i => P(w, i)).filter(p => !p.dead && !p.gone && !p.held); for (const p of H) { push(p, 'grievance', 0.2, e.id); push(p, 'standing', -0.3, e.id); push(p, 'trust', -0.2, e.id); } if (H[0]) tell(w, 'So you are there. I had got used to it.', { person: null, by: H[0].id }); U.held = []; } }
  if (w.part === 'morning') { U.silent++; const s = U.silent;
    if (s === 4) { U.ev = event(w, 'nobody-there', { pub: true, label: 'the office where nobody answers', did: () => '' }).id; tell(w, 'Nobody has heard from you. People ask if you are still there.', { by: boss(w, 'police')?.id ?? null }); }
    U.plan = s > 4 ? ROUND[(s - 5) % ROUND.length] : null;
    if (s > 4) { w.grip *= 0.85; for (const p of atLiberty(w)) { push(p, 'trust', -0.04, U.ev); push(p, 'grievance', 0.02 * (0.3 + 0.7 * p.s.blame), U.ev); push(p, 'hope', -0.03, U.ev); } } }
  const d = U.plan && DECIDE[U.plan]; if (!d || d.part !== w.part) return; const n = U.n[U.plan] ?? 0, x = d.run(w, n); if (!x) return; U.n[U.plan] = n + 1; const [by, text, place, q] = x; U.held.push(by.id); push(by, 'standing', 0.15, U.ev); 
  // The first arrest, the first long shift and every new rule are signed for. After that people see it happen.
  tell(w, text, { by: by.id, place, person: q?.id ?? null, seen: (['guard', 'foreman'].includes(U.plan) && n > 0) || (U.plan === 'clerk' && n > 3) });
}
// After four days with next to nothing on the carts, they take two people instead, out of the cells if there are any. Three times. Then they send somebody to sit in the office.
export function debt(w) {
  if (w.part !== 'morning' || (w.unpaid ?? 0) < 4 || (w.debts ?? 0) >= 3) return; const r = stream(w.seed, w.day, 'debt'), H = w.people.filter(p => p.held && !p.dead && !p.gone && p.t.age < 66), A = atLiberty(w).filter(p => p.t.age > 17 && p.t.age < 56 && p.post !== 'police' && !w.at?.[p.id]?.bed), Q = [];
  while (Q.length < 2) { const from = H.filter(p => !Q.includes(p)), q = from[0] ?? most(A.filter(p => !Q.includes(p)), p => p.s.file + 0.5 * r()); if (!q) break; Q.push(q); } if (!Q.length) return;
  w.debts = (w.debts ?? 0) + 1; w.unpaid = 1; w.levyMiss *= 0.5; const g = boss(w, 'police'), cells = Q.every(p => p.held);
  for (const q of Q) { const e = event(w, 'transfer', { target: q.id, about: q.id, pub: true, label: `${q.name} being sent for`, mine: 'being sent for', fate: 'was sent for', did: n => `sent ${n} away` }); say(w, q, `Was asked for a coat size, and then for nothing else.`, e.id, 5); q.held = false; q.gone = w.day; loss(w, e, q, 0.65, { office: true }); }
  tell(w, `No crates, so they took ${Q.map(q => q.name).join(' and ')}.${cells ? ' Out of the cells.' : ''} They counted twice.`, { by: g?.id ?? null, person: Q[0].id, people: Q.map(q => q.id), place: 'gate' });
}
// How many evenings in a row far more people have stood up than there are guards to stand in front of them.
export function crowd(w) {
  if (w.part !== 'evening') return; const n = atLiberty(w).filter(p => adult(p) && p.open && p.s.grievance + 0.6 * p.s.militancy + 0.3 * p.s.anger - 0.45 * p.s.fear > 0.45).length, g = atLiberty(w).filter(p => p.post === 'police').length;
  const was = w.crowded ?? 0; w.crowded = n >= 13 && n >= 6.5 * g ? was + 1 : 0; if (w.crowded === 1) tell(w, `About ${Math.round(n / 5) * 5} people in the square. They do not go home.`, { seen: true, place: 'square', by: boss(w, 'police')?.id ?? null });
}
