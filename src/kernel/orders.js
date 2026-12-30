// What the player's orders do to people. Every order costs somebody something. The office hears back through w.office, which holds what
// a guard or clerk says happened. That may be false, and nothing in the simulation reads it again.
import { stream } from './rng.js';
import { push, eff } from './engine.js';
import { alive, atLiberty, kin } from './world.js';
import { P, event, say, learn, call, he, him, Cap } from './events.js';
import { detach, has } from './mods.js';
import { ask } from './asking.js';
import { bring, canBe, homeOf } from './places.js';

export const LEVY = { all: 1, half: 0.5, none: 0 }, CLOSABLE = { hall: 'the hall', square: 'the square', clinic: 'the clinic', grate: 'the grate' };
export const boss = (w, post) => { const a = atLiberty(w).filter(p => p.post === post); return a.find(p => p.rank) ?? a[0] ?? null; };
// seen: the screen shows it (src/signs.js), so it is not reported in words.
export const tell = (w, text, o = {}) => { (w.office ??= []).push({ day: w.day, part: w.part, text, place: null, person: null, by: null, ...o }); };
const adult = p => p.t.age >= 16, warm = (p, q) => p.ties[q.id]?.warmth ?? 0;
// The guard who is sent. Each can do one thing in a part of the day.
function guard(w, place, doing, not) { const g = atLiberty(w).filter(p => p.post === 'police' && p !== not && !w.at?.[p.id]?.pin && canBe(w, p, place)).sort((a, b) => b.rank - a.rank || a.id - b.id)[0]; if (g) bring(w, g, place, doing); return g ?? null; }
export const lost = (w, p) => tell(w, `${p.name} could not be found.`, { person: p.id });
// What somebody says a person has done, in their own mouth: they do not call themselves by name.
const charge = (w, e, by) => { const s = e.did(e.target !== undefined && e.target !== null ? P(w, e.target).name : undefined); return s && s.length < 65 && !/undefined/.test(s) ? s.replace(new RegExp(`\\b${by.name}\\b`, 'g'), him(by)) : 'broken the rules'; };

function question(w, p) {
  const r = stream(w.seed, w.day, w.part, p.id, 'question'); if (p.dead || p.gone) return lost(w, p);
  const place = p.held ? 'cells' : 'police'; if (w.asks?.spots?.some(s => s.id === p.id && s.day === w.day && s.part === w.part)) w.at[p.id].pin = false; if (!canBe(w, p, place)) return tell(w, `${p.name} is too ill to be moved.`, { person: p.id }); if (!p.held) bring(w, p, place, 'questioned');
  const g = guard(w, place, 'question', p); if (!g) return tell(w, `Nobody was there to question ${p.name}.`, { person: p.id });
  const e = event(w, 'questioned', { actor: g.id, target: p.id, about: p.id, place, pub: true, label: `the questioning of ${p.name}`, mine: 'the questioning', fate: 'was taken in for questions', did: n => `questioned ${n ?? p.name}` });
  push(p, 'fear', 0.25, e.id); push(p, 'trust', -0.25, e.id); push(p, 'anger', 0.2, e.id); push(p, 'grievance', 0.15 * p.s.blame, e.id); for (const q of atLiberty(w)) if (q.household === p.household && q !== p) push(q, 'fear', 0.12, e.id);
  const about = { place, person: p.id, by: g.id }, talk = 0.25 + 0.5 * p.s.fear + 0.3 * p.t.conform + 0.2 * p.s.belief - 0.5 * eff(p, 'bold') + 0.3 * (r() - 0.5);
  const k = p.knows.filter(k => { const x = w.ev[k.ev], q = P(w, k.actor); return x.offence && !x.pub && x.did && !q.dead && !q.gone && !q.held && q !== p && !x.reported?.[q.id]; }).sort((a, b) => warm(p, P(w, a.actor)) - warm(p, P(w, b.actor)))[0];
  const guilt = p.sins?.find(s => { const x = w.ev[s.ev]; return x?.offence && !x.pub && x.actor === p.id && x.did && !s.said; });
  let q = null, src = null;
  if (k && talk - 0.7 * Math.max(0, warm(p, P(w, k.actor))) > 0.25) { src = w.ev[k.ev]; q = P(w, k.actor); }
  else if (guilt && 0.6 * p.s.shame + 0.3 * p.s.fear + 0.2 * r() > 0.55) { // the wrong question gets the right answer
    guilt.said = true; const x = w.ev[guilt.ev], why = charge(w, x, p); push(p, 'file', 0.5, x.id); push(p, 'shame', -0.3, e.id); say(w, p, `Was asked about somebody else, and told them what ${he(p)} had done.`, e.id, 5); return tell(w, `"I have ${why}." So says ${p.name}.`, about); }
  else if (talk + 0.2 * p.s.hunger - 0.4 * eff(p, 'scruple') > 0.32) q = Object.entries(p.ties).map(([id, t]) => [P(w, id), t.warmth]).filter(([x, t]) => adult(x) && !x.dead && !x.gone && !x.held && t < 0).sort((a, b) => a[1] - b[1])[0]?.[0] ?? null;
  if (q) {
    if (src) (src.reported ??= {})[q.id] = 1; const wrong = src ? src.actor !== q.id : false, f = event(w, 'inform', { actor: p.id, target: q.id, about: q.id, source: src?.id, causes: [e.id], invented: src ? undefined : true, wrong: wrong || undefined, label: `the report against ${q.name}`, did: n => `informed on ${n}` });
    push(q, 'file', src ? 0.2 + 0.4 * src.offence : 0.3, f.id); push(p, 'shame', 0.35 * p.t.compassion, f.id); (p.sins ??= []).push({ ev: f.id, victim: q.id }); say(w, p, src ? `Was questioned at the police, and gave them ${call(w, p, q.id)}.` : `Was questioned at the police, and gave them a name so as to go home. The name was ${q.name}.`, f.id, 5);
    // A guard who is fond of the one who was named writes something else.
    if (warm(g, q) > 0.45 && eff(g, 'compassion') > g.t.conform) { push(q, 'file', -0.5, f.id); say(w, g, `Heard ${p.name} name ${call(w, g, q.id)}, and wrote that nothing had been said.`, f.id, 4); return tell(w, `${p.name} knew nothing.`, about); }
    return tell(w, `${p.name} says ${q.name} has ${src ? charge(w, src, p) : 'taken bread from the depot'}.`, about); }
  say(w, p, k ? `Was questioned at the police, and did not say what ${he(p)} knew about ${P(w, k.actor).name}.` : `Was questioned at the police, about things ${he(p)} knew nothing of.`, e.id, k ? 5 : 3); tell(w, talk < 0.1 ? `${p.name} would not answer.` : `${p.name} knew nothing.`, about);
}

function search(w, place) {
  const r = stream(w.seed, w.day, w.part, place, 'search'), H = alive(w).filter(p => homeOf(w, p) === place), group = 'household:' + place.slice(5), at = { place }; if (!H.length) return tell(w, 'The flat was empty.', at);
  const g = guard(w, place, 'search'); if (!g) return tell(w, 'Nobody was free to search.', at); at.by = g.id; const free = H.filter(p => !p.held && p !== g), owner = [...(free.length ? free : H)].sort((a, b) => adult(b) - adult(a) || b.stash - a.stash)[0], name = `${owner.name} ${owner.last}`; at.person = owner.id;
  const e = event(w, 'searched', { actor: g.id, target: owner.id, about: owner.id, place, pub: true, label: `the search at ${owner.name}'s`, mine: 'the search', fate: 'had the police in the flat', did: () => `searched ${owner.name}'s flat` });
  for (const p of free) { push(p, 'trust', -0.25, e.id); push(p, 'fear', 0.22, e.id); push(p, 'anger', 0.2, e.id); push(p, 'grievance', 0.15 * p.s.blame, e.id); } for (const p of atLiberty(w)) if (p.block === owner.block && !H.includes(p)) push(p, 'fear', 0.05, e.id);
  const kind = free.some(p => warm(g, p) > 0.45) && eff(g, 'compassion') > g.t.conform, n = H.reduce((s, p) => s + p.stash, 0);
  if (w.rules.modifiers['hidden-guest'] && has(w, group, 'hidden-guest') && r() < 0.75 && !kind) { detach(w, group, 'hidden-guest'); push(owner, 'file', 0.6, e.id); say(w, owner, `They found the stranger behind the wardrobe.`, e.id, 5); return tell(w, `A stranger was hidden at ${name}'s.`, at); }
  if (n < 1.6 || (kind && n < 8)) { if (n >= 1.6) say(w, g, `Found the food at ${owner.name}'s, and put it back.`, e.id, 4); return tell(w, `Found nothing at ${name}'s.`, at); }
  let took = 0; for (const p of H) { const x = p.stash * 0.8; p.stash -= x; took += x; push(p, 'hunger', 0.08, e.id); } push(owner, 'file', 0.3, e.id); say(w, owner, `The police went through the flat and carried out what ${he(owner)} had put by.`, e.id, 5);
  let given = took; if (g.t.greed > 0.55 && eff(g, 'scruple') < 0.5) { given = took * 0.5; g.stash += took - given; const t = event(w, 'theft', { actor: g.id, target: owner.id, offence: 0.4, causes: [e.id], place, label: 'the food that went missing in the search', did: () => 'kept half of what a search had found' }); if (r() < 0.6) learn(w, owner, { ev: t.id, actor: g.id }); }
  const d = Math.max(1, Math.round(given)); w.food += given; w.bookFood += given; tell(w, `Food for ${d} ${d > 1 ? 'days' : 'day'} at ${name}'s. It is in the depot.`, at);
}

function move(w, p, post) {
  if (p.dead || p.gone) return lost(w, p); if (p.held) return; const was = p.post, led = p.rank, e = event(w, 'moved', { target: p.id, about: p.id, pub: true, label: `${p.name} being moved`, mine: 'the new post', fate: 'was moved to other work', did: () => '' });
  p.post = post; p.rank = 0; p.skill = 0.25 + 0.35 * (p.skill ?? 0.3); push(p, 'strain', 0.15, e.id); push(p, 'grievance', (led ? 0.2 : 0.1) * p.s.blame, e.id); push(p, 'efficacy', -0.08, e.id); push(p, 'standing', led ? -0.35 : -0.05, e.id);
  for (const q of atLiberty(w)) if (q !== p && q.post === was && was) push(q, 'fatigue', 0.05, e.id); say(w, p, was ? `Was moved from one post to another by a slip of paper.` : `Was given a post by a slip of paper.`, e.id, 4);
}
function close(w, place, shut) {
  w.closed ??= {}; if (!shut) { delete w.closed[place]; return; } w.closed[place] = w.day; const e = event(w, 'closed', { pub: true, label: `the closing of ${CLOSABLE[place]}`, did: () => '' });
  for (const p of atLiberty(w)) { const kid = alive(w).some(q => q.household === p.household && q.t.age < 16), ill = alive(w).some(q => q.household === p.household && q.s.illness > 0.35);
    const x = place === 'hall' ? (p.faction === 'wards' ? 0.2 : kid ? 0.12 : 0.04) : place === 'clinic' ? (ill ? 0.3 : 0.06) : place === 'square' ? 0.08 : p.goal?.kind === 'leave' ? 0.3 : 0.03; push(p, 'grievance', x * (0.3 + 0.7 * p.s.blame), e.id); push(p, 'hope', -x, e.id); }
  for (const id in w.at) if (w.at[id].place === place && !w.at[id].pin && P(w, id).post !== place) Object.assign(w.at[id], { place: homeOf(w, P(w, id)), doing: 'rest' });
}
// Giving to one leaves out whoever is as ill, and the people who love them.
export function dose(w, p) {
  const by = boss(w, 'clinic'), at = { place: 'clinic', person: p.id, by: by?.id ?? null }; if (p.dead || p.gone) return lost(w, p); if (!w.work || w.work.meds < 1) return tell(w, `The cabinet was empty. ${p.name} got nothing.`, at);
  w.work.meds--; if (canBe(w, p, 'clinic') && !p.held) bring(w, p, 'clinic', 'ill'); const e = event(w, 'dose', { target: p.id, about: p.id, pub: true, label: `the dose ${p.name} got`, did: () => '' }); push(p, 'illness', -0.6, e.id); push(p, 'health', 0.1, e.id); push(p, 'trust', 0.2, e.id); p.workHarm = null;
  const q = alive(w).filter(q => q !== p && q.s.illness > 0.38).sort((a, b) => b.s.illness - a.s.illness || a.id - b.id)[0]; if (!q) return tell(w, `${p.name} got the dose.`, at);
  push(q, 'trust', -0.2, e.id); push(q, 'fear', 0.15, e.id); for (const x of atLiberty(w)) if (x !== p && kin(x.ties[q.id] || {}) && x.household !== p.household) { push(x, 'anger', 0.3, e.id); push(x, 'grievance', 0.18 * x.s.blame, e.id); if (warm(x, q) > 0.4) say(w, x, `The office sent the medicine to ${p.name}. ${Cap(call(w, x, q.id))} was as ill.`, e.id, 4); }
  tell(w, `${p.name} got the dose. ${q.name} did not.`, at);
}
function levy(w, to) { const was = w.send ?? 1; w.send = LEVY[to]; if (w.send === was) return; const less = w.send < was, e = event(w, 'levy-order', { pub: true, label: less ? 'the levy that stayed here' : 'the levy going out again', did: () => '' });
  for (const p of alive(w)) { const x = p.s.belief - 0.5 * p.s.blame - 0.15; push(p, 'trust', (less ? -0.18 : 0.12) * x, e.id); if (x < 0) push(p, 'hope', less ? 0.12 : -0.12, e.id); else push(p, 'fear', less ? 0.08 : -0.04, e.id); } }

// Rations, arrests, releases, patrols, the loudspeaker and petitions are in applyOrders (sim.js).
export function carryOut(w, a) {
  if (a.type === 'question') { if (a.about) ask(w, P(w, a.person), a.about, { guard, tell, lost }); else question(w, P(w, a.person)); } else if (a.type === 'search') search(w, a.home); else if (a.type === 'move') move(w, P(w, a.person), a.post); else if (a.type === 'medicine') dose(w, P(w, a.person));
  else if (a.type === 'close' || a.type === 'open') close(w, a.place, a.type === 'close'); else if (a.type === 'levy') levy(w, a.to); else throw new Error(`unknown order "${a.type}"`);
}
