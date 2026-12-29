import { stream, clamp, shuffle } from './rng.js';
import { makeWorld, alive, atLiberty as free, kin, tie, JOB, FACTIONS } from './world.js';
import { push, relax, links, fork, eff } from './engine.js';
import { runHooks, runEvents, flush, applyMods, modsOn, factor, count, within, runAt } from './mods.js';
import { PARTS } from '../map.js';
import { cycle, record, canBe, bring, resolve, whereIs, homeOf, mark } from './places.js';
import { witnesses, settle, P, event, say, loss, die, turn, learn, phrase, causeIds, call, he, his, him, Cap } from './events.js';
import { carryOut, lost, tell } from './orders.js';
import { raiseUrgent, settleUrgent } from './urgent.js';

export { makeWorld };
const NEED = p => p.t.age < 14 ? 0.7 : p.t.age > 66 ? 0.75 : ['farm', 'power'].includes(p.post) ? 1.2 : 1;
const srcIds = ts => ts.flatMap(([v, key]) => v > 0.05 && key !== undefined ? [key] : []);

// Where an action happens and who has to be there. Without a place it is at home, or at the other person's home if there is one (ctx.q).
// Returns null if someone needed is already somewhere else in this part of the day.
function where(w, a, p, ctx) {
  const c = ctx.t?.age !== undefined ? ctx : ctx.q, q = c?.t && c !== p && !c.dead && !c.gone ? c : null; // can() may return the other person, or { q }
  const place = resolve(w, a.place === undefined ? (q && !q.held ? 'their home' : 'home') : typeof a.place === 'function' ? a.place(w, p, ctx) : a.place, p, q);
  const m = a.meet === undefined ? a.place === undefined : typeof a.meet === 'function' ? a.meet(w, p, ctx) : a.meet, who = Array.isArray(m) ? m : m && q && !q.held ? [q] : [];
  return canBe(w, p, place) && who.every(x => canBe(w, x, place)) ? { place, who } : null;
}
function choose(w, p, r) {
  const o = [];
  for (const [id, a] of Object.entries(w.rules.actions)) {
    if (a.cd && (p.cd[id] ?? -99) + a.cd >= w.day) continue;
    const ctx = within(w, a.key, () => a.can(w, p)); if (!ctx) continue; const at = within(w, a.key, () => where(w, a, p, ctx)); if (!at) continue;
    const terms = [...a.terms(w, p, ctx)]; for (const m of modsOn(w, p)) { const u = w.rules.modifiers[m.id].utility?.[id]; if (u) terms.push([u * m.strength, typeof m.cause === 'number' ? m.cause : undefined]); } o.push({ id, a, ctx, at, terms, u: terms.reduce((s, t) => s + t[0], 0) });
  }
  for (const x of o) if (!Number.isFinite(x.u)) throw new Error(`${x.a.key}: terms() gave ${x.u}: ${JSON.stringify(x.terms)}`);
  const m = Math.max(...o.map(x => x.u)), near = o.filter(x => x.u > m - 0.12), ws = near.map(x => Math.exp((x.u - m) / 0.06));
  let z = r() * ws.reduce((a, b) => a + b, 0); return near.find((x, i) => (z -= ws[i]) <= 0) || near[0];
}

// Orders: ration, arrest[], release[], grant(petitionEvent)->bool, claim, searches, actions[] (orders.js), answers {urgent id: option},
// patient (an unanswered petition waits one more day; a no is final at once). first: the morning round, when unanswered petitions count as refused.
export function applyOrders(w, o = {}, first = true) {
  if (o.ration !== undefined && Math.abs(o.ration - w.ration) > 0.02) {
    const down = o.ration < w.ration; w.rationEv = event(w, 'ration', { pub: true, label: down ? 'the ration cut' : 'the ration increase', from: w.ration, to: o.ration }).id; w.ration = o.ration;
    for (const p of alive(w)) { push(p, down ? 'trust' : 'hope', down ? -0.08 : 0.15, w.rationEv); }
  }
  if (o.searches !== undefined) w.policies.searches = o.searches;
  // Grip: how much the district believes it is being watched. Without arrests or searches it wears off, and people take more and work less.
  w.grip = clamp(w.grip * (first ? 0.9 : 1) + 0.12 * (o.arrest?.length || 0) + (first && w.policies.searches ? 0.05 : 0));
  if (o.claim) { // propaganda: works on believers whose lives do not contradict it
    const e = event(w, 'claim', { pub: true, label: 'the announcement that rations had never been better' });
    for (const p of alive(w)) { const x = Math.abs(o.claim - (1 - p.s.hunger)); if (x < 0.3) push(p, 'blame', -0.05 * p.s.belief, e.id); else { push(p, 'belief', -0.12 * x, e.id); push(p, 'blame', 0.1 * x, e.id); if (x > 0.5 && p.s0.belief > 0.6 && !p.once.lie) { p.once.lie = 1; say(w, p, `Heard on the loudspeaker that rations had never been better. ${Cap(he(p))} looked at ${his(p)} plate.`, e.id, 3); } } }
  }
  for (const id of o.arrest || []) if (P(w, id).dead || P(w, id).gone) lost(w, P(w, id)); else arrest(w, P(w, id));
  for (const id of o.release || []) release(w, P(w, id));
  for (const a of o.actions || []) carryOut(w, a);
  // The answer is told if the asking was.
  const answer = (p, id, text, ev) => say(w, p, text, ev, p.diary.some(d => d.ev === id && d.weight >= 2) ? 3.5 : 1);
  const left = [];
  for (const id of w.petitions || []) {
    const e = w.ev[id], p = P(w, e.actor); if (p.dead || p.gone) continue; const yes = o.grant?.(w, e);
    if (yes) { if (e.free !== undefined) { if (P(w, e.free).held) release(w, P(w, e.free), e.id); } else { const n = Math.min(1.5, w.food), g = event(w, 'granted', { actor: p.id, about: p.id, pub: true, causes: [id], label: `the extra bread for ${p.name}`, mine: 'the extra bread' }).id; p.stash += n; w.food -= n; // the bread comes from the depot, and others hear of it
        for (const q of free(w)) if (q !== p && q.household !== p.household && (q.ties[p.id] || q.block === p.block)) push(q, 'grievance', 0.08 * q.t.greed, g); } push(p, 'efficacy', 0.25, id); push(p, 'trust', 0.3, id); push(p, 'grievance', -0.25, id); answer(p, id, `The office granted ${his(p)} petition.`, id); for (const q in p.ties) push(P(w, q), 'efficacy', 0.05, id); }
    else if (o.patient ? yes === undefined && (!first || e.day >= w.day - 1) : !first) left.push(id);
    else { const x = event(w, 'ignored', { about: p.id, label: `the office's silence`, causes: [id] }); push(p, 'efficacy', -0.12, x.id); push(p, 'trust', -0.25, x.id); push(p, 'grievance', 0.2, x.id); push(p, 'anger', 0.25, x.id); answer(p, id, o.patient && yes === false ? `The office said no to ${his(p)} petition.` : `The office did not answer ${his(p)} petition.`, x.id); }
  }
  w.petitions = left;
}
export function arrest(w, p) {
  if (p.dead || p.gone || p.held) return;
  const c = causeIds(p, 'file', 3), src = c.find(i => w.ev[i].offence || ['inform', 'speak'].includes(w.ev[i].type));
  const s = src !== undefined ? w.ev[src] : null, told = s?.type === 'inform';
  const guilty = told ? (s.invented || s.wrong ? false : true) : true;
  const e = event(w, 'arrest', { target: p.id, about: p.id, source: told ? src : undefined, causes: c, pub: true, label: `${p.name}'s arrest`, mine: 'the arrest', fate: 'was taken by the police' });
  if (bring(w, p, whereIs(w, p), 'arrest')) { const g = free(w).find(q => q.post === 'police' && q !== p && w.at?.[q.id] && !w.at[q.id].pin && canBe(w, q, e.place)); if (g) bring(w, g, e.place, 'arrest'); }
  p.held = { since: w.day, ev: e.id }; p.s.file = 0.15; push(p, 'fear', 0.4, e.id); push(p, 'anger', guilty ? 0.2 : 0.5, e.id); push(p, 'trust', -0.4, e.id);
  say(w, p, `Was arrested${s ? `, after ${told ? 'someone gave the police ' + his(p) + ' name' : s.label}` : ''}.${guilty ? '' : ` ${Cap(he(p))} had done nothing.`}`, e.id, 5);
  p.mem.push({ ev: e.id, victim: p.id, blamed: told ? 'unknown' : 'office', strength: 0.6, day: w.day });
  loss(w, e, p, 0.72, { office: true });
  if (told) { const i = P(w, s.actor); if (!i.dead && i !== p) { push(i, 'shame', 0.35 * i.t.compassion, e.id); say(w, i, `${p.name} was arrested on ${his(i)} word.`, e.id, 4); } }
  for (const q of free(w)) if (q.block === p.block || q.post === p.post) { push(q, 'fear', 0.16 * (1 - q.t.bold) * (1 - q.s.numb), e.id); push(q, 'numb', 0.025, e.id); }
}
export function release(w, p, cause) {
  if (!p.held) return; const n = w.day - p.held.since, a = p.held.ev, e = event(w, 'release', { about: p.id, pub: true, causes: [a, ...(cause !== undefined ? [cause] : [])], label: `${p.name}'s release` }); p.held = false;
  push(p, 'health', -0.03 * n, a); push(p, 'shame', 0.3, a); push(p, 'numb', 0.1, a);
  if (w.at?.[p.id]?.doing === 'held') w.at[p.id].doing = 'release';
  say(w, p, `Came home after ${n <= 1 ? 'a night' : n + ' nights'} in the cells.`, e.id, 5); if (n >= 3) turn(w, p, a, 'cell');
  const m = p.mem.find(m => m.ev === a); if (m?.blamed === 'unknown' && (p.t.bold > 0.35 || p.t.volatile > 0.7)) { p.goal = { kind: 'truth', ev: a, for: p.id }; say(w, p, `Wanted to know who had given the police ${his(p)} name.`, a, 3); }
  for (const q of alive(w)) { const t = q.ties[p.id]; if (t?.warmth > 0.25) { push(q, 'grief', -0.7 * t.warmth, e.id); push(q, 'hope', 0.4 * t.warmth, e.id); if (kin(t)) say(w, q, `${Cap(call(w, q, p.id))} came home.`, e.id, 4); if (q.goal?.kind === 'free' && q.goal.who === p.id) q.goal = { kind: 'quiet' }; } }
}

// A day has five parts. stepPart runs the next one and takes orders at its start; step runs whatever is left of the day in one go.
// The same seed and the same orders at the same parts give the same run.
export const nextPart = w => PARTS[w.next ?? 0];
export function stepPart(w, orders) {
  const part = nextPart(w); if (part === 'morning') { w.day++; w.small = 0; } w.partFrom = w.ev.length;
  cycle(w, part); const o = typeof orders === 'function' ? orders(w) : orders; settleUrgent(w, o?.answers); if (w.opts.urgent) unheard(w, o);
  if (part === 'morning') morning(w, o); else { if (o) applyOrders(w, o, false); ({ work, evening, night, sleep })[part](w); }
  record(w); if (w.opts.urgent) raiseUrgent(w); w.next = (PARTS.indexOf(part) + 1) % PARTS.length; return w;
}
export function step(w, orders) { stepPart(w, orders); while (w.next) stepPart(w); return w; }
const finish = w => { settle(w); flush(w); };

// Days without a single order or answer. After four, people notice: they do less, take more, and nobody checks the scales.
function unheard(w, o) {
  if (o?.arrest?.length || o?.release?.length || o?.actions?.length || o?.ration !== undefined || o?.searches !== undefined || o?.claim || Object.keys(o?.answers ?? {}).length || o?.replied) w.silent = 0;
  if (w.part !== 'morning') return; w.silent = (w.silent ?? 0) + 1; if (w.silent < 5) return;
  if (w.silent === 5) { w.silentEv = event(w, 'nobody-there', { pub: true, label: 'the office where nobody answers' }).id; const by = free(w).find(p => p.post === 'police' && p.rank); tell(w, 'Nobody has heard from you. People ask if you are still there.', { by: by?.id ?? null }); }
  w.grip *= 0.8; w.food = Math.max(0, w.food - 5); for (const p of free(w)) { push(p, 'trust', -0.05, w.silentEv); push(p, 'grievance', 0.035 * (0.3 + 0.7 * p.s.blame), w.silentEv); push(p, 'hope', -0.03, w.silentEv); }
}

function morning(w, orders) {
  const D = w.day, wr = stream(w.seed, D, 'world');
  if (D === 1) for (const p of w.people) if (p.past) { const d = w.rules.pasts[p.past.kind]; count(w, d.key); within(w, d.key, () => d.wake?.(w, p)); }
  // Outside pressure: winter closes in, the Capital asks for more.
  w.cold = clamp(0.25 + 0.5 * Math.sin(Math.PI * D / 34) + (wr() - 0.5) * 0.12);
  w.cold = clamp(w.cold * factor(w, 'cold')); w.due = (12 + D * 0.12) * factor(w, 'levy');
  applyOrders(w, orders); runHooks(w, 'morning'); finish(w);
}
function work(w) {
  const D = w.day, levy = w.due, team = {}; const F0 = free(w);
  for (const p of F0) if (p.post) (team[p.post] ??= []).push(p);
  const striking = new Set();
  for (const [post, ps] of Object.entries(team)) {
    const lead = ps.length; let joined = 0;
    for (let i = 0; i < 5; i++) { const before = joined; for (const p of ps) { if (striking.has(p.id)) continue;
      const u = 0.9 * p.s.grievance + 0.3 * eff(p, 'bold') + 0.3 * p.s.efficacy + (['door', 'wards'].includes(p.faction) ? 0.25 * p.s.commitment : 0) - 0.55 * p.s.fear + 0.75 * joined / lead + 0.2 * p.s.hunger + (p.open ? 0.15 : 0) - 0.35 * p.s.trust - Math.max(0, 0.5 - 0.05 * (D - (p.cd.strike ?? -9))); // a sit-down is hard to repeat, and hard to start against someone you still trust
      if (u > 0.92 && post !== 'police') { striking.add(p.id); joined++; p.strikeRound = i; } } if (joined === before) break; }
    if (joined && joined < 2) for (const p of ps) striking.delete(p.id);
    else if (joined) { const f = ps.filter(p => striking.has(p.id)).sort((a, b) => a.strikeRound - b.strikeRound), l = f[0]; const e = event(w, 'strike', { actor: l.id, post, n: joined, pub: true, offence: 0.5, causes: causeIds(l, 'grievance'), label: `the ${post} strike`, did: () => `led the ${post} strike` }); w.strikes++; w.lastStrike = e.id;
      const why = phrase(w, l, 'grievance'); push(l, 'file', 0.3, e.id); push(l, 'standing', 0.15, e.id);
      if (!l.did.strike) say(w, l, `Sat down at ${his(l)} post and would not work${why ? `, over ${why}` : ''}. ${joined - 1 === 1 ? 'One other' : joined - 1 + ' others'} sat down too.`, e.id, 5);
      for (const p of f.slice(1)) { if (!p.did.strike) say(w, p, `Followed ${l.name} out on strike.`, e.id, 3); push(p, 'file', 0.08, e.id); push(p, 'efficacy', 0.06, e.id); p.did.strike = (p.did.strike || 0) + 1; } l.did.strike = (l.did.strike || 0) + 1;
      for (const p of f) { p.cd.strike = D; push(p, 'grievance', -0.2, e.id); } } // acting on it lets some of it out
  }
  const labour = {}; w.actions = {};
  for (const p of F0) { if (!p.post) continue; const r = stream(w.seed, D, p.id, 'job'); let act, eo = 1;
    const needy = w.people.some(q => q !== p && !q.dead && !q.gone && q.household === p.household && (q.s.hunger > 0.25 || q.s.illness > 0.4));
    if (striking.has(p.id)) { act = 'strike'; eo = 0; }
    else { // An empty depot sends people back to the fields and the boilers.
      const spur = ['farm', 'power', 'workshop'].includes(p.post) ? 0.5 * (1 - (w.cover ?? 1)) : 0;
      const u = { work: 0.45 + spur + 0.2 * Math.max(p.s.belief, p.s.fear) + 0.1 * p.s.trust, slack: 0.5 + 0.4 * p.s.fatigue + 0.35 * p.s.grievance + 0.3 * p.s.illness + 0.2 * p.s.grief - 0.25 * p.s.fear - 0.2 * p.t.conform - 0.3 * w.grip, home: 0.12 + 0.9 * p.s.illness + 0.7 * p.s.grief - 0.3 * p.s.fear, double: (needy ? 0.45 + 0.3 * p.t.compassion : 0.2) + 0.4 * p.t.ambition - 0.6 * p.s.fatigue - 0.4 * p.s.illness };
      const j = Object.entries(u).map(([k, v]) => [k, v + (r() - 0.5) * 0.16]).sort((a, b) => b[1] - a[1])[0][0]; act = p.s.illness > 0.6 && w.at[p.id].bed ? 'home' : j; eo = { work: 1, slack: 0.55, home: 0, double: 1.4 }[j]; }
    (w.actions[act] = (w.actions[act] || 0) + 1);
    if (act === 'home') { bring(w, p, homeOf(w, p), w.at[p.id].bed ? 'ill' : p.s.grief > 0.45 ? 'mourn' : 'rest'); w.at[p.id].pin = false; } else bring(w, p, p.post, { strike: 'strike', slack: 'idle' }[act] ?? 'work');
    if (act === 'double') { p.stash += 0.35; push(p, 'fatigue', 0.3, 'overwork'); if (!p.did.double && needy) say(w, p, `Began taking double shifts for the extra bread.`, null, p.t.compassion > 0.55 || p.s.illness > 0.3 ? 2 : 1); } else push(p, 'fatigue', act === 'work' ? 0.09 : act === 'slack' ? 0.02 : -0.2, 'overwork');
    if (act === 'home' && p.s.grief > 0.45 && !p.once.home) { p.once.home = 1; say(w, p, `Did not go to work.`, null, 2); }
    if (act === 'double' && p.goal?.kind === 'rise') push(p, 'standing', 0.05, 'life');
    p.did[act] = (p.did[act] || 0) + 1; p.job_ = act;
    const cap = eo * (0.5 + 0.5 * p.skill) * (0.35 + 0.65 * p.s.health) * (1 - 0.5 * p.s.illness) * (1 - 0.25 * p.s.fatigue) * (1 - 0.3 * p.s.hunger); labour[p.post] = (labour[p.post] || 0) + cap;
    if (eo > 0 && ['farm', 'power', 'workshop'].includes(p.post) && r() < 0.0025 + 0.045 * Math.max(0, p.s.fatigue - 0.35) + 0.02 * (1 - w.condition)) {
      const cs = causeIds(p, 'fatigue'); if (r() < 0.24) die(w, p, 'accident', { office: false, causes: cs });
      else { const e = event(w, 'accident', { target: p.id, about: p.id, pub: true, causes: cs, label: `${p.name}'s accident`, mine: 'the accident', fate: 'was hurt at work', did: () => '' }); push(p, 'health', -0.35, e.id); push(p, 'strain', 0.2, e.id); push(p, 'hope', -0.2, e.id); say(w, p, `Was hurt at work${p.s.fatigue > 0.5 ? ', half asleep at the machine' : ''}.`, e.id, 4); loss(w, e, p, 0.35); } }
  }
  shirking(w, team);
  runEvents(w, 'work'); runHooks(w, 'work'); flush(w);
  // A thin crew does the work that matters first, so output falls more slowly than the crew does.
  const lab = k => ((labour[k] || 0) / ({ farm: 12, power: 6, workshop: 9 }[k] * 0.62)) ** 0.65;
  const power = clamp(w.fuel / 12) * (0.4 + 0.6 * w.condition) * Math.min(1.1, 0.35 + 0.65 * lab('power')) * factor(w, 'power', 'power');
  const winter = 1 - 0.47 * Math.max(0, w.cold - 0.35); // full rations outrun the winter harvest
  const grown = 59 * Math.min(1.2, lab('farm')) * (0.45 + 0.55 * power) * winter * factor(w, 'grown', 'farm'), made = 34 * Math.min(1.2, lab('workshop')) * (0.3 + 0.7 * power) * factor(w, 'made', 'workshop');
  // Two ways for the books to be wrong. The counting machine may misread (world factor 'count'), and nobody is to blame for that.
  // Then a frightened person signs, and may add a lie of their own. Only the lie makes a 'falsify' event.
  const boss = F0.find(p => p.post === 'farm' && p.rank); const printed = grown * factor(w, 'count', 'farm'); let claimed = printed; const quota = 60;
  if (boss && printed < quota) { const lie = clamp(0.35 + boss.s.fear + 0.3 * boss.t.ambition - eff(boss, 'scruple') * 0.9) * (quota - printed); claimed += lie; if (lie > 4 && (boss.cd.lie ?? -9) + 5 < D) { boss.cd.lie = D; const e = event(w, 'falsify', { actor: boss.id, offence: 0.4, label: 'the false harvest figures', did: () => 'falsified the harvest books' }); push(boss, 'shame', 0.2 * boss.t.scruple, e.id); push(boss, 'fear', 0.1, e.id); say(w, boss, `Signed for a harvest of ${Math.round(claimed)} when the count had come to ${Math.round(printed)}.`, e.id, 3); witnesses(w, boss, e, null, 0.1); } }
  w.food += grown * 0.96 - 5; w.bookFood += claimed * 0.96 - 5; w.goods += made;
  const maint = Math.min(w.goods, 11); w.goods -= maint; w.condition = clamp(w.condition - 0.035 * w.condition + 0.045 * maint / 11); // the less that still runs, the less there is to wear out
 
  // The office may send less (w.send). What stays is traded for food and shared out as blankets and coal.
  const full = Math.min(w.goods, levy), paid = Math.min(w.goods, levy * (w.send ?? 1)), kept = full - paid; w.goods -= full; if (kept > 0) { w.food += 0.5 * kept; w.bookFood += 0.5 * kept; for (const p of free(w)) push(p, 'chill', -0.12 * kept / levy, 'cold'); }
  w.sent = (w.sent ?? 0) + paid; w.owed = (w.owed ?? 0) + levy; w.unpaid = paid < levy / 3 ? (w.unpaid ?? 0) + 1 : Math.max(0, (w.unpaid ?? 0) - 1); w.levyMiss = 0.6 * w.levyMiss + 0.4 * (1 - paid / levy); w.fuel = 12 * (1 - 0.45 * w.levyMiss) * factor(w, 'fuel'); w.goods *= 0.8;
  w.power = power; w.grown = grown; w.claimed = claimed;
  finish(w);
}
function evening(w) { // food and heat, then what the evening brings
  const D = w.day, power = w.power, A = alive(w), need = A.reduce((s, p) => s + NEED(p), 0) * w.ration; w.food = Math.max(0, w.food);
  const cover = Math.min(1, w.food / need); w.food -= need * cover; w.bookFood = Math.max(0, w.bookFood - need); w.cover = cover;
  if (cover < 0.9 && !(w.shortEv && D - w.ev[w.shortEv].day < 6)) w.shortEv = event(w, 'shortage', { pub: true, label: 'the empty depot' }).id;
  const why = cover < 0.9 ? w.shortEv : w.ration < 0.99 && w.rationEv !== null ? w.rationEv : 'ration';
  const houses = {}; for (const p of A) (houses[p.household] ??= []).push(p);
  for (const H of Object.values(houses)) {
    let pot = H.reduce((s, p) => s + (p.held ? 0 : NEED(p) * w.ration * cover), 0); const at = H.filter(p => !p.held); let want = at.reduce((s, p) => s + NEED(p), 0);
    const pool = at.reduce((s, p) => s + p.stash, 0); if (pot < want && pool > 0) { const use = Math.min(pool, (want - pot) * 0.8); for (const p of at) p.stash -= use * p.stash / pool; pot += use; }
    // Carers feed their own first.
    const frac = clamp(pot / (want || 1)); for (const p of at) { const dep = p.t.age < 16 || p.t.age > 66 || p.s.illness > 0.5, give = at.some(q => q !== p && (q.t.age < 16 || q.t.age > 66)) && !dep ? 0.25 * p.t.compassion * (1 - frac) : 0; let ate = clamp(frac + (dep ? 0.25 * (1 - frac) : -give)); p.ate = ate;
      if (p.past?.kind === 'famine' && ate > 0.6 && p.s.reserves + (1 - w.ration) > 0.1) { ate -= 0.15; p.stash += 0.15; if (!p.once.famine) { p.once.famine = 1; push(p, 'fear', 0.3, why); say(w, p, `Began hiding part of every meal under the floor. As a child ${he(p)} had lived through the last hunger; ${his(p)} brothers had not.`, typeof why === 'number' ? why : null, 4); } }
      if (give > 0.06 && !p.once.give) { p.once.give = 1; const d = at.find(q => q !== p && (q.t.age < 16 || q.t.age > 66)); say(w, p, `Started leaving part of ${his(p)} own ration for ${d.name}.`, typeof why === 'number' ? why : null, 3); }
      push(p, 'hunger', 0.75 * (1 - ate), why); if (p.stash > 3 && w.ration < 0.8) push(p, 'shame', 0.05 * p.t.compassion, 'stash');
      const gap = p.s.expect - ate; if (gap > 0.05) { push(p, 'strain', 0.18 * gap, why); push(p, 'anger', 0.12 * gap * p.s.blame, why); } p.s.expect = clamp(p.s.expect + (ate > p.s.expect ? 0.3 : 0.07) * (ate - p.s.expect)); }
    for (const p of H) if (p.held) { p.ate = 0.6; push(p, 'hunger', 0.3, p.held.ev); push(p, 'fear', 0.1, p.held.ev); push(p, 'health', -0.035, p.held.ev); }
  }
  const chill = clamp(w.cold * 1.3 - 0.55 * power); for (const p of A) push(p, 'chill', chill * (p.block === 'C' ? 0.55 : 0.4), 'cold');
  tipping(w); runEvents(w); runHooks(w, 'evening'); finish(w);
}
function night(w) { // one choice each
  const D = w.day;
  // Whoever has a score to settle goes out first, before the other person has gone anywhere.
  const order = shuffle(stream(w.seed, D, 'order'), free(w)), sore = p => p.goal?.kind === 'avenge' || (p.s.anger > 0.5 && p.t.bold + 0.7 * p.t.volatile >= 0.85);
  for (const p of [...order.filter(sore), ...order.filter(p => !sore(p))]) { if (p.dead || p.gone || p.held) continue; const r = stream(w.seed, D, p.id, 'night'); const c = choose(w, p, r);
    const keys = srcIds(c.terms), cs = [...new Set(keys.flatMap(k => typeof k === 'number' ? [k] : causeIds(p, k, 1)))]; if (c.id !== 'rest') bring(w, p, c.at.place, c.a.doing ?? c.id); for (const q of c.at.who) bring(w, q, c.at.place, 'talk');
    const run = runAt(w, c.a, c.at.place, false, () => { for (const q of [p, ...c.at.who]) w.run.who.add(q.id); c.a.do(w, p, c.ctx, r, cs); }); mark(w, run, run.kind); count(w, c.a.key); p.cd[c.id] = D; p.did[c.id] = (p.did[c.id] || 0) + 1; p.last_ = c.id; w.actions[c.id] = (w.actions[c.id] || 0) + 1; }
  runHooks(w, 'night'); finish(w);
}
function sleep(w) {
  const D = w.day;
  applyMods(w);
  for (const p of alive(w)) { const r = stream(w.seed, D, p.id, 'body'); if (p.past) { const d = w.rules.pasts[p.past.kind]; within(w, d.key, () => d.daily?.(w, p, r)); } links(w, p); fork(p); relax(w, p); if (p.s.illness < 0.2 && r() < 0.009 + 0.03 * p.s.hunger + 0.05 * p.s.chill + 0.09 * p.s.reserves) push(p, 'illness', 0.45, p.s.reserves > p.s.chill ? 'reserves' : 'chill'); beats(w, p); 
    const h = p.s.health; if (p.past?.kind === 'wasting' && h < 0.28) die(w, p, 'wasting'); else if (h < 0.12 || r() < 0.38 * Math.max(0, 0.56 - h) || (p.s.illness > 0.7 && r() < 0.03 * (1.6 - h))) die(w, p, p.held ? 'cell' : p.s.grief > 0.55 && p.s.reserves > 0.35 ? 'grief' : p.s.reserves > 0.5 ? 'hunger' : 'illness', { office: !!p.held, causes: causeIds(p, 'reserves', 1) }); }
  // Memories fade, but come back when the person to blame does well.
  for (const p of alive(w)) for (const m of p.mem) { m.strength = m.strength * 0.95; if (typeof m.blamed === 'number' && m.strength > 0.15) push(p, 'anger', 0.12 * m.strength, m.ev); if (m.blamed === 'office' && m.strength > 0.2) { push(p, 'grievance', 0.05 * m.strength * p.s.blame, m.ev); } }
  runHooks(w, 'sleep'); finish(w); runHooks(w, 'end'); flush(w);
}
// Work left undone falls on whoever is still working, and they know whose it was.
function shirking(w, team) {
  for (const ps of Object.values(team)) { const idle = ps.filter(p => p.job_ === 'slack' && !p.dead), busy = ps.filter(p => (p.job_ === 'work' || p.job_ === 'double') && !p.dead); if (!idle.length) continue;
    for (const p of busy) { const q = idle.reduce((a, b) => (p.ties[b.id]?.warmth ?? 0) < (p.ties[a.id]?.warmth ?? 0) ? b : a), t = tie(p, q.id); push(p, 'fatigue', 0.2 * idle.length / ps.length, 'overwork'); push(p, 'anger', 0.1 * p.t.conform, 'shirking'); t.warmth = clamp(t.warmth - 0.05 * (0.5 + p.t.conform), -1, 1); p.did.carried = (p.did.carried || 0) + 1;
      if (p.did.carried === 5 && p.t.conform > 0.5) say(w, p, `Did ${q.name}'s share of the work again, while ${q.name} sat by the wall. No one from the office came to look.`, null, 3); }
    for (const p of idle) if (!p.once.slack && p.did.slack >= 3) { p.once.slack = 1; say(w, p, `${w.grip < 0.35 ? 'Found that no one was counting, and did' : 'Did'} as little at work as ${he(p)} could.`, null, 2); } }
}
// Slow change becomes visible only when it crosses a line.
function beats(w, p) {
  for (const d of w.rules.lines) { const id = 'l:' + d.key; if (p.once[id] || (d.ok && !d.ok(p, w))) continue; const x = p.s[d.param], down = d.below !== undefined; if (down ? x < d.below : x > d.above) { p.once[id] = w.day; count(w, d.key); within(w, d.key, () => { say(w, p, d.text(p, phrase(w, p, d.param, down), w), causeIds(p, d.param, 1)[0] ?? null, d.weight ?? 3); d.then?.(w, p); }); } }
  if (p.s.grief > 0.5) p.once.grieved = 1; else if (p.once.grieved === 1 && p.s.grief < 0.12) { p.once.grieved = 2; say(w, p, `Laughed at something, and then remembered.`, null, 3); }
}
// What someone says when they finally speak is about what was done to them.
function words(w, p) {
  for (const i of causeIds(p, 'grievance', 4)) { const e = w.ev[i], v = e.target !== undefined && e.target !== p.id ? P(w, e.target) : null;
    if (e.type === 'arrest') return v ? `that ${v.name} had done nothing, and that everyone standing there knew it` : `what the cells were like, and who was in them`;
    if (e.type === 'death' && v) return `that ${v.name} need not have died`;
    if (e.type === 'ignored') return 'that the office had stopped opening its letters';
    if (e.type === 'granted') return `that when the office gave one person bread, it took it off somebody else's shelf`;
    if (['ration', 'shortage'].includes(e.type)) return 'that whoever set the ration had never had to stand there for it';
    if (e.type === 'requisition') return 'that they had been told there was no grain, and had then watched it driven away'; }
  return p.s.hunger > 0.35 ? 'that the children were being fed on announcements' : p.t.conform > 0.5 ? 'that they had all done what they were told, and that this was what it had come to' : 'that everyone there knew the figures were wrong, and that it was tiring to pretend';
}
// Fear hides dissent until enough friends stop hiding. A few people need no one to go first: their threshold is 0.
function tipping(w) {
  const A = free(w).filter(p => p.t.age >= 16);
  for (const p of A) { const fs = Object.entries(p.ties).filter(([id, t]) => t.warmth > 0.2 && !P(w, id).dead); const seen = fs.length ? fs.filter(([id]) => P(w, id).open).length / fs.length : 0; p.seen_ = 0.6 * (p.seen_ || 0) + 0.4 * seen;
    const inner = p.s.grievance + 0.5 * p.s.militancy - 0.4 * p.s.belief, thr = clamp(0.44 + 0.5 * p.s.fear - 0.35 * eff(p, 'bold') - 0.7 * inner, 0, 0.95); const was = p.open; p.open = inner > 0.15 && (p.seen_ >= thr || (was && p.seen_ > thr - 0.2));
    if (p.open && !p.once.open) { if (!bring(w, p, 'queue', 'speak')) { p.open = false; continue; } p.once.open = 1; const l = fs.find(([id]) => P(w, id).open); const e = event(w, 'speak', { actor: p.id, pub: true, about: p.id, causes: causeIds(p, 'grievance'), label: `what ${p.name} said in the queue`, mine: `what ${he(p)} said in the queue`, did: () => 'spoke against the office' }); push(p, 'file', 0.2, e.id); const l0 = l && P(w, l[0]).name; say(w, p, `Said aloud in the bread queue ${words(w, p)}.${l0 ? ` ${l0} had spoken first.` : ''}`, e.id, w.ev.filter(x => x.type === 'speak').length > 8 ? 3 : 4); } }
}
export function run(seed, days, admin, rules, { hook, ...opts } = {}) { const w = makeWorld(seed, rules, opts); for (let d = 0; d < days; d++) { hook?.(w); step(w, admin); } return w; }
