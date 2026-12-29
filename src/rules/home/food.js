import { push, event, say, learn, phrase, causeIds, eff, pick, has, attach, meet } from '../../api.js';
import { P, he, his, him, Cap, call, Call, others, air, here, adult, child, old, warm, warmer, most, scarce, depHunger, isKin, self } from './_h.js';

const PLACES = ['behind the stove plate', 'inside the clock case', 'under the loose stair', 'in the lining of a coat', 'in a boot at the back of the cupboard', 'behind the cistern'];
// Who the hidden food is for decides what finding it will mean.
const purpose = (w, p) => {
  if (p.goal?.kind === 'leave' || (p.s.file > 0.5 && eff(p, 'bold') > 0.45)) return { for: 'road' };
  const out = most(Object.entries(p.ties).filter(([id, t]) => t.warmth > 0.55 && P(w, id).household !== p.household && here(P(w, id)) && P(w, id).s.hunger > 0.25 && ['partner', 'secret child', 'parent', 'child', 'sibling'].includes(t.kind)), ([, t]) => t.warmth);
  if (out && p.t.compassion > 0.4) return { for: 'other', who: +out[0] };
  const dep = most(others(w, p).filter(q => child(q) && warm(p, q) > 0.5), q => warm(p, q) + q.s.hunger);
  if (dep && p.t.compassion + (p.goal?.who === dep.id ? 0.4 : 0) > p.t.greed + 0.15) return { for: 'kin', who: dep.id };
  return { for: 'self' };
};
const startCache = (w, p, why, causes, where) => {
  const e = event(w, 'hoard', { actor: p.id, offence: 0.25, causes, label: 'the food hidden at home', did: () => `hidden food from ${his(p)} own table` });
  return p.cache = { n: 0, for: why.for, who: why.who, where, ev: e.id, since: w.day, ate: 0 };
};
const cacheOf = (w, ms) => ms.find(p => here(p) && p.cache?.n > 0.3 && p.cache.saw === undefined && others(w, p).length);
const robbed = (w, ms) => ms.find(p => here(p) && p.cache?.taken !== undefined && !p.cache.blamed && w.day > p.cache.takenDay);
const thin = (w, ms) => ms.find(p => here(p) && p.less && (p.s.reserves > 0.15 || w.day - p.less.since > 3) && others(w, p).length);
const parentOfTwo = (w, ms) => ms.find(p => here(p) && adult(p) && others(w, p).filter(q => p.ties[q.id]?.kind === 'child').length > 1);
const sour = (w, ms) => ms.find(p => here(p) && adult(p) && others(w, p).some(q => adult(q) && warm(p, q) < 0.45 && isKin(p, q)));
const elder = (w, ms) => ms.find(p => here(p) && old(p) && others(w, p).length);

export default [
  { kind: 'action', id: 'hide-food', cd: 3,
    can: (w, p) => adult(p) && others(w, p).length && w.ration * (w.cover ?? 1) < 0.87 && (p.stash > 0.3 || p.ate > 0.5) && !(p.cache?.n > 1.6) && (p.cache?.found === undefined || w.day - p.cache.found > 7) ? { why: p.cache?.n > 0 ? p.cache : purpose(w, p) } : null,
    terms: (w, p, { why }) => { const h = depHunger(w, p); return [[-0.24], [0.4 * (1 - w.ration * (w.cover ?? 1)) + 0.2 * p.s.hunger, 'hunger'], [-0.25 * eff(p, 'scruple')],
      ...(why.for === 'self' ? [[0.6 * p.t.greed], [0.25 * p.s.fear, 'fear'], [-0.5 * eff(p, 'compassion') * (0.4 + h)]] : why.for === 'road' ? [[0.4], [0.2 * p.s.file, 'file'], [-0.25 * h]] : why.for === 'other' ? [[0.5 * eff(p, 'compassion')], [0.4 * P(w, why.who).s.hunger]] : [[0.4 * eff(p, 'compassion')], [0.15 * p.s.fear, 'fear']])]; },
    do: (w, p, { why }, r, causes) => { const first = !(p.cache?.n > 0), c = first ? startCache(w, p, why, causes, pick(r, PLACES)) : p.cache;
      const n = Math.min(0.9, p.stash); if (n > 0.3) p.stash -= n; else push(p, 'hunger', 0.1, c.ev); c.n += Math.max(0.4, n); push(p, 'unsaid', 0.14, c.ev);
      const who = c.who !== undefined ? call(w, p, c.who) : ''; if (first) say(w, p, { self: pick(r, [`Hid a loaf ${c.where} and told no one at home.`, `Kept back the end of the loaf, wrapped it, and put it ${c.where}.`, `Said the depot had been short again. The rest of the bread was ${c.where}.`]), road: `Hid dried bread ${c.where}, a little at a time, enough for someone walking. Said nothing at home.`, other: `Hid part of the household's bread ${c.where}. It was for ${who}.`, kin: `Hid food ${c.where}, against the day ${who} would need it more.` }[c.for], c.ev, 3); } },

  // What hidden food does, night by night.
  { kind: 'hook', id: 'cache', phase: 'evening', each: (w, p) => { const c = p.cache; if (!c || c.n < 0.2 || p.held) return;
    push(p, 'unsaid', 0.04, c.ev);
    if (c.for === 'self' && p.s.hunger > 0.3) { c.n -= 0.35; c.ate++; push(p, 'hunger', -0.3, c.ev); push(p, 'shame', 0.12 * p.t.compassion * (0.5 + depHunger(w, p)), c.ev); const q = most(others(w, p), q => q.s.hunger);
      if (c.ate === 2 && q) say(w, p, `Waited until ${call(w, p, q.id)} was asleep and ate standing up in the dark.`, c.ev, 3); }
    if (c.for === 'other' && w.day - c.since >= 2 && c.n > 0.6) { const q = P(w, c.who); if (!here(q) || !meet(w, 'their home', [p, q])) return; q.stash += c.n; c.n = 0.1; c.ate++; push(q, 'hope', 0.1, c.ev); warmer(q, p, 0.1);
      if (c.ate === 1) say(w, q, `${p.name} brought bread after dark and would not say what they were eating at home.`, c.ev, 3); }
    if (c.for === 'kin' && !p.less) { const q = P(w, c.who); if (!here(q) || q.household !== p.household || w.day - c.since < 3 || !(q.s.hunger > 0.42 || q.s.illness > 0.5)) return;
      q.stash += c.n; c.n = 0; push(q, 'hunger', -0.35, c.ev); push(q, 'hope', 0.2, c.ev); push(p, 'unsaid', -0.6, c.ev); push(p, 'hope', 0.15, c.ev); warmer(q, p, 0.1);
      say(w, p, `Took out the food hidden ${c.where} and put it in front of ${q.name}${q.s.illness > 0.5 ? ', who was too ill to ask where it came from' : ''}.`, c.ev, 3); say(w, q, `${Call(w, q, p)} brought out food no one had known was in the house.`, c.ev, 2);
      for (const o of others(w, p)) if (o !== q && adult(o)) { if (c.saw === o.id) { push(o, 'unsaid', -0.6, c.ev); warmer(o, p, 0.15); say(w, o, `Had known about the hidden food for ${w.day - c.sawDay} days, and had thought worse of ${call(w, o, p.id)} on every one of them.`, c.ev, 4); } else if (o.s.reserves > 0.3) { warmer(o, p, -0.15); say(w, o, `${Call(w, o, p)} had been hiding food while they all went short. It was for ${q.name}. That did not settle it.`, c.ev, 3); } } } } },

  { kind: 'event', id: 'found', scope: 'group', group: 'household', cooldown: 3, max: 2, chance: (w, g, ms) => { const c = cacheOf(w, ms); return c ? 0.06 + 0.2 * depHunger(w, c) : 0; },
    run: (w, g, ms, r) => { const p = cacheOf(w, ms); if (!p) return; const c = p.cache, q = most(air(w, p).filter(q => q.t.age > 5 && q.id !== c.who), q => q.s.hunger + r() * 0.7); if (!q) return;
      const outside = q.household !== p.household, fresh = learn(w, q, { ev: c.ev, actor: p.id });
      if (outside) { if (!fresh) return; say(w, q, `Sharing a stove with them, ${he(q)} saw where ${p.name} kept a loaf the family did not know about.`, c.ev, 3); return; }
      if (child(q)) { if (c.taken !== undefined) return; c.n = Math.max(0.1, c.n - 0.6); c.taken = q.id; c.takenDay = w.day; push(q, 'hunger', -0.3, c.ev); push(q, 'unsaid', 0.25, c.ev);
        say(w, q, c.who !== undefined ? `Found bread ${c.where}, ate it, and only then saw that the cloth had been marked for ${P(w, c.who).name}.` : `Found bread ${c.where}. Ate it fast, and folded the cloth back the way it had been.`, c.ev, 4); return; }
      if (eff(q, 'compassion') * 0.5 + warm(q, p) * 0.6 - q.s.anger * 0.6 - q.t.volatile * 0.2 > 0.42) { c.saw = q.id; c.sawDay = w.day; push(q, 'unsaid', 0.3, c.ev); push(q, 'grief', 0.1, c.ev); say(w, q, `Found the food ${call(w, q, p.id)} had hidden ${c.where}. Put it back, and waited to be told.`, c.ev, 4); return; }
      // It comes out.
      const starving = most(others(w, p).filter(x => x !== q && x.s.hunger > 0.35), x => x.s.hunger), secret = c.for === 'other' && !isKin(p, P(w, c.who));
      q.stash += c.n; c.n = 0; c.found = w.day; push(q, 'anger', 0.4, c.ev); push(p, 'shame', 0.35, c.ev); push(p, 'unsaid', -0.7, c.ev);
      const about = c.for === 'road' ? `It was dried and wrapped for a journey, enough for one.` : c.for === 'other' ? secret ? `${p.name} said it was for ${P(w, c.who).name}, and could not say why it should be.` : `${p.name} said it was for ${P(w, c.who).name}, who had less.` : c.for === 'kin' ? `${p.name} said it was for ${P(w, c.who).name}. ${q.name} asked when ${he(p)} had meant to say so.` : starving ? `${starving.name} had gone to bed hungry the night before.` : pick(r, ['Neither of them sat down.', `${p.name} went on folding the washing.`, `${p.name} asked what ${he(q)} had been doing looking there.`]);
      warmer(q, p, -(c.for === 'road' ? 0.6 : secret ? 0.55 : c.for === 'other' ? 0.25 : c.for === 'kin' ? 0.15 : 0.45)); warmer(p, q, -0.15);
      say(w, q, `Found the food ${call(w, q, p.id)} had hidden ${c.where}, and put it on the table in front of ${him(p)}. ${about}`, c.ev, 4); say(w, p, `${Call(w, p, q)} found what ${he(p)} had hidden ${c.where} and put it on the table. ${about}`, c.ev, 4);
      if (c.for === 'road') { push(q, 'grief', 0.25, c.ev); if (eff(p, 'compassion') > 0.5 && warm(p, q) > 0.5) { p.goal = { kind: 'quiet' }; say(w, p, `Gave up the idea of leaving. Never said aloud that there had been one.`, c.ev, 4); } } } },

  // The owner counts, and blames whoever is easiest to blame.
  { kind: 'event', id: 'blamed', scope: 'group', group: 'household', max: 3, chance: (w, g, ms) => robbed(w, ms) ? 0.6 : 0,
    run: (w, g, ms) => { const p = robbed(w, ms); if (!p) return; const c = p.cache, t = P(w, c.taken); c.blamed = 1; if (!here(t)) return;
      const q = most(others(w, p).filter(q => q !== t && q.t.age > 6), q => -warm(p, q));
      if (!q) { say(w, p, `Found less in the hiding place than ${he(p)} had left there. It could only have been ${call(w, p, t.id)}. Could not ask without saying what had been there.`, c.ev, 3); push(p, 'shame', 0.3, c.ev); push(p, 'unsaid', 0.2, c.ev); return; }
      warmer(p, q, -0.25); warmer(q, p, -0.3); push(q, 'anger', 0.35, c.ev); push(p, 'anger', 0.2, c.ev); push(t, 'shame', 0.5, c.ev); push(t, 'unsaid', 0.4, c.ev); t.wronged = { who: q.id, by: p.id, ev: c.ev, day: w.day };
      say(w, p, `Counted what was left ${c.where} and accused ${call(w, p, q.id)} of taking it.`, c.ev, 3); say(w, q, `${Call(w, q, p)} accused ${him(q)} of stealing food ${he(q)} had not known existed.`, c.ev, 4); say(w, t, `Listened through the wall while ${call(w, t, q.id)} was blamed for the bread ${he(t)} had eaten.`, c.ev, 4); } },

  { kind: 'event', id: 'owns-up', scope: 'person', weight: 3, chance: (w, p) => p.wronged && here(p) && w.day > p.wronged.day + 1 && here(P(w, p.wronged.who)) && here(P(w, p.wronged.by)) ? 0.08 + 0.3 * p.t.scruple * p.s.shame + 0.1 * p.t.bold : 0,
    run: (w, p) => { if (!p.wronged) return; const { who, by, ev } = p.wronged, a = P(w, who), b = P(w, by); p.wronged = null; push(p, 'shame', -0.6, ev); push(p, 'unsaid', -0.8, ev); warmer(b, a, 0.2); warmer(a, p, 0.1);
      say(w, p, `Told ${call(w, p, by)} it was ${he(p)} who had eaten the bread, not ${a.name}.`, ev, 4); say(w, b, `${Call(w, b, p)} said who had really taken the bread. ${b.name} had to go and find ${call(w, b, who)}.`, ev, 4); say(w, a, `${b.name} came and stood in the doorway, and said it had been a mistake about the bread.`, ev, 3); } },

  // Old people get smaller.
  { kind: 'action', id: 'go-without', can: (w, p) => { if (!(old(p) || p.heard) || !scarce(w) || p.s.reserves > 0.85) return null; const q = most(others(w, p).filter(q => q.t.age < p.t.age - 14 && warm(p, q) > 0.3), q => q.s.hunger + (child(q) ? 0.3 : 0)); return q && q.s.hunger > 0.12 ? { q } : null; },
    terms: (w, p, { q }) => [[0.13], [0.35 * eff(p, 'compassion')], [p.heard ? 0.35 : 0, p.heard?.ev], [0.35 * q.s.hunger, 'hunger'], [0.2 * p.s.shame, 'shame'], [-0.35 * p.t.greed], [-0.2 * p.s.fear], [p.less ? 0.08 : 0]],
    do: (w, p, { q }, r, causes) => {
      if (!p.less) { const e = event(w, 'going-without', { actor: p.id, target: q.id, causes, label: `what ${p.name} gave up at table`, did: n => `gone hungry for ${n}` }); p.less = { ev: e.id, who: q.id, since: w.day };
        const k = p.heard && P(w, p.heard.by); say(w, p, `Told them ${he(p)} had eaten earlier, and pushed the plate across to ${call(w, p, q.id)}.${k ? ` ${Cap(he(p))} had not forgotten what ${k.name} said.` : ''}`, e.id, 4); }
      const ev = p.less.ev; push(p, 'hunger', 0.2, ev); push(p, 'reserves', 0.045, ev); push(p, 'unsaid', 0.08, ev);
      if (r() < 0.55) push(q, 'hunger', -0.18, ev); else { const c = p.cache?.n > 0 ? p.cache : startCache(w, p, { for: 'kin', who: q.id }, [ev], 'in a button tin'); c.n += 0.35; } } },

  { kind: 'event', id: 'thin', scope: 'group', group: 'household', cooldown: 6, max: 2, chance: (w, g, ms) => thin(w, ms) ? 0.22 : 0,
    run: (w, g, ms, r) => { const p = thin(w, ms), q = p && most(others(w, p).filter(q => q.t.age > 6), q => warm(q, p) + r() * 0.6); if (!q) return; const e = p.less.ev, eat = () => { p.less = null; p.heard = null; p.cd['go-without'] = w.day + 5; };
      if (child(q)) { eat(); warmer(q, p, 0.1); push(q, 'burden', 0.2, e); push(p, 'hope', 0.25, e); say(w, q, `Noticed that ${call(w, q, p.id)} only moved the spoon. Would not eat until ${he(p)} did.`, e, 4); say(w, p, `${Call(w, p, q)} put down ${his(q)} own spoon and waited. ${p.name} had to eat.`, e, 4); }
      else if (0.5 * eff(q, 'compassion') + 0.5 * warm(q, p) - 0.4 * q.s.hunger - 0.35 * q.s.burden > 0.3) { eat(); warmer(p, q, 0.2); push(p, 'hope', 0.25, e); push(q, 'burden', 0.1, e); say(w, q, `Took hold of ${call(w, q, p.id)}'s wrist and felt how little there was of it. Sat there until the plate was empty.`, e, 3); say(w, p, `${Call(w, p, q)} had worked out who was not eating, and sat with ${him(p)} until ${he(p)} did.`, e, 3); }
      else if (!q.sawThin) { q.sawThin = { who: p.id, ev: e }; push(q, 'shame', 0.3, e); push(q, 'unsaid', 0.3, e); say(w, q, `Saw that ${call(w, q, p.id)} was giving ${his(p)} food away. Said nothing, because it helped.`, e, 4); } } },

  // Two children, one thick end of the loaf.
  { kind: 'event', id: 'favourite', scope: 'group', group: 'household', once: true, chance: (w, g, ms) => scarce(w) && parentOfTwo(w, ms) ? 0.06 : 0,
    run: (w, g, ms) => { const p = parentOfTwo(w, ms); if (!p) return; const ks = others(w, p).filter(q => p.ties[q.id]?.kind === 'child').sort((a, b) => (warm(p, b) + 0.8 * b.s.illness) - (warm(p, a) + 0.8 * a.s.illness)), a = ks[0], b = ks.at(-1), sick = a.s.illness > 0.35;
      const e = event(w, 'favour', { actor: p.id, target: b.id, causes: causeIds(p, 'hunger', 1), label: `the thicker slice that went to ${a.name}`, did: n => `fed ${a.name} before ${n}` }); push(a, 'hunger', -0.2, e.id); push(b, 'hunger', 0.15, e.id); push(b, 'anger', sick ? 0.12 : 0.35, e.id); warmer(b, p, sick ? -0.08 : -0.3); warmer(b, a, -0.2); push(p, 'shame', 0.15, e.id); p.favoured = { a: a.id, b: b.id, ev: e.id }; push(b, 'efficacy', 0.1, e.id);
      say(w, p, `Cut the bread unevenly and gave the thick end to ${a.name}${sick ? ', who was ill' : ''}. ${b.name} watched the knife.`, e.id, 3); say(w, b, `${Call(w, b, p)} gave the thicker slice to ${a.name}${sick ? ', because of the cough' : ''}. ${b.name} had been keeping count.`, e.id, 3); } },

  { kind: 'event', id: 'measured', scope: 'group', group: 'household', once: true, chance: (w, g, ms) => { const p = sour(w, ms); return p && p.s.hunger > 0.25 && !has(w, g, 'ruler') ? 0.12 : 0; },
    run: (w, g, ms) => { const p = sour(w, ms); if (!p) return; const q = most(others(w, p).filter(q => adult(q) && isKin(p, q)), q => -warm(p, q)), y = p.s.anger > 0.2 && phrase(w, p, 'anger'); attach(w, g, 'ruler', { data: { cut: p.id, other: q.id } }); warmer(p, q, -0.1); warmer(q, p, -0.15);
      say(w, p, `Began cutting the bread with a ruler, so that ${call(w, p, q.id)} could not say anything about it.${y ? ` It had not started with the bread; it had started with ${y}.` : ''}`, null, 3); say(w, q, `${Call(w, q, p)} laid a ruler on the loaf and marked it in pencil before cutting.`, null, 3); } },

  // What the old still know how to do by hand. It fills the stomach and does it no good.
  { kind: 'event', id: 'bark', scope: 'group', group: 'household', once: true, chance: (w, g, ms) => elder(w, ms) && ms.reduce((s, p) => s + p.s.hunger, 0) / ms.length > 0.25 ? 0.15 : 0,
    run: (w, g, ms) => { const p = elder(w, ms); if (!p) return; const q = most(others(w, p), q => (child(q) ? 1 : 0) + warm(q, p)); attach(w, g, 'bark-soup'); q.soup = { from: p.id, day: w.day }; warmer(q, p, 0.15); push(p, 'standing', 0.1, 'life'); push(p, 'hope', 0.15, 'life');
      say(w, p, `Showed ${call(w, p, q.id)} how to boil the inner bark of a lime tree and skim it twice. No one had asked ${him(p)} how to do anything for years.`, null, 3); say(w, q, `${Call(w, q, p)} taught ${him(q)} to make soup from bark, by hand and by smell. It was not written down anywhere.`, null, 3); } },
  // The one who was shown becomes the one who shows.
  { kind: 'event', id: 'passed-on', place: null, scene: 'visit', scope: 'person', weight: 2, chance: (w, p) => p.soup && !p.soup.done && here(p) && w.day > p.soup.day + 4 && scarce(w) ? (P(w, p.soup.from).dead ? 0.35 : 0.1) : 0,
    run: (w, p) => { if (!p.soup) return; const t = P(w, p.soup.from), q = most(w.people.filter(q => here(q) && q.block === p.block && q.household !== p.household && !has(w, `household:${q.household}`, 'bark-soup') && q.s.hunger > 0.25), q => q.s.hunger + warm(p, q)); if (!q || !meet(w, 'their home', [p, q])) return; p.soup.done = 1; attach(w, `household:${q.household}`, 'bark-soup'); push(p, 'efficacy', 0.2, 'life'); push(p, 'standing', 0.15, 'life'); warmer(q, p, 0.25);
      say(w, p, `Stood in ${q.name}'s kitchen and skimmed the bark soup twice, ${t.dead ? `the way ${t.name} used to. Heard ${t.name}'s words come out of ${his(p)} own mouth` : `the way ${t.name} had shown ${him(p)}`}.`, null, t.dead ? 4 : 3); say(w, q, `${p.name} came in and showed them how to make soup out of a tree.`, null, 2); } },

  { kind: 'reaction', id: 'guarded-gift', on: 'gift', run: (w, e) => { const q = P(w, e.target), p = P(w, e.actor); if (!q || !p || q.dead || !(q.t.guarded > 0.68) || q.once.homeGift) return; q.once.homeGift = 1; push(q, 'shame', 0.25, e.id); warmer(q, p, -0.2); say(w, q, `Thanked ${p.name} for the food without looking at it. Ate facing the wall.`, e.id, 3); } },

  // Someone is gone, and the hiding place explains it.
  { kind: 'reaction', id: 'road-bread', on: 'escape', run: (w, e) => { const p = P(w, e.actor); if (!p?.gone || p.cache?.for !== 'road') return; const q = most(others(w, p).filter(adult), q => warm(q, p)); if (!q) return; push(q, 'anger', 0.3, e.id); warmer(q, p, -0.4);
    say(w, q, p.cache.saw === q.id && w.day - p.cache.sawDay > 1 ? `Looked ${p.cache.where} and found it empty. Had known for ${w.day - p.cache.sawDay} days what the bread was for, and had not asked.` : `Found crumbs and an empty cloth ${p.cache.where}. ${w.day - p.cache.since > 1 ? `${p.name} had been saving for ${w.day - p.cache.since} days, at the same table.` : `${p.name} had started saving only the day before.`}`, e.id, 5); } },
];
