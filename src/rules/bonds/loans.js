import { P, he, his, him, Cap, call, say, event, push, eff, loose, here, adult, warm, near, best, open, threads, shut, bump, home, mouths, need, days, owe, faith, kept, broke, closest, meet } from './_t.js';
// Bread between two houses. A loan has a day. A refusal has none, but it is not forgotten.
const pantry = (w, p) => p.stash + home(w, p).reduce((s, q) => s + q.stash, 0);
const take = (w, p, n) => { for (const q of [p, ...home(w, p)]) { const x = Math.min(q.stash, n); q.stash -= x; n -= x; } return n; };
const hungriest = (w, p) => best(mouths(w, p), q => q.s.hunger);

function pay(w, a, b, t, r) {
  const short = take(w, a, t.n) > 0.3, kid = hungriest(w, a), what = t.heir ? `the bread ${P(w, t.heir).name} had borrowed` : `the bread ${he(a)} owed`; shut(t, 'paid');
  if (!short) { b.stash += t.n; say(w, a, `Brought ${call(w, a, b.id)} ${what}${t.late ? ', late, and did not stay' : ''}.`, t.ev, 2); say(w, b, `${Cap(call(w, b, a.id))} brought back the bread${t.late ? ', late' : ' on the promised day'}.`, t.ev, 2); kept(a, b, t.ev); push(a, 'beholden', -0.4, t.ev); return; }
  if (eff(b, 'compassion') + 0.4 * warm(b, a) - 0.6 * b.s.hunger - 0.3 * b.t.greed + 0.2 * r() > 0.5) {
    say(w, a, `Brought ${call(w, a, b.id)} ${what}. It was that day's ration${kid ? `, and ${kid.name}'s` : ''}. ${b.name} pushed it back across the table.`, t.ev, 4); say(w, b, `${Cap(call(w, b, a.id))} came to pay ${his(a)} debt with that day's ration. ${Cap(he(b))} would not take it.`, t.ev, 4);
    kept(a, b, t.ev); bump(a, b, 0.15, 0.1); owe(a, b, 0.35, t.ev); return; }
  b.stash += t.n; push(a, 'hunger', 0.25, t.ev); if (kid) push(kid, 'hunger', 0.2, t.ev);
  say(w, a, `Brought ${call(w, a, b.id)} ${what}. There was no other bread in the house${kid ? `, and ${kid.name} watched it go` : ''}.`, t.ev, 4); say(w, b, `${Cap(call(w, b, a.id))} paid ${his(a)} debt with the day's ration. ${Cap(he(b))} took it.`, t.ev, 3);
  kept(a, b, t.ev); push(a, 'beholden', -0.4, t.ev); if (kid) push(b, 'shame', 0.2 * b.t.compassion, t.ev);
}

export default [
  { kind: 'action', id: 'borrow', cd: 4,
    can: (w, p) => { if (!adult(p) || pantry(w, p) > 0.6 || Math.max(p.s.hunger, need(w, p)) < 0.3 || threads(w, 'loan', t => t.a === p.id).length) return null;
      return best(near(w, p, (q, t) => adult(q) && t.warmth > 0.1 && q.household !== p.household && q.stash > 0.7 && !threads(w, 'slight', s => s.bread && s.a === q.id && s.b === p.id).length && !(w.bonds || []).some(x => x.k === 'loan' && x.a === p.id && x.b === q.id && x.due > w.day - 5)), ({ q, t }) => t.warmth + 0.2 * q.stash); },
    terms: (w, p, { t }) => [[0.08], [0.45 * p.s.hunger, 'hunger'], [0.4 * need(w, p) * eff(p, 'compassion'), 'hunger'], [0.2 * t.warmth], [-0.35 * p.t.unbending], [-0.2 * p.s.beholden]],
    do: (w, p, { q }, r, causes) => {
      const old = threads(w, 'slight', s => s.bread && s.a === p.id && s.b === q.id)[0];
      const yes = 0.35 * warm(q, p) + 0.35 * eff(q, 'compassion') + 0.45 * p.s.credit - 0.35 * q.t.greed - 0.45 * Math.max(q.s.hunger, need(w, q)) - (old ? 0.4 * (1 - eff(q, 'compassion')) + 0.1 : 0) + 0.15 * r() > 0.28;
      const kid = hungriest(w, p), forWhom = kid && kid.s.hunger > p.s.hunger - 0.1 ? ` for ${kid.name}` : '';
      if (yes) { const n = Math.min(1.3, 0.7 * q.stash), d = Math.min(5 + Math.floor(r() * 6), Math.max(2, 28 - w.day)); q.stash -= n; p.stash += n;
        const e = event(w, 'loan', { actor: q.id, target: p.id, causes, label: `the bread ${p.name} borrowed`, did: v => `lent ${v} bread`, claims: [{ by: p.id, to: q.id, act: 'ask', about: p.id, what: 'bread', believes: true, why: 'hunger', mood: 'tired' }, { by: p.id, to: q.id, act: 'promise', about: p.id, what: 'pay-back', believes: true, why: 'duty', mood: 'flat' }] }); open(w, 'loan', p, q, d, { ev: e.id, n }); owe(p, q, 0.35, e.id); bump(p, q, 0.1);
        say(w, p, `Asked ${call(w, p, q.id)} for bread${forWhom}, and promised it back in ${days(d)}.`, e.id, 3);
        say(w, q, old ? `${p.name} came to borrow bread. ${p.name} had turned ${him(q)} away on day ${old.day}. ${Cap(he(q))} cut the loaf in two anyway.` : `${Cap(call(w, q, p.id))} came to borrow bread and promised it back in ${days(d)}. ${Cap(he(q))} gave ${him(p)} half of what was put by.`, e.id, old ? 4 : 3);
        if (old) { shut(old, 'shamed'); push(p, 'shame', 0.35, old.ev); bump(p, q, 0.25, 0.2); say(w, p, `${q.name} did not mention day ${old.day}, when it had been the other way round.`, old.ev, 4); } return; }
      const e = event(w, 'refusal', { actor: q.id, target: p.id, causes, label: `${q.name}'s refusal`, did: v => `turned ${v} away hungry`, claims: [{ by: p.id, to: q.id, act: 'ask', about: p.id, what: 'bread', believes: true, why: 'hunger', mood: 'tired' }, { by: q.id, to: p.id, act: 'refuse', about: q.id, what: 'no-bread', believes: q.stash < 0.8, why: q.stash < 0.8 ? 'hunger' : 'greed', mood: 'cold' }] }); bump(p, q, -0.2, -0.15); push(p, 'anger', 0.15 + 0.25 * p.t.unbending, e.id); push(p, 'shame', 0.25 * p.t.unbending, e.id); push(q, 'shame', 0.2 * q.t.compassion, e.id);
      if (old) { shut(old, 'echoed'); say(w, q, `${p.name} came to borrow bread. ${Cap(he(q))} said there was nothing to spare, which was what ${p.name} had said to ${him(q)} on day ${old.day}.`, old.ev, 4); say(w, p, `Asked ${q.name} for bread${forWhom}. There was nothing to spare, ${q.name} said. They were ${his(p)} own words, from day ${old.day}.`, old.ev, 4); }
      else { open(w, 'slight', q, p, 99, { ev: e.id, bread: 1 }); say(w, p, `Asked ${call(w, p, q.id)} for bread${forWhom}. ${q.name} said there was nothing to spare.`, e.id, 3); say(w, q, `Told ${call(w, q, p.id)} there was nothing to spare. There was bread behind the stove.`, e.id, 3); }
    } },

  { kind: 'hook', id: 'loan-due', phase: 'evening', run: (w, r) => { for (const t of threads(w, 'loan', t => w.day >= t.due)) { const a = P(w, t.a), b = P(w, t.b); if (!here(a) || !here(b)) { if (a.gone && loose(b)) { shut(t, 'gone'); say(w, b, `It was the day ${a.name} had promised the bread back. ${a.name} was gone, and so was the bread.`, t.ev, 3); } continue; } if (a.held || b.held) { t.due = w.day + 1; continue; }
    const cost = 0.45 * a.s.hunger + 0.4 * need(w, a) + (pantry(w, a) < t.n ? 0.12 : 0);
    if (faith(a, b, cost) + 0.15 * b.s.hunger + 0.25 * r() > (t.late ? 0.42 : 0.36)) { meet(w, 'their home', [a, b]); pay(w, a, b, t, r); continue; }
    if (!t.late) { t.late = 1; t.due = Math.min(w.day + 4, Math.max(29, w.day + 1)); const kid = hungriest(w, a); say(w, a, `The bread was due back to ${call(w, a, b.id)}. ${kid && kid.s.hunger > 0.25 ? `${kid.name} had eaten it.` : `${Cap(he(a))} went home by the other stairs.`}`, t.ev, 3); say(w, b, `${Cap(call(w, b, a.id))} had promised the bread for that day. ${Cap(he(b))} waited up with the door unlocked.`, t.ev, 3); bump(b, a, -0.12, -0.15); push(a, 'shame', 0.2 * a.t.constancy + 0.05, t.ev); continue; }
    shut(t, 'broken'); const e = broke(w, a, b, t.ev, `the bread ${a.name} never paid back`); open(w, 'unpaid', a, b, 99, { ev: e.id, n: t.n });
    if (b.t.volatile + b.t.unbending - eff(b, 'compassion') > 0.7) { push(a, 'credit', -0.3, e.id); push(a, 'standing', -0.15, e.id); push(a, 'anger', 0.25, e.id); bump(a, b, -0.3); say(w, b, `Asked ${call(w, b, a.id)} for the bread in front of the whole stairway.`, e.id, 4); say(w, a, `${Cap(call(w, a, b.id))} shouted up the stairs that ${he(a)} owed ${him(b)} bread. Doors opened to listen.`, e.id, 4); }
    else { push(b, 'hope', -0.1, e.id); say(w, b, `Stopped expecting ${call(w, b, a.id)} to bring back the bread, and did not mention it.`, e.id, 3); say(w, a, `${Cap(call(w, a, b.id))} no longer asked about the bread.`, e.id, 3); }
  } } },

  // The lender's own bad day.
  { kind: 'hook', id: 'last-call', phase: 'evening', run: (w, r) => { for (const t of threads(w, 'unpaid', t => w.day > t.day + 1 && !t.asked)) { const a = P(w, t.a), b = P(w, t.b); if (!loose(a) || !loose(b)) continue; const kid = hungriest(w, b); if (Math.max(b.s.hunger, kid?.s.hunger || 0) < 0.38 || !meet(w, 'home', [a, b])) continue; t.asked = w.day;
    const who = kid && kid.s.hunger >= b.s.hunger - 0.1 ? kid : b, why = who === b ? 'there was nothing left to eat' : `${who.name} had not eaten`;
    if (pantry(w, a) > 0.5 && faith(a, b, 0.35 * a.s.hunger) + 0.3 * a.s.shame + 0.2 * r() > 0.35) { const n = Math.min(t.n, pantry(w, a)); take(w, a, n); b.stash += n; shut(t, 'late'); kept(a, b, t.ev); bump(b, a, 0.2, 0.1); say(w, b, `Went to ${a.name} for the old debt, because ${why}. ${a.name} emptied the shelf for ${him(b)}.`, t.ev, 4); say(w, a, `${b.name} came about the old bread, because ${why}. ${Cap(he(a))} gave ${him(b)} what was on the shelf.`, t.ev, 4); }
    else { const e = event(w, 'refusal', { actor: a.id, target: b.id, causes: [t.ev], label: `the door ${a.name} would not open`, did: n => `turned ${n} away hungry` }); push(b, 'anger', 0.45, e.id); push(b, 'solitude', 0.15, e.id); bump(b, a, -0.4, -0.3); push(a, 'shame', 0.35 * a.t.scruple, e.id); say(w, b, `Went to ${a.name} for the old debt, because ${why}. The light under the door went out.`, e.id, 4); say(w, a, `Heard ${b.name} on the stairs, come about the bread, and put out the lamp.`, e.id, 4); }
  } } },

  { kind: 'reaction', id: 'debt-outlives', on: 'death', run: (w, e, r) => { if (e.target === undefined) return; const v = P(w, e.target);
    // The lender, or someone of theirs, dies with the bread still owed.
    if (['hunger', 'illness', 'grief'].includes(e.how)) for (const t of [...threads(w, 'unpaid'), ...threads(w, 'slight', t => t.bread && w.day - t.day < 14)]) { const a = P(w, t.a), b = P(w, t.b); if (!here(a) || v.household !== b.household || v === a) continue; shut(t, 'too late'); push(a, 'shame', 0.6 * (0.3 + eff(a, 'compassion')), e.id); bump(b, a, -0.5, -0.4);
      say(w, a, t.k === 'unpaid' ? `${v.name} was dead. ${Cap(he(a))} had never paid that house back its bread.` : `${v.name} was dead. On day ${t.day} ${he(a)} had told ${v === b ? him(v) : b.name} there was nothing to spare.`, e.id, 5);
      if (v !== b && here(b)) { say(w, b, t.k === 'unpaid' ? `Counted what ${a.name} still owed. It would have fed ${v.name} for four days.` : `Met ${a.name} on the stairs after ${v.name}'s death. ${a.name} had said there was nothing to spare.`, e.id, 4); push(b, 'anger', 0.35, e.id); } }
    // The debtor dies: the debt looks for an heir.
    for (const t of [...threads(w, 'loan', t => t.a === v.id), ...threads(w, 'unpaid', t => t.a === v.id)]) { const b = P(w, t.b), h = closest(w, v, q => adult(q) && !q.held && q !== b); shut(t, 'died'); if (!h || !here(b)) continue;
      if (b.t.greed + 0.6 * b.s.hunger - 0.8 * eff(b, 'compassion') - 0.4 * warm(b, h) > 0.05) { say(w, b, `Came to ${h.name} after ${v.name}'s death and asked about the bread ${he(v)} had borrowed.`, e.id, 4); say(w, h, `${b.name} came about bread ${v.name} had borrowed. ${v.name} was not yet buried.`, e.id, 4); bump(h, b, -0.4, -0.2); push(h, 'anger', 0.25, t.ev); open(w, 'loan', h, b, 3 + Math.floor(r() * 3), { ev: t.ev, n: t.n, heir: v.id }); }
      else { say(w, b, `${v.name} had died owing ${him(b)} bread. ${Cap(he(b))} told ${h.name} the account was settled.`, e.id, 3); say(w, h, `${b.name} said ${v.name} had owed ${him(b)} nothing. ${Cap(he(h))} had seen the loaf come in, and knew better.`, e.id, 3); bump(h, b, 0.35, 0.3); owe(h, b, 0.15, e.id); } } } },
];
