import { P, he, his, Cap, event, say, push, learn, pick, kin, phrase, causeIds } from '../../api.js';
// Buried pasts. init: does it suit them, and with what data. wake: day 1. daily: every night.
export default [
  { kind: 'past', id: 'rebel', init: (w, p) => p.t.age > 35 ? {} : null,
    daily: (w, p) => { if (p.s.grievance > 0.3 && !p.once.rebel) { p.once.rebel = 1; const src = causeIds(p, 'grievance', 1)[0], y = phrase(w, p, 'grievance'); push(p, 'militancy', 0.4, src ?? 'grievance'); push(p, 'efficacy', 0.25, 'life'); say(w, p, `Took down the box from the last uprising${y ? `, after ${y}` : ''}. ${Cap(he(p))} had told everyone it was burned.`, src ?? null, 5); } } },
  { kind: 'past', id: 'famine', init: (w, p) => p.t.age >= 32 ? {} : null }, // the kernel's meal step reads this one
  { kind: 'past', id: 'wasting', init: () => ({}),
    daily: (w, p) => { push(p, 'health', -0.022, 'wasting'); if (w.day === 3) { const e = event(w, 'cough', { actor: p.id, about: p.id, label: `the blood ${p.name} coughed`, mine: 'the blood on the cloth', did: () => 'coughed blood' }); p.past.cough = e.id; say(w, p, `Coughed blood into a cloth and burned the cloth. Told no one.`, e.id, 4); }
      if (p.s.health < 0.42 && !p.once.waste) { p.once.waste = 1; push(p, 'fear', -0.5, 'wasting'); push(p, 'efficacy', 0.2, 'wasting'); say(w, p, `Understood there was not much time, and was surprised to find ${he(p)} was not afraid of anyone now.`, p.past.cough ?? null, 4); } } },
  { kind: 'past', id: 'betrayer', init: (w, p, r) => { const v = p.t.age < 28 ? null : pick(r, w.people.filter(q => q.t.age > 28 && p.ties[q.id]?.warmth > 0.2 && !kin(p.ties[q.id])).concat(null)); if (!v) return null; p.s.shame = 0.4; return { who: v.id }; },
    wake: (w, p) => { const v = P(w, p.past.who), e = event(w, 'betrayal', { actor: p.id, target: v.id, about: v.id, label: `what was done to ${v.name} years ago`, did: n => `given ${n} to the police, years ago` }); p.sins = [{ ev: e.id, victim: v.id }]; say(w, p, `Still ate at ${v.name}'s table. ${v.name} had never learned who gave the police ${his(v)} name, years ago. It had been ${p.name}.`, e.id, 4); } },
  { kind: 'past', id: 'papers', init: (w, p) => p.t.age >= 30 ? {} : null,
    wake: (w, p) => { const s = p.sex === 'f' ? "woman's" : "man's", e = event(w, 'papers', { actor: p.id, offence: 0.7, label: 'the false papers', did: () => `lived under a dead ${s} name` }); p.past.ev = e.id; say(w, p, `Lived, as ${he(p)} had for eleven years, under a dead ${s} name.`, e.id, 4);
      const k = Object.entries(p.ties).filter(([id, t]) => t.warmth > 0.2 && P(w, id).t.age > 16).sort((a, b) => b[1].trust - a[1].trust)[0]; if (k) learn(w, P(w, k[0]), { ev: e.id, actor: p.id }); },
    daily: (w, p) => { if (p.s.file > 0.2) push(p, 'fear', 0.15, p.past.ev); } },
  { kind: 'past', id: 'parent', init: (w, p) => { const c = w.people.find(q => p.t.age - q.t.age > 17 && p.t.age - q.t.age < 32 && !p.ties[q.id] && q.household !== p.household); if (!c) return null; p.ties[c.id] = { kind: 'secret child', warmth: 0.9, trust: 0.4, owes: 0 }; return { who: c.id }; } },
];
