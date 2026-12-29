import { P, he, his, him, Cap, call, say, event, push, eff, kin, arrest, release, loose, here, adult, warm, near, best, open, threads, shut, bump, home, days, owe, faith, kept, broke, wed } from './_t.js';
// What the police do to the promises between people.
const small = (w, v) => best(w.people.filter(q => loose(q) && q !== v && q.household === v.household && kin(v.ties[q.id] || {}) && (q.t.age < 14 || q.t.age > 68)), q => -Math.abs(q.t.age - 9));
export default [
  { kind: 'reaction', id: 'word-from-cells', on: 'arrest', run: (w, e, r) => { if (e.target === undefined) return; const v = P(w, e.target); if (!v.held || !adult(v)) return; const kid = small(w, v);
    if (kid) { const c = best(near(w, v, (q, t) => adult(q) && q.household !== v.household && t.warmth > 0.3), ({ q, t }) => t.trust + t.warmth);
      if (c && !threads(w, 'ward', t => t.b === v.id).length) { open(w, 'ward', c.q, v, 99, { ev: e.id, who: kid.id, yes: 0, no: 0 }); say(w, v, `Got word out to ${call(w, v, c.q.id)}: look after ${kid.name}.`, e.id, 3); say(w, c.q, `Had a message from the cells. ${v.name} asked ${him(c.q)} to look after ${kid.name}.`, e.id, 3); } }
    // Someone has to tell the child.
    const young = kid && kid.t.age < 14 ? kid : null, g = young && best(home(w, v).filter(q => adult(q) && kin(q.ties[young.id] || {})), q => warm(q, young)); if (!g || threads(w, 'story', t => t.b === young.id).length) return;
    const who = call(w, young, v.id).replace(/^\S+ /, ''); 
    if (0.6 * eff(g, 'scruple') + 0.3 * eff(g, 'bold') - 0.4 * eff(g, 'compassion') + 0.2 * r() > 0.27) { say(w, g, `Told ${young.name} where ${v.name} was. ${young.name} asked whether they gave you supper there.`, e.id, 3); bump(young, g, 0.1, 0.2); push(young, 'fear', 0.15, e.id); }
    else { open(w, 'story', g, young, 3 + Math.floor(r() * 4), { ev: e.id, v: v.id }); say(w, g, `Told ${young.name} that ${v.name} had been sent to work at the far pump.`, e.id, 3); say(w, young, `Was told that ${his(young)} ${who} had gone to work at the far pump.`, e.id, 3); } } },

  { kind: 'hook', id: 'story-ends', phase: 'evening', run: (w, r) => { for (const t of threads(w, 'story')) { const g = P(w, t.a), c = P(w, t.b), v = P(w, t.v); if (!loose(c)) continue;
    if (here(v) && !v.held) { shut(t, 'home'); say(w, c, `Asked ${v.name} what the far pump was like. ${v.name} looked at ${g.name} and said it was loud.`, t.ev, 4); if (loose(v)) say(w, v, `${c.name} asked about the far pump. It took ${him(v)} a moment to understand what ${c.name} had been told.`, t.ev, 4); continue; }
    if (!v.dead && w.day < t.due) continue; shut(t, 'known'); push(c, v.dead ? 'grief' : 'anger', 0.3, t.ev); push(c, 'solitude', 0.2, t.ev); bump(c, g, -0.2, -0.45);
    say(w, c, `Learned at school that there was no far pump.`, t.ev, 4); if (here(g)) { say(w, g, `${c.name} came home from school and asked how to spell "prisoner".`, t.ev, 4); push(g, 'shame', 0.25, t.ev); } } } },

  { kind: 'hook', id: 'ward', phase: 'night', run: (w, r) => { for (const t of threads(w, 'ward')) { const c = P(w, t.a), v = P(w, t.b), kid = P(w, t.who); if (!here(kid) || !here(c)) { shut(t, 'lost'); continue; } if (!loose(c) || (w.day - t.day) % 2 === 0) continue;
    if (faith(c, v, 0.5 * c.s.hunger + 0.15 * c.s.fear) + 0.2 * eff(c, 'compassion') + 0.15 * r() > 0.36) { t.yes++; const x = Math.min(c.stash, 0.4); c.stash -= x; push(kid, 'hunger', -0.35, t.ev); if (x < 0.3) push(c, 'hunger', 0.15, t.ev); bump(kid, c, 0.12, 0.1); bump(c, kid, 0.1); if (t.yes === 1) { say(w, c, `Took supper up to ${kid.name}, as ${v.name} had asked${x < 0.3 ? `. It was ${his(c)} own` : ''}.`, t.ev, 3); say(w, kid, `${c.name} came up with supper and stayed until it was eaten.`, t.ev, 2); } }
    else { t.no++; if (t.no === 2) { push(c, 'shame', 0.15 + 0.2 * c.t.scruple, t.ev); say(w, c, `Had not been up to see ${kid.name} again. The lamp there was lit, so someone must have been.`, t.ev, 3); } }
    if (t.orphan && t.yes === 5) { shut(t, 'kin'); c.goal = { kind: 'protect', who: kid.id }; say(w, c, `Moved ${kid.name}'s mattress next to the stove.`, t.ev, 4); }
  } } },

  { kind: 'reaction', id: 'home-again', on: 'release', run: (w, e) => { if (e.about === undefined) return; const v = P(w, e.about); if (!here(v)) return;
    for (const t of threads(w, 'ward', t => t.b === v.id)) { const c = P(w, t.a), kid = P(w, t.who), n = w.day - t.day; shut(t, 'reckoned'); if (!here(c) || !here(kid) || n < 2 || t.yes + t.no === 0) continue;
      if (t.yes >= t.no) { kept(c, v, t.ev); owe(v, c, 0.4, t.ev); say(w, v, `${kid.name} had been fed all ${days(n)}, and talked of nothing but ${c.name}.`, e.id, 4); say(w, c, `${v.name} came to the door, back from the cells, and could not find how to say it.`, e.id, 3); }
      else { const b = broke(w, c, v, t.ev, `the message ${c.name} did not answer`); if (kid.s.hunger > 0.3) push(v, 'anger', 0.25, b.id); open(w, 'slight', c, v, 99, { ev: b.id }); say(w, v, `Asked ${kid.name} how often ${c.name} had come. ${kid.name} held up ${t.yes ? `${t.yes === 1 ? 'one finger' : 'a few fingers'}` : 'a closed hand'}.`, b.id, 4); say(w, c, `${v.name} was back from the cells and did not return ${his(c)} greeting.`, b.id, 4); } }
    for (const t of threads(w, 'stead', t => t.b === v.id)) { const q = P(w, t.a); shut(t, 'back'); if (loose(q)) { say(w, q, `Waited at the gate from before light until they let ${call(w, q, v.id)} out.`, e.id, 4); say(w, v, `${Cap(call(w, v, q.id))} was at the gate, in ${his(v)} coat.`, e.id, 4); bump(q, v, 0.3, 0.3); } }
    for (const t of threads(w, 'affair', t => t.a === v.id || t.b === v.id)) { const o = P(w, t.a === v.id ? t.b : t.a), s = P(w, t.s); if (loose(o) && here(s)) { say(w, o, `Saw ${v.name} come out of the gate from across the street. ${t.a === v.id ? `${s.name} had brought a coat.` : 'Kept walking.'}`, e.id, 4); } } } },

  { kind: 'reaction', id: 'ward-orphaned', on: 'death', run: (w, e) => { if (e.target === undefined) return; for (const t of threads(w, 'ward', t => t.b === e.target)) { const c = P(w, t.a), kid = P(w, t.who); if (!here(c) || !here(kid)) continue; t.orphan = 1; t.yes = Math.min(t.yes, 3); say(w, c, `${P(w, t.b).name} would not be coming back for ${kid.name}. No one had said how long the promise was for.`, e.id, 4); push(c, 'strain', 0.2, e.id); }
    for (const t of threads(w, 'stead', t => t.b === e.target)) { const q = P(w, t.a), v = P(w, t.b); shut(t, 'dead'); if (here(q)) { push(q, 'shame', 0.6, e.id); push(q, 'grief', 0.4, e.id); say(w, q, `${v.name} had died in ${his(q)} place.`, e.id, 5); } } } },

  // Take me instead.
  { kind: 'action', id: 'stand-in', place: 'police', cd: 40, can: (w, p) => { if (!adult(p) || p.did['stand-in']) return null; return best(Object.entries(p.ties).map(([id, t]) => ({ q: P(w, id), t })).filter(({ q, t }) => here(q) && q.held && w.day - q.held.since >= 1 && kin(t) && t.warmth > 0.6), ({ t }) => t.warmth); },
    terms: (w, p, { q, t }) => [[-0.62], [0.4 * t.warmth], [0.35 * eff(p, 'compassion')], [0.25 * eff(p, 'bold')], [0.2 * p.s.grief, 'grief'], [t.kind === 'child' ? 0.2 : 0], [0.15 * p.t.constancy], [-0.35 * p.s.fear]],
    do: (w, p, { q }, r, causes) => { const e = event(w, 'standin', { actor: p.id, target: q.id, causes, label: `what ${p.name} did for ${q.name}`, did: n => `taken ${n === q.name ? `${n}'s` : 'the prisoner\'s'} place` });
      say(w, p, `Went to the police and said it had been ${him(p)}, not ${call(w, p, q.id)}.`, e.id, 5); release(w, q, e.id); say(w, q, `Was let out by the door that ${call(w, q, p.id)} had gone in by.`, e.id, 5); push(q, 'shame', 0.4, e.id); push(q, 'file', -0.4, e.id); owe(q, p, 0.6, e.id); bump(q, p, 0.2, 0.3); arrest(w, p); open(w, 'stead', q, p, 99, { ev: e.id }); } },

  // A lie told to the police is a debt like any other.
  { kind: 'reaction', id: 'covered', on: 'shield', run: (w, e) => { if (e.target === undefined) return; const q = P(w, e.target), p = P(w, e.actor); if (here(q) && here(p) && !(w.bonds || []).some(t => t.k === 'cover' && t.a === q.id && t.b === p.id)) { open(w, 'cover', q, p, 3, { ev: e.id }); owe(q, p, 0.4, e.id); } } },
  { kind: 'action', id: 'call-in', cd: 9, can: (w, p) => { if (p.s.file < 0.38) return null; const t = threads(w, 'cover', t => t.b === p.id && w.day >= t.due && loose(P(w, t.a)))[0]; return t ? { t, q: P(w, t.a) } : null; },
    terms: (w, p, { t }) => [[0.1], [0.7 * p.s.file, 'file'], [0.2 * p.s.fear, 'fear'], [-0.2 * p.t.unbending], [0.1, t.ev]],
    do: (w, p, { q, t }, r, causes) => { shut(t, 'called'); for (const x of threads(w, 'cover', x => x.a === p.id && x.b === q.id)) shut(x, 'even'); const ago = w.ev[t.ev].day;
      if (faith(q, p, 0.35 * q.s.fear + 0.25 * q.s.file) + 0.2 * r() > 0.33) { const e = event(w, 'shield', { actor: q.id, about: p.id, target: undefined, offence: 0.4, causes: [t.ev], label: `the lie ${q.name} told in return`, did: () => `lied to the police for ${p.name}` }); push(p, 'file', -0.45, e.id); push(q, 'file', 0.2, e.id); push(q, 'fear', 0.2, e.id); push(q, 'beholden', -0.5, e.id); kept(q, p, e.id); bump(q, p, 0.1);
        say(w, p, `Reminded ${call(w, p, q.id)} of day ${ago}. ${q.name} put on a coat and went to say ${he(p)} had been there all evening.`, e.id, 4); say(w, q, `${Cap(call(w, q, p.id))} had lied for ${him(q)} on day ${ago}, and now needed the same. ${Cap(he(q))} told the police they had been playing cards.`, e.id, 4); }
      else { const e = broke(w, q, p, t.ev, `what ${q.name} would not say`); push(p, 'fear', 0.2, e.id); push(p, 'solitude', 0.15, e.id); open(w, 'slight', q, p, 99, { ev: e.id });
        say(w, p, `Asked ${call(w, p, q.id)} to do what ${he(p)} had done for ${him(q)} on day ${ago}. ${q.name} said ${he(q)} could not remember that evening.`, e.id, 4); say(w, q, `${Cap(call(w, q, p.id))} came to ask for the favour back. ${Cap(he(q))} said ${he(q)} could not remember that evening.`, e.id, 4); } } },
];
