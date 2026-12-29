// The police know every name in the file. Some of the names are neighbours.
import { P, free, he, him, his, Cap, call, event, say, push, eff, tie, learn, deed, canBe, witnesses } from '../../api.js';
import { on, warm, best, decide, isKin, sin, shift, hurt, adult, knows, poss } from './_work.js';
const waiting = w => w.people.find(p => p.held && !p.dead && adult(p) && w.day > p.held.since && p.held.workAsked === undefined);

export default [
  { kind: 'reaction', id: 'at-the-door', on: 'arrest', run: (w, e, r) => {
    const v = P(w, e.target), g = best(on(w, 'police').filter(x => x !== v && warm(x, v) > 0.25), x => warm(x, v)); if (!g) return;
    if (decide(r, [['go', 0.45 + 0.3 * g.t.conform + 0.35 * g.s.fear], ['refuse', 0.1 + 0.45 * eff(g, 'bold') + 0.3 * warm(g, v) + 0.2 * eff(g, 'compassion')]]) === 'go') {
      const d = event(w, 'doorstep', { actor: g.id, target: v.id, about: v.id, causes: [e.id], label: `the night ${g.name} came to the door in uniform`, did: n => `come in uniform to take ${n ?? v.name} away` });
      for (const x of g.diary) if (x.ev === e.id && x.weight > 1 && x.text.endsWith('was taken by the police.')) x.weight = 1; // he was there
      hurt(w, g, 0.45, d.id); shift(v, g, -0.55); sin(g, d.id, v.id); push(v, 'anger', 0.2, d.id);
      const again = (g.workDoors ??= {})[v.id]; g.workDoors[v.id] = 1; say(w, g, again ? `Was sent for ${call(w, g, v.id)} again. ${v.name} already had a coat on.` : `Was sent to bring in ${call(w, g, v.id)}. ${Cap(he(g))} knocked, and read out ${his(v)} full name.`, d.id, 5); say(w, v, again ? `Heard ${call(w, v, g.id)} on the stairs, and put on a coat.` : `${Cap(call(w, v, g.id))} was the one who came to the door, in uniform.`, d.id, 4);
      for (const q of free(w)) if (q.household === v.household && q !== g) { q.knows.push({ ev: d.id, actor: g.id, day: w.day, from: null }); shift(q, g, -0.35); } }
    else { const d = event(w, 'refusal', { actor: g.id, target: v.id, about: v.id, offence: 0.35, causes: [e.id], label: `${g.name}'s refusal`, did: () => 'refused to make an arrest' }); push(g, 'file', 0.35, d.id); push(g, 'standing', 0.12, d.id); push(g, 'efficacy', 0.08, d.id); shift(v, g, 0.2);
      say(w, g, `Was told to bring in ${call(w, g, v.id)} and handed the sheet back. Someone else went.`, d.id, 5); }
  } },

  // A prisoner is worth one more name.
  { kind: 'event', id: 'night-questions', place: 'cells', scene: 'question', doing: 'guard', bring: 'event', scope: 'city', chance: w => on(w, 'police').length && waiting(w) ? 0.35 : 0,
    run: (w, r) => {
      const v = waiting(w); v.held.workAsked = 1;
      const g = best(on(w, 'police').filter(x => canBe(w, x, 'cells')), x => Math.abs(warm(x, v)) + (x.rank ? 0.15 : 0) + r() * 0.4); if (!g) return; const t = warm(g, v);
      const act = decide(r, [['press', 0.25 + 0.4 * g.t.ambition + 0.2 * g.s.belief - 0.45 * eff(g, 'compassion') - 0.7 * t], ['bread', 0.05 + 0.5 * eff(g, 'compassion') + 0.6 * t - 0.25 * g.s.fear], ['nothing', 0.33]]);
      if (act === 'bread') { const e = event(w, 'cellmercy', { actor: g.id, target: v.id, about: v.id, offence: 0.35, causes: [v.held.ev], label: `the bread ${g.name} passed through the hatch`, did: n => `carried bread to ${n ?? v.name} in the cells` }); push(v, 'hunger', -0.3, e.id); push(v, 'hope', 0.25, e.id); const u = tie(v, g.id); u.warmth = Math.min(1, u.warmth + 0.45); u.owes++;
        const k = free(w).find(q => isKin(q, v) && adult(q) && q !== g); say(w, g, `Passed bread through the hatch to ${call(w, g, v.id)}${k ? ` and carried a note back to ${k.name}` : ''}.`, e.id, 4); say(w, v, `${Cap(call(w, v, g.id))} pushed half a loaf through the hatch and said nothing.`, e.id, 4); if (k) { push(k, 'hope', 0.25, e.id); push(k, 'grief', -0.12, e.id); shift(k, g, 0.3); say(w, k, `${g.name} brought ${him(k)} three lines in ${v.name}'s handwriting.`, e.id, 4); }
        witnesses(w, g, e, r, 0.2); return; }
      if (act === 'nothing') { if (Math.abs(t) > 0.25) say(w, g, `Walked past ${call(w, g, v.id)}'s cell twice on the night round, and did not stop.`, v.held.ev, 3); return; }
      const e = event(w, 'questioning', { actor: g.id, target: v.id, about: v.id, causes: [v.held.ev], label: `the questioning of ${v.name}`, mine: 'the questioning', fate: 'was beaten in the cells', did: n => `beaten ${n ?? v.name} in the cells` });
      push(v, 'health', -0.12, e.id); push(v, 'fear', 0.25, e.id); push(v, 'anger', 0.25, e.id); tie(v, g.id).warmth = -0.8; v.knows.push({ ev: e.id, actor: g.id, day: w.day, from: null }); v.workBeaten = { by: g.id, ev: e.id }; sin(g, e.id, v.id); hurt(w, g, 0.3, e.id);
      const known = best(v.knows.map(k => ({ e: w.ev[k.ev], q: P(w, k.actor) })).filter(o => o.e.offence && o.e.did && !deed(w, v, o.e).includes('undefined') && !o.q.dead && !o.q.gone && !o.q.held && o.q.post !== 'police'), o => o.e.offence - warm(v, o.q));
      if (decide(r, [['name', 0.35 + 0.4 * v.s.fear + 0.15 * v.t.conform + 0.2 * v.s.hunger], ['hold', 0.15 + 0.6 * eff(v, 'bold') + 0.25 * v.t.scruple + (known && warm(v, known.q) > 0.4 ? 0.2 : 0)]]) === 'hold') {
        push(v, 'standing', 0.15, e.id); push(v, 'efficacy', 0.05, e.id); say(w, v, `${g.name} asked ${him(v)} all night, with ${his(g)} fists, for the name of anybody else who had broken a rule. ${Cap(he(v))} did not give one.`, e.id, 5); say(w, g, `Questioned ${call(w, g, v.id)} until morning and got nothing.`, e.id, 4); return; }
      // A true name if there is one that can be spared, otherwise the name the guard seems to want.
      const real = known && warm(v, known.q) < 0.5 ? known : null, want = real ? real.q : best(free(w).filter(q => adult(q) && q !== v && q !== g && q.post !== 'police' && !isKin(v, q)), q => -warm(g, q) - 0.7 * warm(v, q) + 0.3 * q.s.repute + r() * 0.3); if (!want) return;
      const f = event(w, 'inform', { actor: v.id, target: want.id, about: want.id, ...(real ? { source: real.e.id } : {}), invented: !real, causes: [e.id], label: `the name ${v.name} gave in the cells`, did: n => `given ${poss(n, want)} name to the police in the cells` });
      push(want, 'file', real ? 0.5 : 0.4, f.id); sin(v, f.id, want.id); push(v, 'shame', 0.5, f.id); g.knows.push({ ev: f.id, actor: v.id, day: w.day, from: null });
      say(w, v, `${g.name} wanted the name of somebody guilty by morning. ${real ? `${Cap(he(v))} gave ${want.name}'s, for having ${deed(w, v, real.e)}.` : `${want.name}'s was the first that came to ${him(v)}. ${want.name} had done nothing.`}`, f.id, 5); say(w, g, `Got a name out of ${call(w, g, v.id)}: ${want.name}.${!real && warm(g, want) < -0.2 ? ` ${Cap(he(g))} had put the question so that it could be no one else.` : ''}`, f.id, 4);
    } },

  { kind: 'reaction', id: 'marks', on: 'release', run: (w, e) => { const v = P(w, e.about), b = v.workBeaten; if (!b || v.dead) return; v.workBeaten = null; const g = P(w, b.by);
    for (const q of free(w)) if (isKin(q, v) && adult(q) && q !== g) { say(w, q, `Saw ${v.name}'s back when ${he(v)} washed. ${Cap(he(v))} said ${g.name}'s name once.`, b.ev, 4); learn(w, q, { ev: b.ev, actor: g.id }, v.id); tie(q, g.id); shift(q, g, -0.6); push(q, 'anger', 0.3, b.ev); push(q, 'grievance', 0.1, b.ev); }
    if (!g.dead && (eff(v, 'bold') > 0.5 || v.t.volatile > 0.8)) v.goal = { kind: 'avenge', who: g.id, for: v.id, ev: b.ev }; } },

  // The one thing everybody wants to know is written down, and a guard can read it.
  { kind: 'action', id: 'open-file', place: 'police', meet: true, cd: 4, can: (w, p) => { if (p.post !== 'police') return null; const o = free(w).filter(q => q !== p && q.goal?.kind === 'truth').map(q => { const a = w.ev[q.goal.ev], s = a?.source != null ? w.ev[a.source] : null; return s?.type === 'inform' && s.actor !== q.id && s.actor !== p.id && !knows(q, s.id) ? { q, s } : null; }).filter(o => o && (warm(p, o.q) > 0.2 || (o.q.stash > 1 && p.t.greed > 0.5))); return best(o, o => warm(p, o.q) + 0.1 * o.q.stash); },
    terms: (w, p, { q }) => [[0.05], [0.5 * Math.max(0, warm(p, q))], [0.3 * eff(p, 'compassion')], [q.stash > 1 ? 0.45 * p.t.greed : 0], [0.3 * p.s.shame, 'shame'], [-0.35 * p.s.fear], [-0.25 * p.t.conform]],
    do: (w, p, { q, s }) => { const pays = warm(p, q) < 0.3 && q.stash > 1, e = event(w, 'leak', { actor: p.id, target: q.id, source: s.id, offence: 0.5, label: `what ${p.name} read out of the file`, did: () => 'read a police file aloud to someone it named' }); if (pays) { q.stash -= 1; p.stash += 1; }
      say(w, p, `Told ${call(w, p, q.id)} what was written on the first page of the file, and whose signature was under it.${pays ? ` ${Cap(he(p))} took a loaf for it.` : ''}`, e.id, 4); learn(w, q, { ev: s.id, actor: s.actor }, p.id); q.knows.push({ ev: e.id, actor: p.id, day: w.day, from: null }); if (!pays) shift(q, p, 0.25); } },
];
