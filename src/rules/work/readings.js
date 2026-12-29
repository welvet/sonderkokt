// Machines whose numbers are a little wrong, and a little more wrong each week. Everybody follows the slip.
import { P, free, he, him, his, Cap, event, say, push, eff, loss, attach } from '../../api.js';
import { W, on, head, warm, best, decide, sin, shift, mark, hurt, self } from './_work.js';
const DIALS = {
  scale: { post: 'depot', name: 'the depot scale', slip: 'the scale', third: 'the weight of the pallet', wrong: 'weighed every sack two kilos heavy', tell: () => `Put the same bucket of water on the depot scale twice a day. The number crept up.`, hand: p => `took two kilos off every sack in pencil before anyone else saw the slip`,
    victims: (w, a) => on(w, 'depot').concat(on(w, 'kitchen')).filter(q => q !== a), hit: (w, v, e) => { push(v, 'file', 0.3, e.id); push(v, 'fear', 0.25, e.id); push(v, 'grievance', 0.1, e.id); },
    act: v => `Entered the weights the scale printed. By the slips, eleven sacks had gone missing on ${v.name}'s shift.`, feel: v => `Was searched at the depot gate. By the printed weights, flour was going missing on ${his(v)} shift. ${Cap(he(v))} had taken none.` },
  dispenser: { post: 'clinic', name: 'the clinic dispenser', slip: 'the dispenser', third: "the patient's age", wrong: 'counted out one dose in five short', tell: () => `Counted by hand what the clinic dispenser had counted by machine. It gave four where the slip said five.`, hand: p => `made up the difference from a jar in ${his(p)} apron`,
    victims: (w, a) => free(w).filter(q => q !== a && (q.s.illness > 0.15 || q.s.health < 0.5)), hit: (w, v, e) => { push(v, 'illness', 0.35, e.id); push(v, 'health', -0.06, e.id); mark(w, v, e.id); },
    act: v => `Gave ${v.name} exactly what the dispenser counted out, and ticked the box. It should have helped by the third day.`, feel: v => `Took every dose on the card, and got worse.` },
  gauge: { post: 'power', name: 'the pressure gauge', slip: 'the gauge', third: 'the outside temperature', wrong: 'read lower than the pressure in the pipe', tell: () => `Held a hand near the main valve while the gauge read low. The pipe was too hot for the number on it.`, hand: p => `stood by the valve each shift and let steam out by ear`,
    victims: (w, a) => on(w, 'power').filter(q => q !== a), hit: (w, v, e) => { push(v, 'health', -0.22, e.id); push(v, 'strain', 0.15, e.id); loss(w, e, v, 0.3, { mystery: true, culprit: e.actor }); },
    act: v => `Sent ${v.name} to open the main valve. The gauge said it was safe, and ${he(v)} went.`, feel: v => `Opened the main valve with the gauge reading low, and was scalded to the elbow.` },
  feeder: { post: 'farm', name: 'the field feeder', slip: 'the feeder', third: 'the day of the season', wrong: 'put down more salts than it printed', tell: () => `Dug beside a yellow plant and found white crust on the roots. The field feeder had printed the right amount every day.`, hand: p => `closed the feeder valve a quarter turn each morning before the others came`,
    victims: (w, a) => on(w, 'farm').filter(q => q !== a), hit: (w, v, e) => { attach(w, 'city', 'yellow-rows', { cause: e.id }); push(v, 'file', 0.22, e.id); push(v, 'craft', -0.25, e.id); push(v, 'shame', 0.15, e.id); },
    act: v => `Checked the feeder's slips when ${v.name}'s rows went yellow. The slips were in order, so it was written down as neglect.`, feel: v => `Followed the feeder's slip to the gram, and ${his(v)} rows went yellow. It was put down to ${him(v)}.` },
};
const KEYS = Object.keys(DIALS), knower = (w, k) => best(on(w, DIALS[k].post).filter(p => p.t.grasp > 0.5 && !p.once['workG' + k]), p => p.t.grasp);
const open = d => d.keeper === null && !d.mended;
const ripe = w => KEYS.filter(k => { const d = W(w).dials[k]; return d.err > 0.08 && open(d) && knower(w, k); });
const bites = w => KEYS.filter(k => { const d = W(w).dials[k]; return d.err > 0.1 && open(d) && on(w, DIALS[k].post).length && (d.last ?? -99) + 8 < w.day; });
const unsure = w => KEYS.filter(k => head(w, DIALS[k].post)?.t.grasp < 0.35 && on(w, DIALS[k].post).length > 1 && !head(w, DIALS[k].post).once.workBluff);

export default [
  // skill is doing the steps in order. grasp is knowing what they are for. Few have it.
  { kind: 'param', id: 'grasp', trait: true, gen: (p, r) => { const x = r(); return Math.min(0.95, Math.max(0.03, 0.9 * x * x * (p.t.age > 45 ? 1.15 : p.t.age < 16 ? 0.4 : 0.9) + 0.05)); }, seen: 'sign' },
  { kind: 'modifier', id: 'yellow-rows', label: 'the yellow rows', days: 6, world: { grown: 0.93 } },
  { kind: 'hook', id: 'drift', phase: 'morning', run: (w, r) => { for (const k of KEYS) { const d = W(w).dials[k]; if (open(d)) d.err = Math.min(0.6, d.err * (1.05 + 0.05 * r()) + 0.002); } } },

  // Somebody works it out. That is the easy part.
  { kind: 'event', id: 'works-it-out', place: null, part: 'work', scope: 'city', cooldown: 3, chance: w => ripe(w).length ? 0.2 : 0,
    run: (w, r) => { const k = best(ripe(w), () => r()), D = DIALS[k], d = W(w).dials[k], p = knower(w, k), b = head(w, D.post); p.once['workG' + k] = 1;
      const u = event(w, 'understood', { actor: p.id, about: p.id, dial: k, label: `what ${p.name} had worked out about ${D.name}`, did: () => `worked out that ${D.name} was wrong` }); push(p, 'craft', 0.2, u.id);
      const act = decide(r, [['say', 0.15 + 0.35 * eff(p, 'bold') + 0.3 * eff(p, 'scruple') + 0.2 * p.s.trust + 0.15 * p.s.craft + (b && b !== p ? 0.2 * warm(p, b) : 0)], ['hand', 0.2 + 0.3 * eff(p, 'compassion') + 0.3 * p.s.fear + 0.15 * p.s.craft], ['quiet', 0.12 + 0.5 * p.s.fear + 0.3 * p.t.conform + 0.25 * p.s.grievance]]);
      if (act === 'quiet') { const e = event(w, 'silence', { actor: p.id, dial: k, offence: 0.4, causes: [u.id], label: `what ${p.name} kept to ${self(p)}`, did: () => `known that ${D.name} was wrong and told no one` }); d.ev = e.id; hurt(w, p, 0.25, e.id); say(w, p, `${D.tell(p)} ${Cap(he(p))} told no one. The machine had a certificate on the wall, and ${he(p)} did not.`, e.id, 5); return; }
      if (act === 'hand') { d.keeper = p.id; say(w, p, `${D.tell(p)} ${Cap(he(p))} told no one, and ${D.hand(p)}.`, u.id, 5); return; }
      const judge = b && b !== p ? b : null, trusts = judge ? decide(r, [['slip', 0.3 + 0.35 * judge.t.conform + 0.3 * judge.s.fear + 0.2 * judge.s.belief], ['person', (d.shown ? 0.45 : 0.1) + 0.5 * warm(judge, p) + 0.45 * judge.t.grasp + 0.3 * p.s.standing + 0.15 * judge.s.craft]]) : r() < 0.55 ? 'person' : 'slip', who = judge ? judge.name : 'The office';
      if (trusts === 'slip') { const e = event(w, 'disbelieved', { actor: p.id, target: judge?.id, about: p.id, dial: k, causes: [u.id], label: `the warning about ${D.name}`, mine: 'not being believed', did: () => `said that ${D.name} was wrong` }); d.warned = { by: p.id, to: judge?.id }; push(p, 'file', 0.15, e.id); push(p, 'efficacy', -0.12, e.id); push(p, 'anger', 0.2, e.id); if (judge) shift(p, judge, -0.15); say(w, p, `${D.tell(p)} ${Cap(he(p))} said so. ${who} asked ${him(p)} to show where it was written.`, e.id, 5); if (judge) say(w, judge, `${p.name} said that ${D.name} was wrong. It had printed the same kind of slip for as long as ${he(judge)} had worked there. ${Cap(he(judge))} sent ${him(p)} back to work.`, e.id, 4); return; }
      const e = event(w, 'mended', { actor: p.id, about: p.id, dial: k, pub: true, causes: [u.id], label: `the day ${p.name} mended ${D.name}`, mine: `the day ${D.name} was mended`, did: () => `mended ${D.name}` }); d.err = 0.01; d.mended = p.id; d.ev = null; push(p, 'craft', 0.3, e.id); push(p, 'standing', 0.2, e.id); push(p, 'hope', 0.25, e.id); push(p, 'efficacy', 0.15, e.id);
      say(w, p, `${D.tell(p)} ${Cap(he(p))} said so, and was let try, and had it in pieces on the floor all night. In the morning it was right, and it stayed right.`, e.id, 5); if (judge) { shift(judge, p, 0.15); say(w, judge, `Let ${p.name} take ${D.name} apart, and signed for it. Did not sleep until it was running.`, e.id, 4); } } },

  // The number is small, plausible and wrong, and somebody stands under it.
  { kind: 'event', id: 'by-the-slip', place: null, scope: 'city', cooldown: 2, chance: w => bites(w).length ? 0.22 : 0,
    run: (w, r) => { const k = best(bites(w), k => W(w).dials[k].err + r() * 0.15), D = DIALS[k], d = W(w).dials[k], a = head(w, D.post) || on(w, D.post)[0], v = best(D.victims(w, a), q => r() + 0.3 * q.s.fatigue + 0.4 * q.s.illness); if (!v) return; d.last = w.day;
      const s = d.ev !== null ? w.ev[d.ev] : null, e = event(w, 'misreading', { place: D.post, actor: a.id, target: v.id, about: v.id, dial: k, pub: k !== 'scale', ...(s ? { source: s.id } : {}), causes: s ? [s.id] : [], label: k === 'gauge' ? `${v.name}'s burned arm` : `what ${D.slip} printed`, mine: k === 'gauge' ? 'the burned arm' : `what ${D.slip} had printed`, fate: 'was hurt at work', did: n => `trusted ${D.slip} over ${n ?? v.name}` });
      sin(a, e.id, v.id); say(w, a, D.act(v), e.id, 4); say(w, v, D.feel(v), e.id, 4); D.hit(w, v, e);
      const q = s && P(w, s.actor); if (q && !q.dead && !q.gone && q !== v) { const n = w.day - s.day; sin(q, s.id, v.id); hurt(w, q, 0.45, e.id); say(w, q, s.type === 'bluff' ? `Heard about ${v.name}, and remembered what ${he(q)} had said the third number meant.` : `Heard about ${v.name}. ${Cap(he(q))} had known for ${n === 1 ? 'a day' : `${n} days`} that ${D.name} ${D.wrong}.`, e.id, 5); }
      const n = d.warned; if (n) { const p = P(w, n.by), b = n.to !== undefined && P(w, n.to); d.warned = null; d.shown = 1;
        if (!p.dead && !p.gone && p !== v) { push(p, 'standing', 0.15, e.id); push(p, 'anger', 0.2, e.id); say(w, p, `Had said that ${D.name} was wrong. After ${v.name}, two people came separately to ask ${him(p)} how ${he(p)} had known.`, e.id, 4); delete p.once['workG' + k]; }
        if (b && !b.dead && !b.gone && b !== v) { hurt(w, b, 0.4, e.id); shift(b, p, 0.3); say(w, b, `Found ${p.name}'s warning in the log, and wrote ${v.name}'s name under it.`, e.id, 4); } } } },

  // Asked what it is for, nobody likes to say that they do not know.
  { kind: 'event', id: 'the-third-number', place: null, part: 'work', scope: 'city', cooldown: 8, chance: w => unsure(w).length ? 0.13 : 0,
    run: (w, r) => { const k = best(unsure(w), () => r()), D = DIALS[k], b = head(w, D.post), q = best(on(w, D.post).filter(q => q !== b), q => -q.t.age / 100 + 0.4 * eff(q, 'bold') + r() * 0.3), d = W(w).dials[k]; b.once.workBluff = 1;
      if (decide(r, [['admit', 0.1 + 0.45 * eff(b, 'scruple') + 0.4 * warm(b, q) + 0.15 * eff(b, 'bold')], ['bluff', 0.25 + 0.35 * b.t.ambition + 0.25 * b.s.fear + 0.1 * b.s.standing]]) === 'admit') { shift(q, b, 0.25); push(b, 'shame', 0.1, 'life'); push(b, 'hope', 0.08, 'life'); say(w, b, `Told ${q.name}, who had asked what the third number on ${D.slip} was for, that ${he(b)} had never known. ${Cap(he(b))} had been signing under it ${b.t.age > 28 ? 'for years' : 'all the same'}.`, null, 4); say(w, q, `Asked ${b.name} what the third number was for, and ${b.name} said ${he(b)} did not know either.`, null, 3); return; }
      const e = event(w, 'bluff', { actor: b.id, target: q.id, about: q.id, dial: k, label: `what ${b.name} said the third number meant`, did: () => `invented a meaning for the number on ${D.slip}` }); if (open(d)) { d.err = Math.min(0.6, d.err + 0.08); if (d.ev === null) d.ev = e.id; } push(b, 'fear', 0.1, e.id); push(b, 'craft', -0.12, e.id);
      say(w, b, `Told ${q.name}, who had asked what the third number on ${D.slip} was for, that it was ${D.third}. ${Cap(he(b))} had no idea what it was.`, e.id, 4); say(w, q, `Learned from ${b.name} what the third number on ${D.slip} meant, wrote it on a card, and set the machine by it.`, e.id, 3); } },

  // What only one person knew.
  { kind: 'reaction', id: 'last-keeper', on: '*', run: (w, e) => { if (!['arrest', 'death', 'escape'].includes(e.type)) return; const p = P(w, e.target ?? e.about); if (!p || (!p.dead && !p.held && !p.gone)) return;
    for (const k of KEYS) { const d = W(w).dials[k], D = DIALS[k]; if (d.keeper !== p.id) continue; d.keeper = null;
      const heir = p.workPupil !== undefined ? P(w, p.workPupil) : null; if (heir && heir.post === p.post && !heir.dead && !heir.held && !heir.gone && heir.t.grasp > 0.4) { d.keeper = heir.id; heir.once['workG' + k] = 1; push(heir, 'craft', 0.2, e.id); say(w, heir, `Came in early and did what ${p.name} had always done to ${D.name}. Nobody had asked ${him(heir)} to, and nobody else knew it needed doing.`, e.id, 5); continue; }
      const l = event(w, 'lastkeeper', { about: p.id, dial: k, causes: [e.id], label: `${p.name}'s absence` }); d.err = Math.min(0.6, d.err + 0.12); d.last = undefined; const f = best(on(w, D.post), q => q.skill);
      if (p.held && !p.dead) { push(p, 'strain', 0.15, l.id); say(w, p, `Asked the guard who was looking after ${D.name}. The guard wrote the question down.`, l.id, 4); }
      if (f) { push(f, 'strain', 0.12, l.id); say(w, f, `Found ${p.name}'s pencil marks beside ${D.name}, a correction for every day, and no word of what they were for. ${Cap(he(f))} followed the slip.`, l.id, 5); } } } },
  { kind: 'reaction', id: 'back-to-the-dial', on: 'release', run: (w, e) => { const p = P(w, e.about); if (p.dead) return; for (const k of KEYS) { const d = W(w).dials[k]; if (DIALS[k].post === p.post && p.once['workG' + k] && open(d) && d.ev === null && !d.warned && p.s.craft > 0.25) { d.keeper = p.id; say(w, p, `Went to ${DIALS[k].name} before going home, and put it right by hand.`, e.id, 4); return; } } } },
  { kind: 'sign', id: 'by-hand', when: (p, w) => !!w.work && KEYS.some(k => w.work.dials[k].keeper === p.id), text: () => 'comes to work before the others, and does not say why' },
  { kind: 'sign', id: 'asks-why', when: p => p.post && p.t.grasp > 0.6, text: () => 'takes things apart' },
];
