import { push, event, say, eff, attach, detach, has, witnesses, pick, homeOf } from '../../api.js';
import { P, he, his, him, Cap, call, Call, others, here, adult, child, old, warm, warmer, most, isKin, depHunger, store, tie } from './_h.js';

// What the survivor cannot put down. One each, the heaviest first.
const haunt = (w, p, d, e) => {
  const c = d.caught;
  if (c?.hid && c.from === p.id && e.how === 'illness') { push(p, 'shame', 0.7, c.ev); return `Knew whose cough it had been first.`; }
  if (p.said?.to === d.id) { push(p, 'shame', 0.6, p.said.ev); push(p, 'grief', 0.2, p.said.ev); return `The last long thing ${he(p)} had said to ${d.name} was the thing ${he(p)} said that night.`; }
  if (p.sawThin?.who === d.id) { push(p, 'shame', 0.65, p.sawThin.ev); return `Had seen ${d.name} giving the food away. Had seen it, and let it go on.`; }
  if (p.cache?.for === 'self' && p.cache.n > 0.2 && p.household === d.household && ['hunger', 'illness', 'grief'].includes(e.how)) { push(p, 'shame', 0.75, p.cache.ev); return `There had been bread ${p.cache.where} the whole time.`; }
  if (d.dose?.by === p.id && e.how === 'illness') { push(p, 'shame', 0.5, d.dose.ev); push(p, 'trust', -0.3, d.dose.ev); return `Kept the printed card. Read it every evening, looking for the line ${he(p)} had got wrong.`; }
  if (p.favoured?.b === d.id) { push(p, 'shame', 0.5, p.favoured.ev); return `Cut one thick slice and one thin one, and then sat looking at the thin one.`; }
  if (p.unopened === d.id) { push(p, 'shame', 0.45, e.id); return `Had not opened the door when ${d.name} climbed the stairs.`; }
};
// How a hidden death comes out. Each way needs somebody who had a reason to look; the longer it lasts, the more of them there are.
const WAYS = {
  work: (w, d, p, n) => d.post && n > 0 ? [0.09, w.people.filter(q => here(q) && q.post === d.post && q.household !== d.household), q => (q.rank ? 0.5 : 0) + warm(q, d)] : null,
  child: (w, d) => [0.05, others(w, d).filter(q => q.t.age > 5 && q.t.age < 15), q => -q.t.age],
  bowls: (w, d) => [0.06, w.people.filter(q => here(q) && q.t.age > 12 && q.block === d.block && q.household !== d.household), q => 0.5 * q.s.hunger + warm(q, d) + 0.3 * q.t.conform],
  patrol: (w, d) => w.policies.searches ? [0.09, w.people.filter(q => here(q) && q.post === 'police' && q.household !== d.household), q => q.t.conform] : null,
  smell: (w, d, p, n) => n > 2 && w.cold < 0.75 ? [0.05 * n, w.people.filter(q => here(q) && adult(q) && q.block === d.block && q.household !== d.household), q => q.s.strain - warm(q, p)] : null,
  clerk: (w, d) => [0.04, w.people.filter(q => here(q) && q.post === 'depot' && q.household !== d.household), q => q.t.conform],
};
const FOUND = {
  work: (d, p, q) => [`Was sent up to ask why ${d.name} had not come to work. ${p.name} said it was a cold. The cap was not on its hook.`, `${q.name} came from work to ask after ${d.name}, and did not sit down.`],
  child: (d, p, q) => [`Told the others in the yard that ${d.name} was asleep with the window open, and had been for days.`, `${q.name} had said it in the yard. By evening there was a knock.`],
  bowls: (d, p, q) => [`Saw how many bowls ${p.name} washed at the tap, and counted who lived there. Counted again.`, `${q.name} asked at the tap who the last bowl was for.`],
  patrol: (d, p, q) => [`Noticed one window on the round that had stood open for days, in that cold. Went up.`, `A patrol came up about the open window.`],
  smell: (d, p, q) => [`Asked ${p.name} on the stairs whether something had gone off. ${p.name} said yes, a cabbage. Nobody had had a cabbage since autumn.`, `Told ${q.name} that it was a cabbage.`],
  clerk: (d, p, q) => [`Asked to see ${d.name} before giving out the second card's bread. Said there was time.`, `The depot clerk asked to see ${d.name}. Said ${he(d)} was asleep. The clerk said he would wait.`],
  search: (d, p, q) => [`Opened the door of the unheated room at ${p.name}'s, and closed it again.`, `They opened the door of the unheated room.`],
};
// It is out. Hunger is an excuse where the office lets it be one. The neighbours who queued behind the dead card make up their own minds.
const comesOut = (w, d, p, q, how, cause) => { const ev = d.kept.ev, days = w.day - d.kept.day, need = d.kept.need, mild = w.ration > 0.9 && !w.policies.searches;
  d.kept = null; detach(w, `household:${d.household}`, 'dead-card'); const e = event(w, 'found-out', { actor: q?.id, target: p.id, about: d.id, source: ev, how, days, pub: true, causes: [ev, ...(cause !== undefined ? [cause] : [])], label: `what was in ${p.name}'s cold room`, did: () => `found out about a death that had been hidden` }), hard = (need ? 0.6 : 1) * (mild ? 0.5 : 1); e.end = hard < 0.4 ? 'let-off' : hard < 0.7 ? 'written-down' : 'charged';
  push(p, 'file', 0.6 * hard, ev); push(p, 'fear', 0.35 * hard, e.id); push(p, 'shame', 0.15 + 0.2 * p.t.scruple, e.id); push(p, 'secrecy', -0.3, 'life'); if (!mild) { const x = Math.min(p.stash, 0.4 * days); p.stash -= x; w.food += x; }
  const [seen, met] = FOUND[how](d, p, q); if (q) { say(w, q, seen, e.id, 4); if (how === 'child') push(q, 'shame', 0.3, e.id); else push(q, 'grief', 0.05, e.id); }
  say(w, p, `${met} ${e.end === 'let-off' ? `They took back the card, and wrote down a later date for ${him(p)}.` : e.end === 'written-down' ? `They took back the card. ${need ? 'That there had been nothing to eat was written down too.' : 'The rest was written down.'}` : `They asked for every loaf by its date.`}`, e.id, 5);
  const N = w.people.filter(x => here(x) && adult(x) && x.block === d.block && x.household !== d.household), kind = need && most(N.filter(x => x !== q && x.s.hunger < 0.5), x => eff(x, 'compassion') + 0.4 * warm(x, p)); for (const x of N) if (x !== kind) warmer(x, p, need ? -0.04 : -0.15); if (!need) { push(p, 'standing', -0.2, e.id); push(p, 'repute', 0.15, e.id); }
  if (kind && eff(kind, 'compassion') > 0.5) { warmer(p, kind, 0.25); say(w, kind, `Took soup down to ${p.name}'s. Three people on the stairs said that they would have done the same, and lowered their voices.`, e.id, 4); }
  bury(w, d, ev, true); };
const HIDEABLE = ['hunger', 'illness', 'grief', 'wasting'];
// Nobody outside the home knows of this death yet: d.kept is { by: null } until the morning, when the family reports it or hides it.
// What others could see (in the street, at work, in the clinic, in the cells) is known at once and cannot be hidden.
const unknown = (w, d, e) => HIDEABLE.includes(e.how) && e.place === homeOf(w, d) && !has(w, `household:${d.household}`, 'dead-card') && others(w, d).some(adult);
const bury = (w, d, ev, late) => {
  const near = w.people.filter(q => here(q) && q !== d && (q.household === d.household || isKin(q, d))), came = w.people.filter(q => here(q) && q.t.age > 9 && !near.includes(q) && (warm(q, d) > 0.3 || near.some(n => warm(q, n) > 0.4)) && eff(q, 'compassion') - 0.4 * q.s.fear - 0.3 * q.s.fatigue > 0.2);
  const e = event(w, 'burial', { about: d.id, pub: true, causes: [ev], label: `${d.name}'s burial`, late: !!late }), head = most(near.filter(adult), q => warm(q, d)) ?? near[0];
  const digger = head && most(w.people.filter(q => here(q) && adult(q) && q !== head && warm(head, q) < -0.15 && eff(q, 'compassion') > 0.45), q => eff(q, 'compassion'));
  for (const q of near) { detach(w, q, 'unburied'); push(q, 'grief', came.length ? -0.18 : -0.06, e.id); push(q, 'strain', -0.05, e.id); if (came.length > 2) push(q, 'hope', 0.12, e.id); }
  if (head) say(w, head, late ? `Buried ${d.name} at last, ${w.day - d.dead} days late, before it was light.` : w.cold > 0.6 ? `Lit a fire on the ground to thaw it, and buried ${call(w, head, d.id)}. ${came.length ? `${came.length === 1 ? 'One person' : came.length + ' people'} came.` : 'No one else came.'}` : `Buried ${call(w, head, d.id)} behind Block ${d.block}. ${came.length ? `${came.length === 1 ? 'One person' : came.length + ' people'} came.` : 'No one else came.'}`, e.id, 3);
  if (digger) { warmer(head, digger, 0.5); warmer(digger, head, 0.4); say(w, head, `${digger.name}, who had not been on speaking terms with ${him(head)}, was already there with a spade.`, e.id, 4); say(w, digger, `Went to dig the grave for ${d.name}, though ${he(digger)} and ${head.name} did not speak.`, e.id, 4); }
  if (!near.length) { const q = most(came, q => warm(q, d)); if (q) { say(w, q, `${d.name} had no family left. Washed ${him(d)}, buried ${him(d)}, and paid for the board with ${his(q)} own bread.`, e.id, 4); push(q, 'grief', -0.1, e.id); } }
};

export default [
  { kind: 'reaction', id: 'cold-room', on: 'searched', run: (w, e) => { for (const d of w.people) if (d.kept && d.kept.by !== null && homeOf(w, d) === e.place) { const p = P(w, d.kept.by); if (here(p)) comesOut(w, d, p, P(w, e.actor), 'search', e.id); } } },
  { kind: 'reaction', id: 'aftermath', on: 'death', run: (w, e) => { const d = P(w, e.target); if (!d) return;
    for (const p of w.people) if (here(p) && p !== d) { const t = haunt(w, p, d, e); if (t) say(w, p, t, e.id, 5);
      if (p.refused?.for === d.id && ['illness', 'hunger', 'wasting', 'grief'].includes(e.how)) { const c = P(w, p.refused.by); if (here(c) && warm(p, d) > 0.1) { push(p, 'anger', 0.5, p.refused.ev); push(p, 'grievance', 0.2, p.refused.ev); warmer(p, c, -0.5); if (eff(p, 'compassion') < 0.65) { p.goal = { kind: 'avenge', who: c.id, for: d.id, ev: p.refused.ev }; p.grievanceTarget = c.id; } say(w, p, `Went back to the clinic and asked ${c.name} where on the list ${d.name} had been.`, p.refused.ev, 5); push(c, 'shame', 0.5, p.refused.ev); say(w, c, `${p.name} came and asked where on the list ${d.name} had been.`, p.refused.ev, 5); } } }
    // The hiding place outlives the person.
    const c = d.cache, kinIn = others(w, d), f = most(kinIn.filter(q => q.t.age > 6), q => warm(q, d));
    if (c?.n > 0.3 && f) { f.stash += c.n; c.n = 0; const to = c.who !== undefined ? P(w, c.who) : null; push(f, 'grief', 0.15, c.ev);
      say(w, f, c.for === 'self' ? `Cleared out ${d.name}'s things and found a loaf ${c.where}. ${Cap(he(d))} had been hiding it from them.` : c.for === 'road' ? `Cleared out ${d.name}'s things and found dried bread ${c.where}, wrapped for a journey no one had been told about.` : to === f ? `Found the bread ${d.name} had not eaten ${c.where}. It was wrapped in a cloth with ${f.name}'s name on it.` : `Found the bread ${d.name} had not eaten ${c.where}. It had been meant for ${to.name}.`, c.ev, 5);
      if (d.less && to) { push(to, 'shame', 0.3, c.ev); push(to, 'grief', 0.15, c.ev); } if (c.for === 'self') warmer(f, d, -0.3); }
    if (d.keep) { const q = most(w.people.filter(q => here(q) && isKin(q, d) && !q.keep), q => warm(q, d)); if (q) { q.keep = d.keep; say(w, q, q.household === d.household ? `Put ${d.name}'s ${d.keep} away where the others would not have to see it.` : `Took ${d.name}'s ${d.keep} home and could not find a place to put it.`, e.id, 3); d.keep = null; } }
    if (e.how === 'cell') { for (const q of w.people) if (here(q) && isKin(q, d) && warm(q, d) > 0.4) { attach(w, q, 'unburied', { cause: e.id }); say(w, q, `Asked at the station where ${d.name} had been buried. The guard said that was not on the form.`, e.id, 4); } }
    else { if (unknown(w, d, e)) d.kept = { by: null, ev: e.id, day: w.day }; store(w).graves.push({ id: d.id, ev: e.id, day: w.day, how: e.how }); } } },

  { kind: 'hook', id: 'graves', phase: 'morning', run: (w, r) => { const S = store(w), now = S.graves; S.graves = [];
    for (const g of now) { const d = P(w, g.id), near = others(w, d), g0 = `household:${d.household}`;
      const p = d.kept && !has(w, g0, 'dead-card') && most(near.filter(adult), q => 0.7 * q.s.hunger + 0.5 * depHunger(w, q) + 0.4 * q.s.reserves + 0.25 * q.t.greed - 0.6 * eff(q, 'scruple') - 0.25 * q.s.fear);
      if (p && 0.7 * p.s.hunger + 0.5 * depHunger(w, p) + 0.4 * p.s.reserves + 0.25 * p.t.greed - 0.6 * eff(p, 'scruple') - 0.25 * p.s.fear > -0.2) {
        const e = event(w, 'unreported', { actor: p.id, about: d.id, offence: 0.55, causes: [g.ev], label: `${d.name}'s unreported death`, did: () => `kept ${d.name}'s ration card and told the office nothing` }); attach(w, g0, 'dead-card', { cause: e.id }); d.kept = { by: p.id, ev: e.id, day: w.day, need: Math.max(p.s.hunger, depHunger(w, p)) > 0.3 };
        for (const q of near) attach(w, q, 'unburied', { cause: e.id }); say(w, p, `Did not report the death. Laid ${call(w, p, d.id)} in the unheated room, opened the window, and took both ration cards to the depot.`, e.id, 5);
        for (const q of near) if (q !== p && q.t.age > 6) say(w, q, child(q) ? `Was told that if anyone asked, ${d.name} was in bed with a cold.` : `${Call(w, q, p)} went on collecting ${d.name}'s bread. ${q.name} ate it.`, e.id, 4); witnesses(w, p, e, r, 0.05); }
      else { d.kept = null; bury(w, d, g.ev); } }
    // The room cannot stay shut for ever.
    for (const d of w.people) if (d.kept) { const p = P(w, d.kept.by), ev = d.kept.ev, n = w.day - d.kept.day, g0 = `household:${d.household}`, bread = 0.75 * w.ration; const q = here(p) ? p : others(w, d).filter(adult)[0];
      if (q && here(p) && w.food > bread) { w.food -= bread; p.stash += bread; }
      const sorry = here(p) && n > 3 && r() < 0.5 * Math.max(0, p.s.shame - 0.3) * (0.5 + p.t.scruple), ways = here(p) && !sorry && n > 0 ? Object.entries(WAYS).flatMap(([how, f]) => { const o = f(w, d, p, n); return o && o[1].length ? [{ how, x: o[0] * (0.45 + 0.4 * n), q: most(o[1], o[2]) }] : []; }) : [], sum = ways.reduce((s, y) => s + y.x, 0);
      if (ways.length && r() < Math.min(0.9, sum)) { let y = r() * sum; const way = ways.find(z => (y -= z.x) < 0) ?? ways[0]; comesOut(w, d, p, way.q, way.how); continue; } if (here(p) && !sorry) continue;
      d.kept = null; detach(w, g0, 'dead-card'); if (sorry) { push(p, 'shame', -0.5, ev); push(p, 'file', 0.15, ev); say(w, p, `Took ${d.name}'s card back to the depot and gave them the right date.`, ev, 4); }
      bury(w, d, ev, true); } } },
];
