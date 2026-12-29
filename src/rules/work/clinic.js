// The clinic sees who is dying and of what. There is never enough in the cabinet.
import { P, free, alive, he, him, his, Cap, call, event, say, push, eff, kin, learn, attach, has, witnesses } from '../../api.js';
import { W, on, head, warm, best, decide, isKin, sin, shift, bring, knows, mark, hurt, poss } from './_work.js';

const sick = w => free(w).filter(p => p.s.illness > 0.38).sort((a, b) => b.s.illness - a.s.illness);
const medic = w => head(w, 'clinic') || on(w, 'clinic')[0];
const nurseSees = (w, m, e, r, p = 0.25) => witnesses(w, m, e, r, p); // the other nurse, if she is there or finds the gap in the cabinet the next day
const treat = q => { push(q, 'illness', -0.6, 'life'); push(q, 'health', 0.08, 'life'); q.workHarm = null; };

export default [
  { kind: 'hook', id: 'cabinet', phase: 'morning', run: w => { const c = W(w); c.meds = Math.min(8, c.meds + 0.3); for (const p of w.people) if (p.post) p.skill ??= 0.3; } },

  { kind: 'event', id: 'round', place: 'clinic', scene: 'nurse', scope: 'city', chance: w => medic(w) && sick(w).length ? 0.75 : 0,
    run: (w, r) => {
      const c = W(w), m = medic(w), S = sick(w).filter(q => q !== m); if (!S.length) return;
      if (c.meds < 1) { // empty, sometimes because somebody emptied it
        const q = S.find(q => !q.workHarm); if (!q || !c.skim || w.day - c.skim.day > 8) return; const thief = P(w, w.ev[c.skim.ev].actor);
        const e = event(w, 'nodose', { target: q.id, about: q.id, source: c.skim.ev, causes: [c.skim.ev], label: 'the empty cabinet at the clinic', mine: 'being sent home without medicine' });
        push(q, 'illness', 0.12, e.id); push(q, 'fear', 0.15, e.id); mark(w, q, c.skim.ev);
        say(w, q, `Went to the clinic with a fever. The cabinet was open and empty.`, e.id, 3);
        if (m === thief) { sin(m, c.skim.ev, q.id); hurt(w, m, 0.4, e.id); say(w, m, `Told ${q.name} that there was no medicine. ${Cap(he(m))} had carried the last of it out under ${his(m)} own coat.`, c.skim.ev, 5); }
        else if (!m.once.workEmpty) { m.once.workEmpty = 1; push(m, 'strain', 0.12, e.id); say(w, m, `Counted the medicine twice. Doses were missing, and ${q.name} was waiting outside the door.`, e.id, 3); }
        return;
      }
      if (S.length === 1 || c.meds >= S.length + 1) { const q = S[0]; c.meds--; treat(q); shift(q, m, 0.08); say(w, q, `${m.name} gave ${him(q)} medicine for the fever.`, null, 1.5); return; }
      // One dose, more than one fever.
      const need = S[0], pull = q => q.s.illness * (0.35 + 0.55 * eff(m, 'compassion') + 0.35 * eff(m, 'scruple')) + 0.55 * warm(m, q) + (isKin(m, q) ? 0.35 : 0) + (q.stash > 1.5 ? 0.6 * Math.max(0, m.t.greed - eff(m, 'scruple') + 0.15) : 0) + (q.post === 'police' ? 0.3 * m.s.fear : 0) + (q.t.age < 14 ? 0.12 : 0);
      const got = best(S, pull), honest = got === need || need.s.illness - got.s.illness < 0.05, lost = got === need ? S[1] : need;
      const paid = !honest && got.stash > 1.5 && m.t.greed > eff(m, 'scruple') && warm(m, got) < 0.4; c.meds--; treat(got);
      if (paid) { const n = Math.min(1.5, got.stash); got.stash -= n; m.stash += n; }
      const e = event(w, 'triage', { actor: m.id, target: lost.id, about: lost.id, favoured: got.id, honest, offence: honest ? 0 : paid ? 0.55 : 0.35, label: `the dose that went to ${got.name}`, did: n => `given ${poss(n, lost)} dose to ${got.name}` });
      push(lost, 'illness', 0.12, e.id); push(lost, 'fear', 0.15, e.id); mark(w, lost, e.id); sin(m, e.id, lost.id); push(m, 'strain', 0.1, e.id);
      if (honest) { push(m, 'craft', 0.06, e.id); const n = m.did.workPick = (m.did.workPick || 0) + 1; say(w, m, n === 1 ? `Had one dose and two fevers. ${Cap(he(m))} gave it to ${call(w, m, got.id)}, and told ${call(w, m, lost.id)} the truth about it.` : n === 2 ? `Chose ${call(w, m, got.id)} this time. ${lost.name} asked how ${he(m)} decided, and ${he(m)} showed ${him(lost)} the thermometer.` : `Gave the dose to ${call(w, m, got.id)}, and wrote ${lost.name} on the other list. It had ${n} names on it.`, e.id, 4); say(w, lost, `${m.name} said there was one dose left, and that ${got.name} needed it more.`, e.id, 4);
        learn(w, lost, { ev: e.id, actor: m.id }); for (const q of alive(w)) if (isKin(q, lost) && q !== m && r() < 0.6) learn(w, q, { ev: e.id, actor: m.id }); }
      else { hurt(w, m, 0.35, e.id);
        say(w, m, `Had one dose, and ${lost.name} was the sicker. ${Cap(he(m))} gave it to ${call(w, m, got.id)}${paid ? ', who had brought bread' : warm(m, got) <= 0.4 && got.post === 'police' ? ', who wore a uniform' : ''}, and told ${lost.name} the cabinet was empty.`, e.id, 5);
        say(w, lost, `Was told at the clinic that the medicine had run out.`, e.id, 3);
        if (got.t.scruple > 0.55) { push(got, 'shame', 0.2, e.id); say(w, got, `Was given medicine at the clinic, and saw ${lost.name} leave with nothing.`, e.id, 3); learn(w, got, { ev: e.id, actor: m.id }); }
        nurseSees(w, m, e, r); }
    } },

  // A death goes back to the decision behind it, and to whoever made that decision.
  { kind: 'reaction', id: 'traced-back', on: 'death', run: (w, e) => {
    const v = P(w, e.target), h = v.workHarm; if (!h || w.day - h.day > 12 || !['illness', 'hunger', 'grief'].includes(e.how) || e.source != null) return;
    const src = w.ev[h.ev]; if (src.actor === undefined) return; const a = P(w, src.actor); e.source = src.id; e.causes = [...new Set([...e.causes, src.id])];
    if (!a.dead && !a.gone && a !== v) { hurt(w, a, src.honest ? 0.2 : 0.55, e.id); push(a, 'grief', 0.12 * a.t.compassion, e.id);
      say(w, a, { triage: src.honest ? `${v.name} died. The next crate of medicine was opened the same week.` : `${v.name} died. ${Cap(he(a))} wrote the time in the clinic book and left the line for treatment empty.`,
        spoiled: `${v.name} died of what had been in the pot. ${Cap(he(a))} scoured it again, though it was clean.`, theft: `${v.name} died waiting for the medicine that ${a.name} had taken.`,
        ladle: `${v.name} died. ${Cap(he(a))} kept laying out one bowl too many.`, dark: `${v.name} died, in block ${src.block}, in a coat. ${Cap(he(a))} had pulled the switch.`,
        misreading: `${v.name} died. ${Cap(he(a))} took out the printed slip and read it again, and it still said the same thing.` }[src.type] || `${v.name} died. ${a.name} knew where that had started.`, e.id, 5); }
    for (const q of alive(w)) { const t = q.ties[v.id]; if (!t || q === a || t.warmth < 0.3) continue;
      const m = q.mem.find(m => m.ev === e.id); if (!m) continue;
      if (knows(q, src.id)) { if (src.honest && q.t.compassion > 0.5) say(w, q, `Knew who had made the choice at the clinic, and went on greeting ${him(a)} in the street.`, src.id, 4); else bring(w, q, src.id, src.actor); }
      else if (kin(t) && !src.honest && (q.t.bold > 0.35 || q.t.volatile > 0.7) && q.goal?.kind !== 'avenge') { m.blamed = 'unknown'; q.goal = { kind: 'truth', ev: e.id, for: v.id }; say(w, q, `Was told nothing could have been done for ${v.name}. ${Cap(he(q))} did not think that was true.`, e.id, 4); } }
  } },

  // The doctor signs for every death, and some causes are not allowed.
  { kind: 'reaction', id: 'certify', on: 'death', run: (w, e, r) => {
    const d = head(w, 'clinic'), v = P(w, e.target); if (!d || !['hunger', 'cell'].includes(e.how)) return;
    const word = e.how === 'cell' ? 'injuries' : 'hunger', fam = alive(w).filter(q => isKin(q, v) && q !== d);
    if (decide(r, [['lie', 0.2 + 0.5 * d.s.fear + 0.35 * d.t.conform + 0.15 * d.s.belief], ['truth', 0.05 + 0.6 * eff(d, 'scruple') + 0.35 * eff(d, 'bold') + 0.3 * d.s.grievance]]) === 'truth') {
      const c = event(w, 'certificate', { actor: d.id, target: v.id, about: v.id, honest: true, offence: 0.3, causes: [e.id], pub: true, label: `the word on ${v.name}'s certificate`, did: () => `written "${word}" on a death certificate` });
      push(d, 'file', 0.3, c.id); push(d, 'standing', 0.12, c.id); push(d, 'craft', 0.1, c.id); say(w, d, `Wrote "${word}" on ${v.name}'s certificate.${d.did.workTrue ? '' : ' There was a list of words that were not to be used, and it was on the list.'}`, c.id, d.did.workTrue ? 3 : 5); d.did.workTrue = 1;
      for (const q of fam) { push(q, 'blame', 0.12, c.id); push(q, 'grievance', 0.15, c.id); shift(q, d, 0.2); say(w, q, `Read the certificate. ${d.name} had written "${word}", and signed it.`, c.id, 4); } }
    else { const c = event(w, 'certificate', { actor: d.id, target: v.id, about: v.id, offence: 0.3, causes: [e.id], label: `the certificate that said "heart"`, did: () => `lied about how ${v.name} had died` });
      sin(d, c.id, v.id); hurt(w, d, 0.4, c.id); const n = d.did.workLie = (d.did.workLie || 0) + 1; say(w, d, n === 1 ? `Wrote "heart failure" on ${v.name}'s certificate. ${v.name} had died of ${word}.` : `Wrote "heart failure" for ${v.name} too.`, c.id, n === 1 ? 5 : 3);
      for (const q of fam) { push(q, 'belief', -0.12, c.id); push(q, 'trust', -0.1, c.id); say(w, q, `The certificate said that ${v.name}'s heart had failed. ${Cap(he(q))} folded it and kept it.`, c.id, 4); if (r() < 0.35) learn(w, q, { ev: c.id, actor: d.id }); }
      nurseSees(w, d, c, r); }
  } },

  { kind: 'action', id: 'skim-medicine', place: 'clinic', cd: 6, can: (w, p) => { if (p.post !== 'clinic' || W(w).meds < 1) return null; const q = best(free(w).filter(q => q !== p && q.s.illness > 0.35 && (q.household === p.household || warm(p, q) > 0.5)), q => q.s.illness); return { q }; },
    terms: (w, p, { q }) => [[-0.12], [q ? 0.6 * warm(p, q) + 0.3 * q.s.illness : 0], [0.55 * p.t.greed], [0.35 * p.s.hunger, 'hunger'], [-0.55 * eff(p, 'scruple')], [-0.25 * p.s.fear], [-0.2 * p.s.craft]],
    do: (w, p, { q }, r, causes) => { const c = W(w), n = Math.min(q ? 1 : 3, Math.floor(c.meds)); c.meds -= n; const e = event(w, 'theft', { actor: p.id, offence: 0.5, causes, medicine: true, label: 'the missing medicine', did: () => 'taken medicine from the clinic' }); c.skim = { ev: e.id, day: w.day }; hurt(w, p, 0.35, e.id);
      if (q) { treat(q); say(w, p, `Took a dose home from the clinic for ${call(w, p, q.id)}, and entered it as broken.`, e.id, 4); } else { p.stash += 1.2 * n; say(w, p, `Sold ${n === 1 ? 'a dose' : n + ' doses'} from the clinic cabinet for bread.`, e.id, 4); }
      witnesses(w, p, e, r, 0.12); } },

  { kind: 'modifier', id: 'signed-off', label: 'the rest the doctor ordered', days: 5, push: { fatigue: -0.18, strain: -0.05 } },
  { kind: 'action', id: 'sick-note', place: 'clinic', meet: true, cd: 8, can: (w, p) => p.post === 'clinic' && p.rank ? best(['farm', 'workshop', 'power'].flatMap(k => on(w, k)).filter(q => q.s.fatigue > 0.38 && warm(p, q) > 0.2 && !q.once.workNote), q => q.s.fatigue + warm(p, q)) : null,
    terms: (w, p, q) => [[0.05], [0.35 * eff(p, 'compassion')], [0.4 * warm(p, q)], [0.25 * q.s.fatigue], [-0.3 * p.s.fear], [-0.25 * p.t.conform]],
    do: (w, p, q, r) => { const e = event(w, 'sicknote', { actor: p.id, target: q.id, about: q.id, offence: 0.15, label: `${q.name}'s sick note`, did: () => `signed ${q.name} off work without a fever` }); attach(w, q, 'signed-off', { cause: e.id }); q.once.workNote = 1; shift(q, p, 0.2); if (q.ties[p.id]) q.ties[p.id].owes++;
      say(w, p, `Wrote ${call(w, p, q.id)} a note for a lung infection ${he(q)} did not have.`, e.id, 3); say(w, q, `${p.name} signed ${him(q)} off work and told ${him(q)} to sleep.`, e.id, 3);
      const m = best(on(w, q.post).filter(x => x !== q && !x.rank), x => x.skill - warm(q, x) + r() * 0.3); if (m) { push(m, 'fatigue', 0.3, e.id); push(m, 'anger', 0.12, e.id); say(w, m, `Worked ${q.name}'s shift on top of ${his(m)} own. That evening ${he(m)} saw ${q.name} carrying water, quite well.`, e.id, 3); learn(w, m, { ev: e.id, actor: p.id }); shift(m, q, -0.2); } } },

  { kind: 'sign', id: 'cabinet-key', when: p => p.post === 'clinic' && p.sins?.length && p.s.shame > 0.3, text: p => `keeps the key to the medicine cabinet on a string round ${his(p)} neck` },
];
