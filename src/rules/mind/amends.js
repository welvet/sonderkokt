import { P, push, say, event, attach, warm, eff, mind, vary, adult, here, home, close, he, his } from './_mind.js';
// Three days after doing harm a person has usually found a way to live with it.
export default [
  { kind: 'hook', id: 'live-with-it', phase: 'evening', each: (w, p) => { if (p.held) return; const m = mind(p);
    if ((p.did.steal || 0) >= 5 && p.t.scruple > 0.3 && !p.once.mind_habit) { p.once.mind_habit = w.day; attach(w, p, 'mind-light-fingers'); push(p, 'shame', -0.4, 'life'); say(w, p, `Sewed a second pocket into the lining of ${his(p)} coat.`, null, 3); }
    const s = (p.sins || []).find(s => !s.told && !s.mind && w.day - w.ev[s.ev].day >= 3 && w.ev[s.ev].type !== 'betrayal'); if (!s) return; s.mind = w.day;
    const v = P(w, s.victim), e = w.ev[s.ev], c = eff(p, 'scruple') + eff(p, 'compassion'); if (!v) return;
    if (c > 1.1 && m.owe === undefined) { const q = here(v) ? v : home(w, v).filter(q => q !== p)[0]; if (q) m.owe = { who: q.id, ev: e.id }; }
    else if (c < 0.75 && !p.once.mind_slander && here(v)) { warm(p, v, -0.35); push(p, 'shame', -0.6, e.id); push(v, 'repute', 0.1, e.id); push(v, 'standing', -0.08, e.id); const q = close(w, p, 0.25).find(q => adult(q) && q !== v);
      if (q) { p.once.mind_slander = 1; warm(q, v, -0.15); say(w, p, `Told ${q.name} that ${vary(p, [`${v.name} had always been a hoarder and a liar`, `${v.name} smelled, and always had`, `people like ${v.name} brought things on themselves`])}. ${p.name} was the one who had ${e.did(v.name)}.`, e.id, 3); } } } },

  // Paid back at night, unsigned. The one who finds it thanks the wrong person.
  { kind: 'action', id: 'mind-atone', place: 'their stairs', scene: 'give', cd: 2, can: (w, p) => { const o = mind(p).owe; return o && p.stash > 0.3 && here(P(w, o.who)) ? { q: P(w, o.who), o } : null; },
    terms: (w, p, { o }) => [[0.12], [0.9 * p.s.shame, 'shame'], [0.4 * eff(p, 'compassion')], [0.15, o.ev], [-0.35 * p.s.hunger], [-0.2 * p.s.fear]],
    do: (w, p, { q, o }) => { const n = Math.min(p.stash, 0.6); p.stash -= n; q.stash += n; const e = event(w, 'amends', { actor: p.id, target: q.id, about: q.id, causes: [o.ev], label: 'the bread left on the step', did: n => `left bread at ${n}'s door` });
      push(p, 'shame', -0.45, o.ev); push(q, 'hope', 0.15, e.id); o.n = (o.n || 0) + 1; const z = close(w, q, 0.25).find(x => x !== p && adult(x) && x.household !== q.household);
      if (z) warm(q, z, 0.15).owes++;
      if (o.n === 1) { say(w, p, `Left bread on ${q.name}'s step, knocked, and was round the corner before the door opened.`, e.id, 4); if (!q.once.mind_step) { q.once.mind_step = 1; say(w, q, z ? `Found bread on the step, and thanked ${z.name} for it. ${z.name} did not say it was someone else.` : `Found bread on the step, and no one there.`, e.id, 3); } }
      if (o.n >= 2 && p.s.shame < 0.3) mind(p).owe = undefined; } },
];
