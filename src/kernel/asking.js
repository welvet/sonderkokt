// Questioning somebody about something the player has already been shown. What they say goes into w.asked, true or not; `lie` and `ev` stay inside.
import { stream } from './rng.js';
import { push, eff } from './engine.js';
import { atLiberty, tie } from './world.js';
import { P, event, say, call, he, his, him, witnesses, learn } from './events.js';
import { bring, canBe } from './places.js';
import { insight } from './insight.js';
const adult = p => p.t.age >= 16, warm = (p, q) => p.ties[q.id]?.warmth ?? 0;
const here = q => !q.dead && !q.gone, TAKES = ['theft', 'hoard', 'falsify', 'profiteer'];
// A lie takes the shape of what is true, so that nothing in the answer tells one: what is said, whom it names and of what come up as often either way.
// says: how often somebody with nothing to hide says this although it is not so, for each subject (and how close the person asked about is).
// who, file, deed: weights for whom they name and of what. Fitted to true answers, by trying: change a rule for true ones, and test/asking.test.js says whether these still hold.
export const FIT = {
  'says.theft': { did: 0.039, self: 0.0046, home: 0.098, nothing: 0.14 },
  'says.missing': { left: 0.14, nothing: 0.9 },
  'says.bread': { did: 0.027, self: 0.005, hungry: 0.02, little: 0.15, nothing: 0.0052 },
  'says.person.home': { did: 0.0025, well: 0.32, nothing: 0.087 },
  'says.person.post': { did: 0.0025, well: 0.011, nothing: 0.9 },
  'says.person.block': { did: 0.00055, well: 0.017, nothing: 0.83 },
  'says.person.other': { did: 0.037, well: 0.9, nothing: 0.005 },
  'who.theft': { home: 0.049, post: 1, block: 0.47, other: 0.89 },
  'who.bread': { home: 0.032, post: 1, block: 0.04, other: 0.94 },
  'deed.bread': { theft: 1, hoard: 0.81, falsify: 60, profiteer: 1.1 },
  'deed.person': { theft: 1, hoard: 0.34, falsify: 23, shield: 0.91, 'light-crate': 2.8, press: 1.6, join: 0.38, papers: 0.59, 'fac-move': 1.2, 'false-report': 39, 'off-the-sheet': 16, sidejob: 0.084, secret: 0.18, 'fac-order': 4.2, silence: 2.2, 'crooked-book': 60, 'false-trade': 4.2 },
  'file.theft': { clean: 1, amber: 20, red: 5.7 },
  'file.bread': { clean: 1, amber: 60, red: 59 },
  'file.person': { clean: 1, amber: 11, red: 16 },
  'says.theft.lean': { did: 0.011, self: 0.001, home: 0.12, nothing: 0.25 },
  'says.missing.lean': { left: 0.095, nothing: 0.9 },
  'says.bread.lean': { did: 0.025, self: 0.0005, hungry: 0.092, little: 0.24, nothing: 0.0089 },
  'says.person.home.lean': { did: 0.0046, well: 0.3, nothing: 0.081 },
  'says.person.post.lean': { did: 0.0068, well: 0.0074, nothing: 0.9 },
  'says.person.block.lean': { did: 0.003, well: 0.023, nothing: 0.71 },
  'says.person.other.lean': { did: 0.035, well: 0.33, nothing: 0.005 },
  'who.theft.lean': { home: 0.13, post: 1, block: 0.23, other: 60 },
  'who.bread.lean': { home: 0.45, post: 1, block: 0.06, other: 2.6 },
  'deed.bread.lean': { theft: 1, hoard: 1.2, falsify: 60, profiteer: 1.7 },
  'deed.person.lean': { theft: 1, hoard: 9.2, falsify: 38, shield: 11, 'light-crate': 20, press: 4, join: 4.1, papers: 2.4, 'fac-move': 9.1, 'false-report': 60, 'off-the-sheet': 46, sidejob: 0.65, secret: 2.6, 'fac-order': 27, silence: 17, 'crooked-book': 60, 'false-trade': 43 },
  'file.theft.lean': { clean: 1, amber: 1.8, red: 1.9 },
  'file.bread.lean': { clean: 1, amber: 1.4, red: 3.4 },
  'file.person.lean': { clean: 1, amber: 2.2, red: 5.2 },
};
// Thin bread changes what people really do, so it changes what can be said of them.
const lean = w => (w.ration < 0.8 ? '.lean' : '');
const at = (t, k, d = 0.02) => FIT[t]?.[k] ?? d;
const kinOf = (p, q) => ['partner', 'child', 'parent', 'sibling'].includes(p.ties[q.id]?.kind), rel = (p, q) => q.household === p.household || kinOf(p, q) ? 'home' : p.post && q.post === p.post ? 'post' : q.block === p.block ? 'block' : 'other';
const pick = (r, L, f) => { let n = r() * L.reduce((s, x) => s + f(x), 0); for (const x of L) if ((n -= f(x)) < 0) return x; return L.at(-1) ?? null; };
// What this person knows of others that nobody has reported yet. pub counts here only if the deed was seen and the doer was not (a theft).
const knownOf = (w, p, f) => p.knows.map(k => ({ e: w.ev[k.ev], q: P(w, k.actor) })).filter(({ e, q }) => e.offence && e.did && e.type !== 'unreported' && (!e.pub || e.type === 'theft') && here(q) && !q.held && q !== p && !e.reported?.[q.id] && f(e, q));
const ownDeeds = (w, p, f) => (p.sins ?? []).map(s => ({ s, e: w.ev[s.ev] })).filter(({ s, e }) => e?.offence && e.type !== 'unreported' && e.actor === p.id && !s.said && f(e));
// Whom somebody would name who has to name somebody: a person they know, never one they are fond of.
const scape = (w, p, r, kind) => pick(r, Object.keys(p.ties).map(id => P(w, id)).filter(q => adult(q) && here(q) && !q.held && (warm(p, q) < 0.15 || rel(p, q) === 'home')), q => at('who.' + kind + lean(w), rel(p, q)) * at('file.' + kind + lean(w), insight(w, q).file) * (0.25 - Math.min(0.15, warm(p, q))));
// And of what: something that has been done here, by somebody of the same post or that anybody could have done.
const ANY = ['press', 'scavenge', 'profiteer', 'sidejob', 'papers', 'join'];
const done = (w, type) => w.ev.some(e => e.type === type && w.day - e.day < 30); // nobody is accused of what has not happened here yet
const deedFor = (w, q, r, takes, set) => { const seen = new Map(); for (const e of w.ev) { if (!e.offence || !e.did || e.pub || w.day - e.day > 30 || e.actor === q.id || e.type === 'unreported' || e.type === 'theft' || e.type === 'hoard' || !Number.isInteger(e.actor) || (takes && !TAKES.includes(e.type))) continue;
  const by = P(w, e.actor); if (!(by.post === q.post || ANY.includes(e.type))) continue; const s = e.did(); if (s && !/undefined/.test(s) && (by.sex === q.sex || !/\b(his|her|him|he|she)\b/.test(s))) seen.set(e.type, e); }
  const x = pick(r, [...['theft', 'hoard'].filter(t => done(w, t)).map(type => ({ type })), ...seen.values()], x => at(set, x.type)); return { deed: x.type, src: x.did ? x : null }; };

export function ask(w, p, about, { guard, tell, lost }) {
  const r = stream(w.seed, w.day, w.part, p.id, 'ask'); if (p.dead || p.gone) return lost(w, p);
  const place = p.held ? 'cells' : 'police'; if (w.asks?.spots?.some(s => s.id === p.id && s.day === w.day && s.part === w.part)) w.at[p.id].pin = false; if (!canBe(w, p, place)) return tell(w, `${p.name} is too ill to be moved.`, { person: p.id }); if (!p.held) bring(w, p, place, 'questioned');
  const g = guard(w, place, 'question', p); if (!g) return tell(w, `Nobody was there to question ${p.name}.`, { person: p.id });
  const e = event(w, 'questioned', { actor: g.id, target: p.id, about: p.id, place, pub: true, subject: about.kind, label: `the questioning of ${p.name}`, mine: 'the questioning', fate: 'was taken in for questions', did: n => `questioned ${n ?? p.name}` });
  const again = p.fetched?.length ?? 0, lately = (p.fetched ?? []).filter(d => w.day - d < 7).length; (p.fetched ??= []).push(w.day);
  // What it costs, whatever they say. Each further time within a week costs more and brings less.
  const k = 1 + 0.4 * lately; push(p, 'fear', 0.25, e.id); push(p, 'trust', -0.25 * k, e.id); push(p, 'anger', 0.2 * k, e.id); push(p, 'grievance', 0.15 * k * p.s.blame, e.id); push(p, 'strain', 0.08 * k, e.id); if (lately) push(p, 'health', -0.03 * lately, e.id);
  for (const q of atLiberty(w)) if (q !== p) { if (q.household === p.household) { push(q, 'fear', 0.12, e.id); push(q, 'anger', 0.1, e.id); push(q, 'grievance', 0.06 * k * q.s.blame, e.id); push(q, 'trust', -0.08, e.id); }
    else if (!p.held && (q.block === p.block || (p.post && q.post === p.post))) { push(q, 'trust', -0.02, e.id); push(q, 'fear', 0.02, e.id); if (p.ties[q.id] && q.ties[p.id]) q.ties[p.id].trust = Math.max(0, q.ties[p.id].trust - 0.08 * (1 + q.s.fear)); } }
  if (!p.held) { push(p, 'solitude', 0.12, e.id); push(p, 'repute', 0.08, e.id); }

  const talk = 0.25 + 0.5 * p.s.fear + 0.3 * p.t.conform + 0.2 * p.s.belief - 0.5 * eff(p, 'bold') - 0.12 * lately + 0.3 * (r() - 0.5), stiff = talk < 0.03 || eff(p, 'bold') > 0.72 && p.s.anger > 0.45, owns = 0.6 * p.s.shame + 0.3 * p.s.fear + 0.25 * eff(p, 'scruple') + 0.2 * r() > 0.56;
  const a = { id: `${w.day}-${w.part}-${p.id}`, day: w.day, part: w.part, place, who: p.id, by: g.id, about, kind: 'nothing', says: 'nothing', names: null, deed: null, lie: false, again, ev: e.id };
  const says = (kind, what, o) => Object.assign(a, { kind, says: what }, o), subject = Number.isInteger(about.person) ? P(w, about.person) : null;
  const name = (q, src, deed, lent) => { if (src && !lent) (src.reported ??= {})[q.id] = 1; const wrong = !!src && !lent && src.actor !== q.id;
    const f = event(w, 'inform', { actor: p.id, target: q.id, about: q.id, source: src?.id, causes: [e.id], invented: src && !lent ? undefined : true, wrong: wrong || undefined, label: `the report against ${q.name}`, did: n => `informed on ${n}` });
    push(q, 'file', src ? 0.2 + 0.4 * src.offence : 0.3, f.id); push(p, 'shame', 0.35 * p.t.compassion, f.id); (p.sins ??= []).push({ ev: f.id, victim: q.id }); witnesses(w, p, f, r, 0.1);
    say(w, p, src ? `Was questioned at the police, and gave them ${call(w, p, q.id)}.` : `Was questioned at the police, and gave them a name so as to go home. The name was ${q.name}.`, f.id, 5); a.report = f.id;
    if (warm(g, q) > 0.45 && eff(g, 'compassion') > g.t.conform) { push(q, 'file', -0.5, f.id); say(w, g, `Heard ${p.name} name ${call(w, g, q.id)}, and wrote that nothing had been said.`, f.id, 4); return says('nothing', 'nothing', { lie: true }); }
    // It does not stay in that room.
    if (!q.held && q.t.age > 11 && r() < 0.3) { push(q, 'fear', 0.2, f.id); push(q, 'secrecy', 0.1, f.id); learn(w, q, { ev: f.id, actor: p.id, how: `had heard ${his(q)} own name through the door of the police post, and seen who came out` }); tie(q, p.id).warmth = Math.max(-1, warm(q, p) - 0.25); }
    else push(q, 'fear', 0.08, f.id);
    return says('name', 'did', { names: q.id, deed, lie: !src || !!lent }); };
  const self = ({ s, e: x }) => { s.said = true; push(p, 'file', 0.35 + 0.4 * x.offence, x.id); push(p, 'shame', -0.3, e.id); say(w, p, `Was asked about it at the police, and said it had been ${he(p) === 'she' ? 'herself' : 'himself'}.`, e.id, 5); return says('answer', 'self', { names: p.id, deed: x.type }); };
  const quiet = what => {   say(w, p, `Was questioned at the police, and did not say what ${he(p)} knew${what ? ` about ${what}` : ''}.`, e.id, 5); push(p, 'secrecy', 0.12, e.id); return stiff ? says('refusal', 'refuses') : null; };
  const blank = () => { say(w, p, `Was questioned at the police, about things ${he(p)} knew nothing of.`, e.id, 3); return stiff ? says('refusal', 'refuses') : says('nothing', 'nothing'); };
  const near = q => 0.7 * Math.max(0, warm(p, q));

  // What is true for them, and whether they would rather not say it. Then what they say instead.
  const kind = about.kind, set = (kind === 'person' ? `person.${rel(p, subject)}` : kind) + lean(w); let truth = 'nothing', tell_ = null, hides = false, to = null;
  if (kind === 'theft') {
    const it = x => x.type === 'theft' && w.day - x.day < 12, mine = ownDeeds(w, p, it).at(-1) ?? null, k = knownOf(w, p, it).sort((x, y) => warm(p, x.q) - warm(p, y.q) || y.e.id - x.e.id)[0];
    if (mine) { truth = 'self'; hides = !owns; tell_ = () => self(mine); } else if (k) { truth = 'did'; hides = talk - near(k.q) <= 0.08; to = k.q; tell_ = () => name(k.q, k.e, 'theft'); } else if (r() < 0.45) truth = 'home';
  } else if (kind === 'missing') {
    const q = subject, knew = warm(p, q) > 0.2 || (p.holds ?? []).some(h => h.from === q.id) || (w.bonds ?? []).some(t => t.k === 'pact' && t.out && [t.a, t.b].includes(p.id) && [t.a, t.b].includes(q.id));
    if (knew) { truth = 'left'; hides = talk - 0.3 * Math.max(0, warm(p, q)) <= 0.15; to = q; tell_ = () => { says('answer', 'left'); push(p, 'file', 0.12, e.id); push(p, 'grief', 0.1, e.id); say(w, p, `Told the police that ${q.name} had meant to go for a long time. It could not hurt ${q.sex === 'f' ? 'her' : 'him'} now.`, e.id, 5); }; }
  } else if (kind === 'person') {
    const q = subject, k = here(q) ? knownOf(w, p, (x, y) => y === q).sort((x, y) => y.e.offence - x.e.offence)[0] : null; to = q;
    if (k) { truth = 'did'; hides = talk - near(q) <= 0.08; tell_ = () => name(q, k.e, k.e.type); } else if (q.kept && q.household === p.household) { truth = 'did'; hides = true; } else if (warm(p, q) > 0.1 && r() < 0.65) truth = 'well';
  } else {
    const H = atLiberty(w).filter(q => q.household === p.household), put = H.reduce((s, q) => s + q.stash, 0), mine = ownDeeds(w, p, x => TAKES.includes(x.type)).at(-1) ?? null, k = knownOf(w, p, x => TAKES.includes(x.type)).sort((x, y) => warm(p, x.q) - warm(p, y.q) || y.e.id - x.e.id)[0];
    if (k && talk - near(k.q) > 0.12) { truth = 'did'; tell_ = () => name(k.q, k.e, k.e.type); } else if (mine) { truth = 'self'; hides = !owns; tell_ = () => self(mine); }
    else if (put > 4) { truth = 'self'; hides = !owns; tell_ = () => { says('answer', 'self', { names: p.id, deed: 'hoard' }); push(p, 'file', 0.25, e.id); push(p, 'shame', -0.15, e.id); say(w, p, `Was asked about the bread at home, and said how much there was of it.`, e.id, 5); }; }
    else if (r() > 0.08) truth = H.some(q => q.s.hunger > 0.3) ? 'hungry' : 'little';
  }
  if (stiff && (hides || !tell_)) { if (hides) quiet(to?.name); else blank(); }
  else { // Somebody who hides it must say something else. Somebody with nothing to hide sometimes does, each thing as often as its figure says.
    const goat = kind === 'person' ? (here(subject) && !subject.held ? subject : null) : kind === 'missing' ? null : scape(w, p, r, kind), first = w.day < 5 && !w.people.some(q => q.s.hunger > 0.3 && !q.dead), none = !done(w, 'theft') && !done(w, 'hoard'), can = s => !(s === 'hungry' && first) && !(s === 'did' && none) && (s !== truth || s === 'did') && (s !== 'did' || (goat && !(hides && goat === to)));
    const L = Object.keys(FIT['says.' + set] ?? { nothing: 0 }), n = r() / (1.4 - eff(p, 'scruple')); let sum = 0, s = null;
    if (hides) s = pick(r, L.filter(can), s => at('says.' + set, s)) ?? 'nothing'; else if (!tell_) { s = L.find(s => (sum += at('says.' + set, s) * (s === 'did' && kind === 'person' && goat ? at('file.person' + lean(w), insight(w, goat).file) : 1)) > n) ?? null; if (s && !can(s)) s = null; }
    if (!s) { if (tell_) tell_(); else { blank(); if (truth !== 'nothing') says('answer', truth); } } else
    if (s === 'did') { const d = kind === 'theft' ? { deed: 'theft', src: null } : deedFor(w, goat, r, kind === 'bread', 'deed.' + kind + lean(w)); name(goat, d.src, d.deed, true); }
    else { if (hides) quiet(to?.name); else say(w, p, `Was questioned at the police, and said what would get ${him(p)} home soonest.`, e.id, 3);
      if (s === 'self') { push(p, 'file', 0.3, e.id); says('answer', 'self', { names: p.id, deed: kind === 'theft' ? 'theft' : 'hoard', lie: true }); } else says(s === 'nothing' ? 'nothing' : 'answer', s, { lie: true }); if (s === 'left') push(p, 'file', 0.12, e.id); }
  }
  // Hiding something once shows how it is done. Being fetched for nothing is not forgotten.
  if (a.lie && a.kind !== 'name') push(p, 'efficacy', 0.05, e.id); if (!a.lie && ['nothing', 'refusal'].includes(a.kind)) push(p, 'grievance', 0.06 * p.s.blame, e.id);
  Object.assign(e, { kind: a.kind, says: a.says }); (w.asked ??= []).push(a);
}
