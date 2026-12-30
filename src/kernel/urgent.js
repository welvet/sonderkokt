// Urgent choices. The simulation raises one at the end of a part of the day, and settles it at the start of a later part, with the
// player's answer or with what happens when nobody answers. Only a game with opts.urgent raises them. data is for the simulation alone.
import { stream, shuffle } from './rng.js';
import { push, eff } from './engine.js';
import { alive, atLiberty } from './world.js';
import { P, event, say, loss, die, he, him, Cap } from './events.js';
import { bring, canBe, homeOf, whereIs } from './places.js';
import { boss, tell, dose, lost } from './orders.js';
import { arrest } from './sim.js';
import { within } from './mods.js';

const adult = p => p.t.age >= 16, needs = w => alive(w).reduce((s, p) => s + (p.t.age < 14 ? 0.7 : 1), 0) * w.ration;
const today = (w, type) => w.ev.slice(w.partFrom).filter(e => e.type === type);
const pickup = (w, p, why, ev) => { if (p.dead || p.gone) return lost(w, p); push(p, 'file', 0.4, ev); arrest(w, p); };
const upset = (w, who, x, ev) => { for (const p of who) { push(p, 'grievance', x * (0.3 + 0.7 * p.s.blame), ev); push(p, 'anger', x, ev); push(p, 'trust', -x, ev); } };
const mark = (w, type, o) => event(w, type, { pub: true, did: () => '', ...o });

// raise: null, or { place, people, who, text, options: [[id, text]], silent, until, data }.  who: a person, or null for the Capital.
// settle(w, u, option): what then happens.
export const KINDS = {
  // Somebody was seen with food. The guard may have the wrong person.
  thief: { parts: ['work', 'evening', 'night'], cd: 7, raise(w, r) {
    const e = today(w, 'theft').filter(e => !P(w, e.actor).held && !P(w, e.actor).dead && !P(w, e.actor).gone && P(w, e.actor).post !== 'police' && e.offence)[0], g = boss(w, 'police'); if (!e || !g || r() > 0.4) return null;
    const q = r() < 0.72 ? P(w, e.actor) : shuffle(r, atLiberty(w).filter(p => p !== g && adult(p) && p.s.hunger > 0.15 && p.id !== e.actor))[0]; if (!q) return null; const next = { work: 'evening', evening: 'night', night: 'sleep' }[w.part];
    return { until: next, place: 'police', people: [g.id, q.id], who: g, text: `I have ${q.name} ${q.last} here. Bread under the coat.`, options: [['arrest', 'Lock the door.'], ['shame', 'Read the name in the queue.'], ['free', `Let ${him(q)} go.`]], silent: 'arrest', data: { q: q.id, ev: e.id, right: e.actor === q.id } }; },
  settle(w, u, o) { const q = P(w, u.data.q), g = P(w, u.who), d = u.data; if (q.dead || q.gone || q.held) return;
    if (o === 'arrest') return pickup(w, q, 'bread', d.ev); const e = mark(w, o === 'free' ? 'let-off' : 'named', { target: q.id, about: q.id, label: o === 'free' ? `${q.name} being let off` : `${q.name}'s name in the queue`, mine: o === 'free' ? 'being let off' : 'hearing the name read out' });
    if (o === 'free') { push(q, 'trust', 0.25, e.id); push(q, 'fear', 0.05, e.id); w.grip *= 0.8; upset(w, atLiberty(w).filter(p => p !== q && p.t.conform > 0.55), 0.08, e.id); say(w, q, `Was sent home from the police without a word said.`, e.id, 4); return tell(w, `${q.name} was let go. People saw it.`, { person: q.id, by: g.id, place: 'police' }); }
    push(q, 'shame', d.right ? 0.4 : 0.15, e.id); push(q, 'repute', -0.4, e.id); push(q, 'standing', -0.4, e.id); push(q, 'anger', d.right ? 0.15 : 0.5, e.id); push(q, 'grievance', d.right ? 0.05 : 0.35, e.id); push(q, 'file', 0.15, e.id); for (const p of atLiberty(w)) if (p.ties[q.id]) p.ties[q.id].warmth = Math.max(-1, p.ties[q.id].warmth - 0.15); w.grip = Math.min(1, w.grip + 0.08);
    say(w, q, `Heard ${he(q) === 'she' ? 'her' : 'his'} own name read out in the bread queue.${d.right ? '' : ` ${Cap(he(q))} had taken nothing.`}`, e.id, 5); tell(w, `${q.name}'s name was read. Nobody spoke to ${him(q)}.`, { person: q.id, by: g.id, place: 'queue' }); } },

  strike: { parts: ['work'], cd: 5, pressing: true, raise(w) {
    const e = today(w, 'strike')[0]; if (!e) return null; const l = P(w, e.actor); if (l.held || l.dead) return null; const full = w.ration > 0.97;
    return { until: 'evening', place: e.post, people: [l.id], who: l, text: `${Cap(count(e.n))} of us are sitting. ${full ? 'We want tonight\'s bread now.' : 'We want full bread.'}`, options: [['bread', 'Give them bread.'], ['guards', `Take ${l.name} away.`], ['wait', 'Let them sit.']], silent: 'wait', data: { ev: e.id, post: e.post, n: e.n } }; },
  settle(w, u, o) { const l = P(w, u.who), at = { place: u.data.post, person: l.id, by: boss(w, u.data.post)?.id ?? null }, crew = atLiberty(w).filter(p => p.post === u.data.post);
    if (o === 'guards') { pickup(w, l, 'strike', u.data.ev); upset(w, crew.filter(p => p !== l), 0.12, u.data.ev); w.grip = Math.min(1, w.grip + 0.1); return tell(w, `They stood up when ${l.name} was gone.`, { ...at, seen: true }); }
    const e = mark(w, o === 'bread' ? 'strike-won' : 'strike-ignored', { about: l.id, label: o === 'bread' ? 'the bread the strikers got' : 'the strike nobody answered' });
    if (o === 'bread') { const n = Math.min(crew.length * 1.2, w.food * 0.5); w.food -= n; w.bookFood = Math.max(0, w.bookFood - n); for (const p of crew) { p.stash += n / crew.length; push(p, 'grievance', -0.3, e.id); push(p, 'efficacy', 0.2, e.id); push(p, 'trust', 0.15, e.id); } for (const p of atLiberty(w)) if (p.post && p.post !== u.data.post) { push(p, 'efficacy', 0.06, e.id); push(p, 'grievance', 0.07, e.id); } return tell(w, 'They took the bread and stood up. The others watched.', { ...at, seen: true }); }
    upset(w, crew, 0.15, e.id); for (const p of crew) push(p, 'hope', -0.1, e.id); tell(w, 'They sat until dark. Then they went home.', { ...at, seen: true }); } },

  dose: { parts: ['morning'], cd: 6, raise(w, r) {
    const m = boss(w, 'clinic'), S = alive(w).filter(p => p.s.illness > 0.42 && p !== m && !p.held).sort((a, b) => b.s.illness - a.s.illness || a.id - b.id).slice(0, 2); if (!m || S.length < 2 || w.work?.meds < 1 || w.work.meds >= 2.5 || S[0].household === S[1].household) return null; const [a, b] = S, age = p => `${p.name}, ${p.t.age}`;
    return { until: 'work', place: 'clinic', people: [m.id, a.id, b.id], who: m, text: `One dose. ${age(a)}, or ${age(b)}?`, options: [['a', `${a.name}.`], ['b', `${b.name}.`], ['nurse', 'You decide.']], silent: 'nurse', data: { a: a.id, b: b.id } }; },
  settle(w, u, o) { const m = P(w, u.who), a = P(w, u.data.a), b = P(w, u.data.b), f = p => m.ties[p.id]?.warmth ?? 0; if (o !== 'nurse') return dose(w, o === 'a' ? a : b); const q = f(b) > f(a) ? b : a; dose(w, q); push(m, 'strain', 0.15, w.ev.length - 1); } },

  crowd: { parts: ['work'], cd: 6, pressing: true, raise(w) {
    const c = boss(w, 'depot'), need = needs(w), n = alive(w).filter(p => !p.held).length; if (!c || w.food > 0.72 * need) return null;
    return { until: 'evening', place: 'queue', people: [c.id], who: c, text: `Bread for ${Math.max(3, Math.round(n * w.food / need))}. There are ${n} in line. Who first?`, options: [['young', 'The children and the old.'], ['posts', 'Those who work the fields.'], ['equal', 'Less for everybody.'], ['first', 'Whoever is in front.']], silent: 'first', data: {} }; },
  settle(w, u, o) { const A = atLiberty(w), r = stream(w.seed, w.day, 'crowd'), in_ = o === 'young' ? A.filter(p => p.t.age < 16 || p.t.age > 64) : o === 'posts' ? A.filter(p => ['farm', 'power'].includes(p.post)) : o === 'first' ? shuffle(r, A).slice(0, 14) : [], at = { place: 'queue', by: u.who };
    const e = mark(w, 'served', { label: 'the evening the bread ran out' }), n = Math.min(0.6 * in_.length, w.food * 0.6); w.food -= n; for (const p of in_) p.stash += n / in_.length; const out = A.filter(p => !in_.some(q => q.household === p.household));
    if (o === 'equal') { upset(w, A, 0.05, e.id); return tell(w, 'Everybody got a slice. Nobody got enough.', at); } upset(w, out, o === 'first' ? 0.16 : 0.1, e.id);
    if (o === 'first') { const v = A.filter(p => (p.t.age > 60 || p.t.age < 14) && canBe(w, p, 'queue')); const p = v[Math.floor(r() * v.length)]; if (p) { bring(w, p, 'queue', 'queue'); push(p, 'health', -0.22, e.id); push(p, 'fear', 0.3, e.id); say(w, p, `Was pushed down in the bread queue and stepped on.`, e.id, 5); loss(w, { ...e, fate: 'was hurt in the bread queue' }, p, 0.3); return tell(w, `They pushed. ${p.name} was hurt.`, { ...at, person: p.id, seen: 'hurt' }); } }
    tell(w, `${out.length} went home without.`, at); } },

  boiler: { parts: ['evening'], cd: 10, raise(w, r) {
    const T = atLiberty(w).filter(p => p.post === 'power'), m = boss(w, 'power'); if (T.length < 2 || w.cold < 0.4 || r() > 0.05 + 0.5 * (1 - w.condition)) return null; const p = T.filter(p => p !== m).sort((a, b) => a.s.fatigue - b.s.fatigue || a.id - b.id)[0];
    return { until: 'night', place: 'power', people: [m.id, p.id], who: m, text: `The boiler is knocking. ${p.name} can hold it. Or I shut it down.`, options: [['hold', `${p.name} holds it.`], ['shut', 'Shut it down.']], silent: 'shut', data: { p: p.id } }; },
  settle(w, u, o) { const p = P(w, u.data.p), r = stream(w.seed, w.day, 'boiler'), at = { place: 'power', person: p.id, by: u.who }; if (o === 'hold' && !p.dead && !p.gone && !p.held) { bring(w, p, 'power', 'work'); push(p, 'fatigue', 0.4, 'overwork'); const x = r();
        if (x < 0.08) { die(w, p, 'accident', { office: true }); return tell(w, `The boiler held. ${p.name} is dead.`, { ...at, seen: true }); }
        if (x < 0.4) { const e = event(w, 'accident', { target: p.id, about: p.id, pub: true, label: `${p.name}'s burns`, mine: 'the burns', fate: 'was burned at the boiler', did: () => '' }); push(p, 'health', -0.35, e.id); push(p, 'grievance', 0.25, e.id); say(w, p, `Held the valve until morning, and has no skin on the left hand.`, e.id, 5); loss(w, e, p, 0.4, { office: true }); return tell(w, `The boiler held. ${p.name} is burned.`, { ...at, seen: true }); }
        const e = mark(w, 'held-boiler', { about: p.id, label: `the night ${p.name} held the boiler` }); push(p, 'standing', 0.2, e.id); return tell(w, 'The boiler held.', at); }
    const e = mark(w, 'cold-night', { label: 'the night without heat' }); for (const q of alive(w)) { push(q, 'chill', 0.35 * (q.t.age > 64 || q.t.age < 12 ? 1.4 : 1), e.id); push(q, 'hope', -0.06, e.id); } w.condition = Math.min(1, w.condition + 0.04); tell(w, 'It is off. The pipes are cold in every block.', at); } },

  // A guard's belief about somebody. Sometimes there is no bag and no plan.
  bag: { parts: ['evening'], cd: 9, raise(w, r) {
    const g = boss(w, 'police'), A = atLiberty(w).filter(p => adult(p) && p !== g && !w.at[p.id].bed), plan = A.filter(p => p.goal?.kind === 'leave' && eff(p, 'bold') + 0.5 * p.s.grievance > 0.55).sort((a, b) => b.s.grievance - a.s.grievance || a.id - b.id)[0]; if (!g || !plan || r() > 0.12) return null; const q = r() < 0.75 ? plan : shuffle(r, A.filter(p => p !== plan))[0];
    return { until: 'night', place: 'gate', people: [g.id, q.id], who: g, text: `${q.name} ${q.last} has packed a bag. Shall I wait at the grate?`, options: [['wait', `Wait for ${him(q)}.`], ['talk', `Go and talk to ${him(q)}.`], ['leave', 'Leave it.']], silent: 'wait', data: { q: q.id, plan: q === plan } }; },
  settle(w, u, o) { const q = P(w, u.data.q), g = u.who, at = { person: q.id, by: g, place: 'grate' }; if (q.dead || q.gone || q.held) return;
    if (!u.data.plan) { const e = mark(w, 'suspected', { target: q.id, about: q.id, label: `the guard at ${q.name}'s door`, mine: 'the guard at the door' }); if (o !== 'leave') { push(q, 'fear', 0.25, e.id); push(q, 'trust', -0.25, e.id); push(q, 'grievance', 0.15, e.id); say(w, q, `Was watched all evening. The bag was washing.`, e.id, 4); } return tell(w, o === 'wait' ? 'Nobody came.' : o === 'talk' ? `${q.name} says it was washing.` : `${q.name} is still here.`, at); }
    if (o === 'talk') { const e = mark(w, 'talked-to', { target: q.id, about: q.id, label: `the visit to ${q.name}`, mine: 'the visit from the guard' }); push(q, 'fear', 0.2, e.id); push(q, 'hope', -0.3, e.id); push(q, 'efficacy', -0.25, e.id); q.goal = { kind: 'quiet' }; say(w, q, `A guard sat down in the kitchen and asked where the bag was going. ${Cap(he(q))} unpacked it.`, e.id, 5); return tell(w, `${q.name} unpacked it while I watched.`, at); }
    if (o === 'wait' && canBe(w, q, 'grate')) { const e = event(w, 'escape', { actor: q.id, about: q.id, pub: true, offence: 0.8, place: 'grate', label: `${q.name}'s attempt to leave`, mine: 'the failed escape', did: () => 'tried to leave' }); bring(w, P(w, g), 'grate', 'arrest'); pickup(w, q, 'grate', e.id); return tell(w, `${q.name} came at midnight. The bag was mostly socks.`, at); }
    const e = event(w, 'escape', { actor: q.id, target: q.id, about: q.id, pub: true, label: `${q.name}'s disappearance`, fate: 'was gone in the morning', did: () => 'gone' }); say(w, q, `Went out by the grate. Nobody was standing there.`, e.id, 5); q.gone = w.day; loss(w, e, q, 0.6); w.grip *= 0.85; tell(w, `${q.name} is not at home.`, at); } },

  list: { parts: ['morning'], cd: 12, raise(w, r) {
    if (w.day < 7 || r() > 0.05 + 0.15 * w.levyMiss) return null; const A = shuffle(r, atLiberty(w).filter(p => p.t.age > 17 && p.t.age < 60 && ['workshop', 'power', 'farm'].includes(p.post) && !w.at[p.id].bed)); const a = A[0], b = A.find(p => p.household !== a?.household); if (!b) return null;
    return { until: 'evening', place: 'gate', people: [a.id, b.id], who: null, text: `${a.name} ${a.last} or ${b.name} ${b.last}. One. With a coat. By evening.`, options: [['a', `${a.name}.`], ['b', `${b.name}.`], ['none', 'Nobody.']], silent: 'a', data: { a: a.id, b: b.id } }; },
  settle(w, u, o) { const q = P(w, u.data[o] ?? u.data.a), at = { place: 'gate', person: q.id, by: boss(w, 'police')?.id ?? null };
    if (o === 'none') { w.unpaid = (w.unpaid ?? 0) + 2; const e = mark(w, 'kept', { label: 'the names the office did not send' }); for (const p of alive(w)) push(p, 'trust', 0.08, e.id); w.levyMiss = Math.min(1, w.levyMiss + 0.25); return tell(w, 'The car waited an hour. Then it drove away empty.', { place: 'gate' }); }
    if (q.dead || q.gone || q.held) return tell(w, `${q.name} did not come to the gate.`, at); const e = event(w, 'transfer', { target: q.id, about: q.id, pub: true, label: `${q.name} being sent for`, mine: 'being sent for', fate: 'was sent for', did: n => `sent ${n} away` }); say(w, q, `Went to the gate with a coat over one arm.`, e.id, 5); q.gone = w.day; loss(w, e, q, 0.65, { office: true }); w.levyMiss *= 0.7; tell(w, `${q.name} had a coat. The car was clean.`, at); } },
};
const WORDS = ['nobody', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve'], count = n => WORDS[n] ?? String(n);

// One at a time. After a choice the next day is quiet, unless a crowd or a strike does not wait.
export function raiseUrgent(w) {
  const U = w.urgent ??= { open: [], cd: {}, last: -9, today: 0, n: 0, new: [] }; U.new = []; own(w, U);
  // If the kernel has nothing to ask, a pack may: rules of kind 'ask' ({ raise, settle }), chosen by the one rule of kind 'deal'.
  const D = w.rules.deal; if (!D || U.open.length) return; const u = within(w, D.key, () => D.run(w, stream(w.seed, w.day, w.part, 'deal'))); if (!u) return;
  const x = { id: `u${++U.n}`, day: w.day, part: w.part, data: {}, ...u, who: u.who?.id ?? null, options: u.options.map(([id, text]) => ({ id, text })) }; U.open.push(x); U.new.push(x);
}
function own(w, U) {
  if (w.part === 'morning') U.today = 0; if (U.open.length || U.today >= 2 || w.day < 2) return;
  for (const kind of ['strike', 'crowd', 'list', 'dose', 'thief', 'boiler', 'bag']) { const d = KINDS[kind]; if (!d.parts.includes(w.part) || (U.cd[kind] ?? -99) + d.cd > w.day || (!d.pressing && w.day - U.last < 2)) continue;
    const u = d.raise(w, stream(w.seed, w.day, w.part, 'urgent', kind)); if (!u) continue; const x = { id: `u${++U.n}`, kind, day: w.day, part: w.part, ...u, who: u.who?.id ?? null, options: u.options.map(([id, text]) => ({ id, text })) }; U.cd[kind] = w.day; U.last = w.day; U.today++; U.open.push(x); U.new.push(x); return; }
}
// At the start of a part: what was answered, and what nobody answered in time.
export function settleUrgent(w, answers = {}) {
  const U = w.urgent; if (!U) return; for (const u of [...U.open]) { const a = answers[u.id]; if (a === undefined && u.until !== w.part) continue; U.open.splice(U.open.indexOf(u), 1); const o = a ?? u.silent; if (u.who === null || !P(w, u.who).dead) { const d = KINDS[u.kind] ?? w.rules.asks[u.kind]; within(w, d.key ?? w.now, () => d.settle(w, u, o)); } }
}
