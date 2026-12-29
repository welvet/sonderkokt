import { clamp } from './rng.js';
import { push, top, topDown, eff } from './engine.js';
import { tie, alive, kin } from './world.js';
import { stream } from './rng.js';
import { locate, noteLine, present, whereIs, bring, homeOf } from './places.js';
import { PLACES } from '../map.js';

export const P = (w, id) => w.people[id];
export const he = p => p.sex === 'f' ? 'she' : 'he';
export const his = p => p.sex === 'f' ? 'her' : 'his';
export const him = p => p.sex === 'f' ? 'her' : 'him';
export const Cap = s => s[0].toUpperCase() + s.slice(1);

export function event(w, type, { place, ...o } = {}) {
  const e = { id: w.ev.length, day: w.day, type, causes: [], pub: false, label: type, ...o }; w.ev.push(e); locate(w, e, place); e.by = w.now; w.queue.push(e); return e;
}
// The second time a small thing happens to someone it is routine: it stays in the diary, but not in the story.
const plain = s => s.replace(/[A-Z][a-z]+|\d+/g, '*');
// On a crowded day the small things go unrecorded: a routine line is kept only if fewer than two others stand from the last three days.
const lately = (w, p) => { let n = 0; for (let i = p.diary.length - 1; i >= 0 && p.diary[i].day >= w.day - 2; i--) if (p.diary[i].weight >= 2) n++; return n; };
// In a quiet week a small thing is worth writing down, once.
const quiet = (w, p) => { for (let i = p.diary.length - 1; i >= 0; i--) if (p.diary[i].weight >= 2) return w.day - p.diary[i].day > 3; return w.day > 3; };
export const say = (w, p, text, ev = null, weight = 1) => {
  if (weight < 2) { const k = plain(text); if (quiet(w, p) && !p.diary.some(d => plain(d.text) === k)) weight = 2; }
  else if (weight <= 3) { const k = plain(text); if (p.diary.some(d => d.by === w.now && plain(d.text) === k) || lately(w, p) >= 2) weight = 1; }
  else if (weight < 5 && w.now !== 'kernel' && p.diary.some(d => d.by === w.now && plain(d.text) === plain(text))) weight = 1;
  noteLine(w, p, weight); return p.diary.push({ day: w.day, text, ev, weight, by: w.now }); };
// News reaches people wherever they are: its lines move nobody.
const news = f => (w, ...a) => { w.echo = (w.echo || 0) + 1; try { return f(w, ...a); } finally { w.echo--; } };

const PLAIN = { ration: 'the short rations', cold: 'the cold', overwork: 'the long shifts', gap: 'how much had been taken away', stash: 'the food hidden at home while others starved', order: 'the orders', life: null, wasting: 'an old illness', quota: 'the quota', silence: 'being ignored', shirking: 'doing other people\'s work' };
export function phrase(w, p, key, down = false) {
  for (const [k] of (down ? topDown : top)(p, key, 3)) {
    if (k[0] === 'e' && w.ev[k.slice(1)]) { const e = w.ev[k.slice(1)]; if (e.about !== p.id && e.target !== p.id) return e.label;
      return e.about === p.id && e.mine ? e.mine : e.label.endsWith(' ' + p.name) ? e.label.slice(0, -p.name.length) + him(p) : e.label; } // "the theft from him", not his own name
    if (PLAIN[k]) return PLAIN[k];
    const m = w.rules.all[k]; if (m?.label && typeof m.label === 'string') return m.label;
  }
  return null;
}
export const causeIds = (p, key, n = 2) => top(p, key, n).filter(e => e[0][0] === 'e').map(e => +e[0].slice(1));

export const relation = (p, id) => { const t = p.ties[id]; return !t ? null : kin(t) || t.kind === 'secret child' ? t.kind : t.warmth < -0.2 ? 'enemy' : t.warmth > 0.25 ? 'friend' : null; };
export function call(w, p, id) { const q = P(w, id), k = p.ties[id]?.kind, s = q.sex === 'f';
  const word = { spouse: s ? 'wife' : 'husband', child: s ? 'daughter' : 'son', parent: s ? 'mother' : 'father', sibling: s ? 'sister' : 'brother', partner: 'lover' }[k];
  return word ? `${his(p)} ${word} ${q.name}` : q.name; }

// Harm to someone ripples along ties. Each person supplies the meaning.
export const loss = news(function (w, ev, victim, severity, { office = false, culprit = null, mystery = false } = {}) {
  for (const p of alive(w)) {
    if (p.id === victim.id) continue;
    const t = p.ties[victim.id], fam = t && kin(t) && ['arrest', 'death', 'escape', 'transfer'].includes(ev.type); if (!t || (t.warmth < 0.15 && !fam)) continue;
    // Family always hears, however cold it has become between them.
    if (fam && clamp(severity * t.warmth * (0.6 + 0.6 * p.t.volatile)) <= 0.3) say(w, p, `${Cap(call(w, p, victim.id))} ${ev.fate}.${t.warmth < 0.2 ? ` They had hardly spoken for days.` : ''}`, ev.id, 5);
    if (t.warmth < 0.15) continue;
    const close = t.warmth * (kin(t) || t.kind === 'secret child' ? 1 : 0.55), H = clamp(severity * close * (0.6 + 0.6 * p.t.volatile));
    if (H < 0.06) continue;
    const knows = culprit !== null && p.knows.some(k => k.actor === culprit && (k.ev === ev.id || k.ev === ev.source));
    let blamed = knows ? culprit : office ? 'office' : mystery ? 'unknown' : p.s.blame > 0.6 ? 'office' : 'fate';
    if (culprit === p.id || (ev.source !== undefined && w.ev[ev.source]?.actor === p.id)) blamed = 'self';
    const f = blamed === 'office' ? p.s.blame : blamed === 'fate' || blamed === 'self' ? 0.15 : 0.8;
    push(p, 'grief', H * 0.95, ev.id); push(p, 'anger', H * f * (0.5 + 0.5 * p.s.efficacy), ev.id);
    push(p, 'fear', H * 0.35 * (1 - p.t.bold) * (1 - p.s.numb), ev.id);
    if (blamed === 'office') { push(p, 'grievance', 0.3 * H * p.s.blame, ev.id); push(p, 'trust', -0.4 * H, ev.id); push(p, 'belief', -0.2 * H * p.s.blame, ev.id); p.grievanceTarget = 'office'; }
    if (blamed === 'self') { push(p, 'shame', 0.8 * H + 0.2, ev.id); }
    p.mem.push({ ev: ev.id, victim: victim.id, blamed, strength: H, day: w.day }); if (p.mem.length > 10) p.mem.sort((a, b) => b.strength - a.strength).pop();
    if (H > 0.3) {
      if (blamed === 'self') say(w, p, `${Cap(call(w, p, victim.id))} ${ev.fate}. ${Cap(he(p))} alone knew it was ${his(p)} doing.`, ev.id, 5);
      else if (t.kind === 'secret child') say(w, p, `${victim.name} ${ev.fate}. ${p.name} could tell no one why it broke ${him(p)}: ${victim.name} was ${his(p)} ${victim.sex === 'f' ? 'daughter' : 'son'}, given up at birth.`, ev.id, 5);
      else say(w, p, `${Cap(call(w, p, victim.id))} ${ev.fate}.`, ev.id, fam ? 5 : t.warmth > 0.4 ? 4 : 3);
      if (blamed !== 'self') aim(w, p, ev, victim, blamed, H);
    }
  }
});
export function aim(w, p, ev, victim, blamed, H) {
  if (p.goal?.kind === 'avenge' && P(w, p.goal.who)?.dead !== true && blamed === 'office') return;
  if (typeof blamed === 'number') { p.goal = { kind: 'avenge', who: blamed, for: victim.id, ev: ev.id }; p.grievanceTarget = blamed; }
  else if (blamed === 'unknown') p.goal = { kind: 'truth', ev: ev.id, for: victim.id };
  else if (ev.type === 'arrest') {
    if (p.s.efficacy > 0.4 && p.s.trust > 0.35) p.goal = { kind: 'free', who: victim.id, ev: ev.id };
    else if (p.t.bold > 0.35 || p.t.volatile > 0.75) p.goal = { kind: 'truth', ev: ev.id, for: victim.id };
  }
}

const nameFor = (p, v) => v.id === p.id ? him(p) : v.name;
// What was done, said from p's side.
export const deed = (w, p, e, victim) => { const id = e.target ?? victim; return e.did(id === undefined ? undefined : nameFor(p, P(w, id))); };

// Knowledge. how, if given, says what they had to go on, as in "had seen Nora at the depot after dark". A claim can be wrong. Learning who hurt you, or that you punished the wrong person, turns lives.
export const learn = news(function (w, p, k, from = null) {
  if (p.dead || k.actor === p.id || p.knows.some(x => x.ev === k.ev && x.actor === k.actor)) return false;
  p.knows.push({ ev: k.ev, actor: k.actor, day: w.day, from, how: k.how }); if (p.knows.length > 8) p.knows.shift();
  const src = w.ev[k.ev], A = P(w, k.actor), t = tie(p, k.actor);
  if (src.type === 'inform') push(A, 'repute', 0.12, src.id);
  for (const m of p.mem) {
    const e = w.ev[m.ev]; if (!(m.ev === k.ev || e.source === k.ev) || m.blamed === k.actor || m.blamed === 'self') continue;
    const before = m.blamed, v = P(w, m.victim), how = from !== null ? `${P(w, from).name} told ${him(p)}` : k.how ? `${he(p)} ${k.how}, and worked out` : `${he(p)} worked out`;
    // The one who tells may say how they know.
    const clue = from !== null && from !== k.actor ? P(w, from).knows.find(x => x.ev === k.ev && x.actor === k.actor)?.how : null;
    m.blamed = k.actor; const wasClose = t.warmth > 0.3;
    push(p, 'anger', 0.7 * m.strength, src.id); push(p, 'grievance', 0.25 * m.strength, src.id);
    const wrong = src.actor !== k.actor;
    say(w, p, `${Cap(how)} that it was ${from === k.actor ? he(A) : call(w, p, k.actor)} who had ${deed(w, p, src, m.victim)}.${clue ? ` ${P(w, from).name} ${clue}.` : ''}${wrong ? ` It was not true. It had been ${P(w, src.actor).name}.` : ''}${wasClose ? ` ${Cap(he(p))} had trusted ${him(A)}.` : ''}`, src.id, 5);
    if (typeof before === 'number' && p.hurt?.[before]) {
      push(p, 'shame', 0.6, src.id); say(w, p, `${Cap(he(p))} had already made ${P(w, before).name} pay for it.`, src.id, 5); turn(w, p, src.id, 'wrong');
    }
    t.warmth = clamp(t.warmth - 0.9 * m.strength - 0.3, -1, 1); p.grievanceTarget = k.actor;
    p.goal = { kind: 'avenge', who: k.actor, for: v.id, ev: m.ev };
  }
  if (src.type === 'betrayal' && src.target === p.id) { t.warmth = -0.8; push(p, 'anger', 0.6, src.id); say(w, p, `Learned that ${A.name} was the one who had once given ${his(p)} name to the police.`, src.id, 5); }
  return true;
});
// Once per life, something in a person's nature gives way.
export function turn(w, p, ev, why) {
  if (p.turned) return; const t = p.t, was = { ...t }; let text;
  if (why === 'wrong') { t.bold = clamp(t.bold - 0.35); t.scruple = clamp(t.scruple + 0.3); text = `Something closed in ${him(p)}. ${Cap(he(p))} would not raise a hand to anyone again.`; }
  else if (why === 'cell') { if (p.t.bold > 0.5) { t.conform = clamp(t.conform - 0.4); text = `${Cap(he(p))} came out with no obedience left in ${him(p)}.`; } else { t.bold = clamp(t.bold - 0.3); t.conform = clamp(t.conform + 0.3); text = `${Cap(he(p))} came out quiet, and agreed with everyone.`; } }
  else if (why === 'loss') { if (p.t.compassion > 0.55) { t.compassion = clamp(t.compassion - 0.35); text = `The part of ${him(p)} that used to look after people went quiet.`; } else { t.greed = clamp(t.greed - 0.4); t.compassion = clamp(t.compassion + 0.35); text = `Afterwards ${he(p)} stopped wanting things for ${him(p)}self.`; } }
  else if (why === 'blood') { t.scruple = clamp(t.scruple - 0.3); text = `It had been easier than ${he(p)} expected.`; }
  if (!text) return; p.turned = { day: w.day, ev, why, was }; say(w, p, text, ev, 4);
}
export function die(w, p, how, { culprit = null, mystery = false, office = false, source = null, causes = [] } = {}) {
  if (p.dead) return; const text = { hunger: 'starved to death', illness: 'died of the fever', grief: 'stopped eating and died', accident: 'was killed at work', attack: 'was beaten to death', cell: 'died in the cells', wasting: 'died of an illness kept secret' }[how];
  const e = event(w, 'death', { target: p.id, about: p.id, actor: culprit, source, how, pub: true, causes, label: `${p.name}'s death`, fate: text, did: n => `killed ${n}` });
  say(w, p, `${p.name} ${text}${how === 'attack' && culprit !== null ? `. It was ${P(w, culprit).name} who did it` : ''}.`, e.id, 5); p.dead = w.day; p.held = false; loss(w, e, p, 1, { culprit, mystery, office });
  for (const q of alive(w)) if (q.goal?.who === p.id) {
    if (q.goal.kind === 'avenge') { say(w, q, `${p.name} was dead, and there was no one left to hate. It did not help.`, e.id, 4); push(q, 'hope', -0.3, e.id); push(q, 'efficacy', -0.1, e.id); }
    if (q.goal.kind !== 'truth') q.goal = { kind: 'quiet' };
  }
  return e;
}
// Who else now knows. Decided when the part of the day is over and everyone's place is settled.
// Direct: people at that place in that part. Afterwards: whoever sleeps in the same home that night, and whoever is at work beside them the next day, may notice something.
export function witnesses(w, p, ev, r, base = 0.15) { w.seen?.push({ p: p.id, ev: ev.id, base, place: ev.place }); }
// What they had to go on, by how they came to see it.
const LEFT = { // traces: at home the same night, at work the next day. n is the name
  home: { theft: [n => `had smelled bread on ${n} that night`, n => `had found crumbs where ${n} slept`], attack: [n => `had heard ${n} washing a shirt in the middle of the night`, n => `had seen ${n} come home without a coat, and shaking`, n => `had found ${n}'s sleeves in the stove`], inform: [n => `had heard ${n} come in late and lie awake`, n => `had been told by ${n} not to ask`] },
  work: { theft: [n => `had noticed that ${n} was not hungry the next day`, n => `had seen flour in the seams of ${n}'s coat`], attack: [n => `had seen ${n}'s knuckles the next day`, n => `had noticed ${n} work all day with gloves on`, n => `had said the name at work, and watched ${n} put down the tools`], inform: [n => `had noticed that ${n} could not look at anybody the next day`, n => `had seen ${n} nod to a guard, and the guard nod back`] } };
const WHEN = { morning: 'that morning', work: 'during the shift', evening: 'that evening', night: 'after dark', sleep: 'in the middle of the night' };
const where = (w, place, q) => { const [k, v] = place.split(':'), X = PLACES[place]; return k === 'home' ? (homeOf(w, q) === place ? 'at home' : `on the stairs of block ${X.block}`) : k === 'stairs' ? `on the stairs of block ${v}` : k === 'yard' ? `in yard ${v}` : k === 'queue' ? 'by the bread queue' : `${['square', 'fields', 'plantyard', 'cells'].includes(k) ? 'in' : 'at'} the ${X.name.replace(/^The /, '').toLowerCase()}`; };
export function clue(w, q, e, actor, k) { const n = P(w, actor).name; const L = k && LEFT[k][e.type]; return L ? L[(e.id + q.id) % L.length](n) : k ? `had noticed that ${n} was not ${his(P(w, actor)) === 'her' ? 'herself' : 'himself'} ${k === 'home' ? 'that night' : 'the next day'}` : `had seen ${n} ${where(w, e.place, q)} ${WHEN[e.part] ?? 'that day'}`; }
export const NOTICE = { there: 4.2, home: 3.7, work: 2 };
export function settle(w) {
  const look = (s, place, k, left) => { const e = w.ev[s.ev], near = present(w, place).filter(q => q.id !== s.p && !q.held && q.t.age >= 16 && q.id !== e.target);
    for (const q of near) if (stream(w.seed, w.day, w.part, s.ev, q.id, 'see')() < Math.min(0.9, s.base * k / Math.sqrt(Math.max(1, near.length / 3)))) { learn(w, q, { ev: s.ev, actor: s.p, how: clue(w, q, e, s.p, left) }); bring(w, q, place, w.at[q.id].doing); } };
  for (const s of w.seen) if (s.place) look(s, s.place, NOTICE.there);
  const k = { sleep: 'home', work: 'work' }[w.part];
  if (k) for (const s of w.traces ?? []) { const p = P(w, s.p); if (p.dead || p.gone || p.held || whereIs(w, p) === s.place) continue; look(s, whereIs(w, p), NOTICE[k], k); }
  if (w.part === 'work') w.traces = []; (w.traces ??= []).push(...w.seen); w.seen = [];
}
export { eff };
