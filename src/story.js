import { ln, pow } from './kernel/exact.js';
import { JOB, kin, makeWorld } from './kernel/world.js';
// A person's life as an outline. Nothing here is invented after the fact: every line was logged when it happened.
// chronicle is everything worth telling. outline picks the one or two threads that carry the life and leaves out the rest.
export function chronicle(w, p, min = 2) {
  const seen = {}; return p.diary.filter(d => d.weight >= min).filter(d => { const k = d.text.replace(/[A-Z][a-z]+/g, '*'); seen[k] = (seen[k] || 0) + 1; return seen[k] <= 2 || d.weight >= 5; });
}
// People are introduced as they were before the first day. The start of a world depends only on its seed, so it can be built again.
const starts = new WeakMap();
const start = w => { if (!starts.has(w)) starts.set(w, makeWorld(w.seed, w.rules, w.opts)); return starts.get(w); };
const TRAITS = { bold: ['fearless', 'timid'], compassion: ['tender-hearted', 'cold'], scruple: ['honest to a fault', 'loose with the truth'], conform: ['obedient', 'stubborn'], greed: ['grasping', 'content with little'], ambition: ['ambitious', 'without ambition'] };
// Which acts let a reader see a trait. With beats given, only traits that some chosen act bears out are named.
const LIES = ['inform', 'false-report', 'falsify', 'theft', 'blackmail', 'secret', 'bluff', 'false-trade', 'hoard'], HARM = ['attack', 'inform', 'refusal', 'docked', 'passedby', 'said', 'blackmail', 'brokenword'], KIND = ['gift', 'shield', 'amends', 'cellmercy', 'mercy', 'going-without', 'standin', 'taken-in', 'favour', 'loan', 'crutch', 'covered'];
const SHOWS = { bold: [['attack', 'sabotage', 'strike', 'speak', 'escape', 'shield', 'standin', 'mended'], ['refusal', 'silence', 'hush']], compassion: [KIND, HARM], scruple: [['understood', 'amends', 'testify', 'standin'], LIES], conform: [['doorstep', 'fac-order', 'questioning', 'docked'], ['strike', 'speak', 'sabotage', 'escape', 'petition']], greed: [['theft', 'profiteer', 'blackmail', 'bribe', 'requisition'], []], ambition: [['promotion', 'fac-leader', 'false-report', 'docked'], []] };
const traits = (p, beats) => Object.entries(TRAITS).map(([k, [hi, lo]]) => { const x = p.t[k], up = x > 0.5; return { x: Math.abs(x - 0.5), word: up ? hi : lo, n: beats ? beats.filter(n => n.p.id === p.id && n.e?.actor === p.id && n.shows && SHOWS[k][up ? 0 : 1].includes(n.e.type)).length : 1 }; })
  .filter(t => t.n && (!beats || t.x > 0.15)).sort((a, b) => b.x - a.x).slice(0, 2).map(t => t.word).join(' and ');
const wish = (w, p, beats) => { const g = p.goal, mine = beats.filter(n => n.p.id === p.id); if (g?.kind === 'leave' && mine.some(n => ['escape', 'pact'].includes(n.e?.type) && n.e.offence)) return 'wanted to get out of the district'; if (g?.kind === 'rise' && mine.some(n => n.e?.type === 'promotion')) return 'wanted to rise'; if (g?.kind === 'protect' && mine.filter(n => n.said.includes(g.who)).length > 1) return `wanted to keep ${w.people[g.who].name} safe`; return null; };
const job = p => p.post ? JOB[p.post][p.rank] : p.t.age < 16 ? 'a child' : 'no work';
export const intro = (w, now, beats) => { const w0 = start(w), p = w0.people[now.id] ?? now, all = Object.entries(p.ties).filter(([, t]) => kin(t)), part = beats ? all.filter(([id]) => beats.some(n => n.said.includes(+id) || n.p.id === +id)) : all, seen = part.length ? part : all, rest = all.length - seen.length;
  const own = traits(p, beats), want = beats && wish(w, p, beats), fam = seen.map(([id, t]) => `${t.kind} ${w.people[id].name}`); if (rest) fam.push(`and ${rest} more`);
  return `${p.name} ${p.last}, ${p.t.age}, ${job(p)}${own ? '; ' + own : ''}${want ? '; ' + want : ''}.${fam.length ? ' Family: ' + fam.join(', ') + '.' : ' Lives alone.'}`; };
// Own acts are written without a subject. A line counts as one if it opens with a past-tense verb.
const VERB = /^(?:[A-Z][a-z]+ed|Sat|Gave|Stole|Was|Reported|Went|Waited|Broke|Brought|Petitioned|Asked|Told|Had|Lied|Took|Did|Tried|Quarrelled|Learned|Heard|Came|Wanted|Began|Started|Signed|Followed|Still|Lived|Coughed|Understood|Stopped|Caught|Lost|Walked|Could|Noticed|Laughed|Said|Hid|Sold|Found|Kept|Ate|Cut|Wrote|Made|Saw|Knew|Taught|Paid|Dug|Got|Let|Put|Sent|Sang|Slept|Spoke|Stood|Swore|Threw|Woke|Wore|Left|Felt|Held|Built|Bought|Chose|Fed|Fell|Ran|Read|Drew|Drank|Drove|Forgot|Forgave|Hung|Led|Lay|Laid|Lit|Meant|Met|Rose|Set|Shook|Shut|Spent|Struck|Swept|Thought|Tore|Wept|Won|Would|Bit|Bent|Bled|Blew|Bore|Bound|Burnt|Crept|Dealt|Dreamt|Fought|Froze|Grew|Hit|Hurt|Knelt|Leant|Learnt|Lent|Rang|Rode|Sank|Sought|Spat|Split|Spread|Stuck|Stung|Swam|Swung|Withdrew|Never|Almost|Finally|Again)\b/;
export function sentence(p, text, name) { return VERB.test(text) ? `${name ? p.name : p.sex === 'f' ? 'She' : 'He'} ${text[0].toLowerCase()}${text.slice(1)}` : text; }
// --- Finding the thread ---
// Every line is a node. Two lines are tied when they come from the same event, when one event caused the other,
// when they concern the same person, or when one rule wrote both. A thread is what hangs together around one line.
const WORTH = { 2: 0.5, 3: 1, 4: 1.7, 5: 2.6 }, HOP = [0, 0.65, 0.4, 0.22];
const GRAVE = ['arrest', 'release', 'death', 'escape'];
const involved = e => e ? [e.actor, e.target, e.about].filter(x => typeof x === 'number') : [];
const personal = e => !!e && involved(e).length > 0; // the ration cut touches everyone and ties nothing together
const parents = e => [...new Set([e.source, ...e.causes])].filter(x => typeof x === 'number');
function ancestors(w, id) { // event id -> hops, not passing through what happened to everybody
  const far = new Map(); let edge = [id];
  for (let h = 1; h < HOP.length; h++) { const next = []; for (const i of edge) for (const c of parents(w.ev[i])) if (c !== id && !far.has(c) && personal(w.ev[c])) { far.set(c, h); next.push(c); } edge = next; }
  return far;
}
const names = new WeakMap();
function named(w, text) { if (!names.has(w)) names.set(w, new Map(w.people.map(p => [p.name, p.id]))); const N = names.get(w); return [...new Set((text.match(/[A-Z][a-z]+/g) || []).map(x => N.get(x)).filter(x => x !== undefined))]; }

const LITTLE = new Set('a an the to of in on at for and it was had he she him her his that not with from by said would be not'.split(' '));
const words = n => new Set((n.d.text.toLowerCase().match(/[a-z]+/g) || []).filter(x => !LITTLE.has(x)));
// The same moment told from both sides, with nothing new in the second telling.
const mirrored = (w, a, b) => { const own = a.p === b.p; if (own && !a.e || a.d.day !== b.d.day || a.d.by !== b.d.by || a.e !== b.e || a.e?.type === 'escape') return false; if (a.e?.type === 'death') return [a, b].every(n => n.d.text.includes(a.e.fate)); const A = words(a), B = words(b), N = new Set(w.people.map(p => p.name.toLowerCase())); for (const S of [A, B]) for (const x of S) if (N.has(x)) S.delete(x);
  const both = [...A].filter(x => B.has(x)).length; return both >= (own ? 0.7 : 0.4) * Math.min(A.size, B.size); };
const shape = n => n.d.text.replace(/[A-Z][a-z]+/g, '*');
// How seldom a line of this kind is written about anybody. The odd, specific ones are what a reader remembers.
const rare = new WeakMap();
function odd(w, d) {
  const key = d => d.by === 'kernel' ? d.text.replace(/[A-Z][a-z]+|\d+/g, '*') : d.by;
  if (!rare.has(w)) { const m = new Map(); for (const p of w.people) for (const k of new Set(p.diary.map(key))) m.set(k, (m.get(k) || 0) + 1); rare.set(w, m); }
  const many = rare.get(w).get(key(d)) || 1, detail = Math.min(1, d.text.length / 110); return Math.max(0, 1 - ln(many) / ln(14)) * (0.4 + 0.6 * detail); // 1: nobody else has it
}
const VAGUE = new Set('about after again always asked before began could down every food from have into kept knew more never nothing other over police said shared their them then there they told took until went were what when which while with work would'.split(' '));
const rareWords = d => new Set((d.text.match(/\b[a-z]{4,}\b/g) || []).filter(x => !VAGUE.has(x)));
function nodes(w, ps) {
  const out = [];
  for (const p of ps) { const told = new Set(chronicle(w, p)); p.diary.forEach((d, i) => {
    const e = typeof d.ev === 'number' ? w.ev[d.ev] : null, said = named(w, d.text).filter(x => x !== p.id), rule = w.rules.all[d.by];
    // A line may cite an event without showing it. Then the tie is weaker, because the reader cannot see it.
    const shows = !!e && (e.by === d.by || [e.label, e.mine].some(l => l && d.text.includes(l)) || involved(e).some(x => said.includes(x)) || GRAVE.includes(e.type) && rule?.kind !== 'line');
    out.push({ p, d, i, e: personal(e) ? e : null, shows, said, who: [...new Set([...said, ...(shows ? involved(e).filter(x => x !== p.id) : [])])], up: personal(e) ? ancestors(w, e.id) : new Map(), told: told.has(d), line: rule?.kind === 'line' });
  }); }
  const both = ps.length > 1 ? new Set(out.filter(a => a.e && out.some(b => b.p !== a.p && b.e === a.e)).map(a => a.e)) : new Set();
  for (const n of out) { const { p, d, e } = n;
    const idle = e?.actor === p.id && n.shows && !out.some(m => m.p === p && m.i > n.i && (m.e === e || m.up.has(e.id))); // begun, and nothing ever came of it
    // The line leans on something that happened earlier and that this life never logged: an answer without the question, or "knowing what she had done".
    const before = m => m.p === p && m.i < n.i, asked = e && e.actor === undefined && parents(e).map(i => w.ev[i]).filter(c => c.actor === p.id), told = l => l && d.text.includes(l);
    const adrift = !!e && (asked.length > 0 && !asked.some(c => out.some(m => before(m) && m.e === c)) || e.by !== d.by && d.day - e.day > 1 && !out.some(m => before(m) && m.e === e) && !told(e.label) && !told(e.mine) && !told(e.did?.(w.people[e.target]?.name)));
    n.touch = ps.length > 1 && (n.who.some(x => x !== p.id && ps.some(q => q.id === x)) || both.has(e));
    n.odd = d.weight >= 3 && !adrift ? odd(w, d) : 0;
    n.worth = (0.85 + 0.8 * n.odd) * (WORTH[Math.min(5, Math.floor(d.weight))] ?? 0.3) * (e?.actor === p.id && n.shows ? 1.25 : 1) * (n.line ? 0.75 : 1) * (idle ? 0.7 : 1) * (adrift ? 0.4 : 1) * (e && (p.turned?.ev === e.id || p.goal?.ev === e.id) ? 1.15 : 1) * (ps.length > 1 ? (n.touch ? 1.7 : 0.8) : 1); }
  return out;
}
function bond(a, b) {
  let miss = 1; const add = x => { miss *= 1 - x; }, dim = (a.shows ? 1 : 0.45) * (b.shows ? 1 : 0.45);
  if (a.e && b.e) { if (a.e === b.e) add(0.75 * dim); else { const h = Math.min(a.up.get(b.e.id) ?? 9, b.up.get(a.e.id) ?? 9); if (h < HOP.length) add(HOP[h] * dim); } }
  if (a.p === b.p) { const same = a.who.filter(x => b.who.includes(x)); if (same.length) add(Math.max(...same.map(x => { const t = a.p.ties[x]; return (t && kin(t) ? 0.3 : 0.45) * (a.said.includes(x) && b.said.includes(x) ? 1 : 0.7); }))); }
  else if (a.touch && b.touch) add(0.4);
  if (a.p === b.p && a.d.by === b.d.by && a.d.by !== 'kernel' && !a.line) add(a.e && a.e === b.e ? 0.3 : 0.12);
  return 1 - miss;
}
// How strongly each line belongs with line s: the best chain of ties between them.
function belong(ties, s) {
  const rel = ties[s].slice(); rel[s] = 1;
  for (let k = 0; k < 2; k++) { const old = rel.slice(); for (let i = 0; i < rel.length; i++) for (let j = 0; j < rel.length; j++) { const x = old[j] * ties[j][i] * 0.9; if (x > rel[i]) rel[i] = x; } }
  return rel;
}
function thread(ns, ties, used = new Set(), want = () => true) {
  let best = null;
  ns.forEach((n, s) => { if (!n.told || n.d.weight < 3 || used.has(n) || !want(n)) return;
    const rel = belong(ties, s), v = ns.map((m, i) => [m, m.told && !used.has(m) ? rel[i] * rel[i] * m.worth : 0]).filter(x => x[1] > 0.15).sort((a, b) => b[1] - a[1]).slice(0, 14);
    const ds = v.map(x => x[0].d.day), span = Math.max(...ds) - Math.min(...ds), score = v.reduce((t, x) => t + x[1], 0) * (0.6 + 0.4 * Math.min(1, span / 20)) * (0.8 + 0.2 * Math.min(1, n.worth / 2));
    if (!best || score > best.score) best = { score, rel, seed: n }; });
  return best;
}
const KNOWN = new Set('Capital Block Ledger Wards Vigil Door Administrator Administration Founders Inspector'.split(' '));
const NUM = { one: 1, two: 2, three: 3, four: 4, five: 5, six: 6, seven: 7, eight: 8, nine: 9, ten: 10 };
const promised = n => { const m = n.d.text.match(/\bin (\w+) days?\b/i); return m && NUM[m[1].toLowerCase()] ? n.d.day + NUM[m[1].toLowerCase()] : 0; };
const outcome = (mine, at, n) => mine.find((m, i) => i > at && (m.e === n.e || m.e && parents(m.e).includes(n.e.id)) && (m.shows || m.d.by.split('/')[0] === n.d.by.split('/')[0]) && m.d.day >= promised(n) - 1);
// What a line needs in order to be understood, and what would mislead if it were left out.
function needs(w, ns, n) {
  const mine = ns.filter(m => m.p === n.p), at = mine.indexOf(n), out = [], first = id => mine.find((m, i) => i < at && m.e?.id === id && m.shows);
  if (n.e && (n.shows || !n.line)) {
    out.push(first(n.e.id)); // the start of the same business
    const cs = parents(n.e).map(first).filter(Boolean); out.push(...(n.e.type === 'release' ? cs : cs.slice(0, 1)));
    const later = mine.filter((m, i) => i > at && m.e === n.e && m.shows && m.told && m.d.weight >= 4); out.push(later.at(-1)); // how it came out
  }
  const day = +(n.d.text.match(/\bday (\d+)/)?.[1] ?? 0); // "as she had on day 24"
  const that = day && mine.filter(m => m.d.day === day && m.e?.actor === n.p.id && m.e.offence && m.shows);
  if (day) out.push(mine.filter(m => m.d.day === day && m.d.weight >= 2 && m.who.some(x => n.who.includes(x))).sort((a, b) => (n.up.has(b.e?.id) - n.up.has(a.e?.id)) || b.d.weight - a.d.weight)[0] ?? that[0]);
  // Two other people named together ("Ruben's letter to Milan"): where that began. One named without the event: what this person had done to them.
  const pack = n.d.by.split('/')[0], prior = mine.slice(0, at);
  if (n.said.length > 1 && pack !== 'kernel') out.push(prior.find(m => m.d.by.split('/')[0] === pack && m.d.weight >= 3 && n.said.every(x => m.said.includes(x))));
  if (!n.line) for (const x of n.said) if (!involved(n.e).includes(x)) { const m = prior.filter(m => m.shows && m.d.weight >= 4 && m.e?.actor === n.p.id && (m.e.target === x || m.e.about === x)).at(-1); if (m) { out.push(m); break; } }
  // Becoming lovers, before "his lover Bruno".
  for (const x of n.said) if (new RegExp(`lover ${w.people[x].name}\\b`).test(n.d.text)) out.push(prior.find(m => m.said.includes(x) && m.d.text.includes('became lovers')));
  // Somebody who is not one of the fifty (a newborn, a dead brother): the line that first named them.
  for (const x of n.d.text.match(/(?<=[a-z,] )[A-Z][a-z]+/g) || []) if (!KNOWN.has(x) && !named(w, x).length) out.push(prior.find(m => m.d.weight >= 3 && m.d.text.includes(x)));
  // No event to follow: an earlier line by the same pack that shares its unusual words ("the sheet", "minutes").
  if (!n.e && pack !== 'kernel') { const mineW = rareWords(n.d); out.push(prior.filter(m => !m.e && m.d.by !== n.d.by && m.d.by.split('/')[0] === pack && m.d.weight >= 3 && [...rareWords(m.d)].filter(x => mineW.has(x)).length >= 2).at(-1)); }
  // An illness that kills, or that is hidden, was seen before.
  if (n.e?.type === 'death' && n.e.about === n.p.id && ['illness', 'wasting'].includes(n.e.how)) out.push(prior.filter(m => m.d.weight >= 1.5 && n.d.day - m.d.day < 25 && /\b(cough|coughed|fever|blood)\b/.test(m.d.text)).at(-1));
  if (/\b(handkerchief|cough)\b/.test(n.d.text)) out.push(prior.find(m => /\b[Cc]oughed\b/.test(m.d.text)));
  // A day was named. What became of it?
  if (n.e && promised(n)) out.push(outcome(mine, at, n));
  // Dead in the cells, or home from them: the arrest before it has to be there.
  if (['release', 'death'].includes(n.e?.type) && n.shows) { const b = mine.slice(0, at).filter(m => m.shows && ['arrest', 'release'].includes(m.e?.type) && m.e.about === n.e.about).at(-1); if (b?.e.type === 'arrest') out.push(first(b.e.id)); }
  // Taken, and home again: neither is true without the other.
  if (n.e?.type === 'arrest' && n.shows) out.push(mine.find((m, i) => i > at && m.e?.type === 'release' && m.e.about === n.e.about && m.shows));
  return out.filter(Boolean);
}
function close(w, ns, n, have) { const add = new Set(), todo = [n]; while (todo.length) { const x = todo.pop(); if (have.has(x) || add.has(x)) continue; add.add(x); todo.push(...needs(w, ns, x)); } return add; }
const fate = (ns, p, id) => ns.filter(m => m.p === p && m.shows && ['death', 'escape', 'arrest'].includes(m.e?.type) && (m.e.about ?? m.e.target ?? m.e.actor) === id && m.d.weight >= 4).at(-1);

export function select(w, ps) {
  const ns = nodes(w, ps), told = ns.filter(n => n.told); if (told.length <= 6 * ps.length) return told;
  const ties = ns.map(a => ns.map(b => a === b ? 0 : bond(a, b))), two = ps.length > 1, max = two ? 28 : 20, goal = Math.min(two ? 23 : 15, Math.round(told.length * 0.4) + 3);
  const keep = new Set(), cast = new Set(ps.map(p => p.id));
  const grow = (rel, upto, floor, ok = () => true) => { const no = new Set(); while (keep.size < upto) {
    let top = null; ns.forEach((n, i) => { if (!n.told || keep.has(n) || no.has(n) || !ok(n) || rel[i] < floor) return;
      const day = [...keep].filter(m => m.d.day === n.d.day).length, fresh = n.who.filter(x => !cast.has(x)).length, said = shape(n), same = [...keep].some(m => m.p === n.p && shape(m) === said), again = [...keep].filter(m => m.p === n.p && m.d.by === n.d.by && n.d.by !== 'kernel' && !(n.e && m.e === n.e)).length;
      const v = rel[i] * n.worth * pow(0.75, day) * pow(0.7, fresh) * pow(0.65, again) * (same ? 0.4 : 1); if (!top || v > top.v) top = { n, v }; });
    if (!top || top.v < 0.3) break;
    const add = close(w, ns, top.n, keep); if (keep.size + add.size > max - 2) { no.add(top.n); continue; }
    for (const m of add) { keep.add(m); for (const x of m.who) cast.add(x); } } };
  const one = thread(ns, ties); if (!one) return told.slice(0, goal);
  grow(one.rel, Math.round(goal * 0.7), 0.22); const main = new Set(keep);
  // For two people each must have a share. Otherwise a second thread is added only if it is nearly as strong.
  const thin = two ? ps.find(p => [...keep].filter(n => n.p === p).length < goal * 0.3) : null;
  const other = thread(ns, ties, keep, thin ? n => n.p === thin : undefined);
  if (other && (thin || other.score > 0.45 * one.score)) grow(other.rel, goal, 0.3, thin ? n => n.p === thin : undefined);
  // A few lines nobody else has, about the same people or about this person alone.
  const strike = new Set(ps.flatMap(p => { const from = Math.min(...[...main].map(n => n.d.day)), to = Math.max(...[...main].map(n => n.d.day)), first = p.past && told.find(n => n.p === p && n.d.by === w.rules.pasts[p.past.kind]?.key);
    return [first, ...told.filter(n => n.p === p && !keep.has(n) && n !== first && n.odd > 0.35 && n.d.day <= to && (n.d.day >= from || n.d.weight >= 4) && n.said.every(x => cast.has(x) || kin(p.ties[x] ?? {}))).sort((a, b) => b.odd * b.worth - a.odd * a.worth)].filter(Boolean).slice(0, two ? 2 : 3); }));
  for (const n of strike) { const add = close(w, ns, n, keep); if (add.size <= 3 && keep.size + add.size <= max - 1) for (const m of add) { keep.add(m); main.add(m); for (const x of m.who) cast.add(x); } }
  grow(one.rel, goal, 0.15);
  // Nothing after the thread has ended, unless the thread needs it.
  const last = Math.max(...[...main].map(n => n.d.day)); if (!thin) for (const n of [...keep]) if (n.d.day > last && !main.has(n) && ![...keep].some(m => m !== n && needs(w, ns, m).includes(n))) keep.delete(n);
  // What became of them: the person, and anyone who mattered more than once.
  const must = n => { if (n) { const had = keep.delete(n); for (const m of close(w, ns, n, keep)) keep.add(m); if (had) keep.add(n); } };
  for (const p of ps) { if (p.dead || p.gone || p.held) must(fate(ns, p, p.id)); 
    const c = {}; for (const n of keep) if (n.p === p) for (const x of n.who) c[x] = (c[x] || 0) + 1;
    for (const x in c) if (c[x] > 1 && keep.size < max - 1 && (w.people[x].dead || w.people[x].gone || w.people[x].held)) must(fate(ns, p, +x)); }
  // The step before a name can be used as it is used here.
  for (const n of [...keep]) if (keep.size < max + 2) must(n);
  const all = ns.filter(n => keep.has(n)), fuller = (a, b) => b.d.weight - a.d.weight || b.d.text.length - a.d.text.length || ps.indexOf(a.p) - ps.indexOf(b.p) || a.i - b.i;
  return all.filter(n => !all.some(m => m !== n && mirrored(w, m, n) && fuller(m, n) < 0) && !(n.e?.type === 'arrest' && n.d.text.endsWith(`${w.people[n.e.about]?.name} ${n.e.fate}.`) && all.some(m => m !== n && m.p === n.p && m.e === n.e && m.d.day === n.d.day && m.d.text.includes('was arrested'))));
}
// Who someone was to this person when it began. A tie nobody knows about is not given away here.
function gloss(w, p, id, lover, ps) {
  const w0 = start(w), a = w0.people[p.id], b = w0.people[id], t = a.ties[id]; if (ps.some(q => kin(w0.people[q.id].ties[id] ?? {}))) return null;
  const work = b.post ? JOB[b.post][b.rank] : b.t.age < 16 ? 'child' : null, art = s => (/^[aeiou]/.test(s) ? 'an ' : 'a ') + s;
  const tie = lover ? '' : t?.kind === 'friend' ? 'a friend' : t?.kind === 'rival' ? 'an old rival' : null;
  return [tie, work && art(work), tie === null && (a.household === b.household ? 'who shared the flat' : a.post && a.post === b.post ? 'from the same shift' : a.block === b.block ? 'from the same block' : null)].filter(Boolean).join(', ') || null;
}
// --- What the reader has to be told ---
// These notes say only what the event log holds: why an act was done, that somebody was free again, what became of a plan.
const label = (w, c, p) => { const l = c.about === p.id && c.mine ? c.mine : c.label, own = p.sex === 'f' ? 'her' : 'his', him = p.sex === 'f' ? 'her' : 'him'; // "over the report against her", not her name twice
  return l.startsWith(`${p.name}'s `) ? own + l.slice(p.name.length + 2) : l.endsWith(` ${p.name}`) ? l.slice(0, -p.name.length) + him : l; };
function reason(w, e, p, text) {
  if (typeof e.actor !== 'number') return null;
  const told = parents(e).map(i => w.ev[i]), said = c => [c.label, c.mine].some(l => l && text.includes(l)); if (told.some(c => said(c) || text.includes(`on day ${c.day}`))) return null;
  // In a report to the police, what the other one did is what was reported, not why. What counts is what was done to the one who acted, or to somebody close.
  const A = w.people[e.actor], done = c => [c.target, c.about].filter(x => typeof x === 'number'), rank = c => !c.label || c.label === c.type || c.actor === e.actor || ['questioning', 'pact'].includes(c.type) || e.type === 'inform' && c.actor === e.target ? 0
    : done(c).includes(e.actor) ? 3 : done(c).some(x => x !== e.target && (kin(A.ties[x] ?? {}) || (A.ties[x]?.warmth ?? 0) > 0.4)) ? 2 : ['ration', 'shortage', 'claim', 'quota', 'requisition'].includes(c.type) ? 1 : 0;
  const c = told.filter(rank).sort((a, b) => rank(b) - rank(a))[0]; return c ? { c, text: label(w, c, A) } : null;
}
function notes(w, beats) {
  const out = new Map(beats.map(n => [n, { before: [], after: [] }])), told = new Set(), freed = new Set(); let whys = 0; const most = beats.length > 20 ? 6 : 4;
  beats.forEach((n, at) => { const { p, d, e } = n, note = out.get(n), text = d.text, earlier = beats.slice(0, at), later = beats.slice(at + 1);
    // Taken in one line and at home in another.
    for (const x of n.said) { const N = w.people[x].name; if (ps1(beats, x) || text.includes(`${N}'s arrest`)) continue;
      const back = w.ev.filter(v => v.type === 'release' && v.about === x && v.day <= d.day).at(-1); if (!back || freed.has(back.id)) continue; const a = w.ev[back.causes[0]]; if (!a) continue;
      const known = earlier.some(m => m.d.day >= a.day && (m.e === a || m.d.text.includes(`${N}'s arrest`))) , seen = earlier.some(m => m.e === back) || n.e === back, again = w.ev.some(v => v.type === 'arrest' && v.about === x && v.day > back.day && v.day < d.day);
      if (known && !again) { freed.add(back.id); if (!seen && back.day > a.day) note.before.push(`${N} had been released${back.day === d.day ? '' : ` on day ${back.day}`}.`); } }
    if (e && !told.has(e.id) && n.shows) { told.add(e.id);
      // "Heard about Runa": what about her?
      const X = w.people[e.about ?? e.target]; if (e.fate && X && X !== p && X.id !== e.actor && !earlier.some(m => m.d.text.includes(X.name) && m.d.text.includes(e.fate)) && text.includes(X.name) && ![e.fate, e.label, e.did?.(X.name), `${X.name}'s death`, `${X.name}'s arrest`, 'was arrested'].some(l => l && text.includes(l)) && ['death', 'arrest', 'accident'].includes(e.type)) note.before.push(`${X.name} ${e.fate}${e.day < d.day ? ` on day ${e.day}` : ''}.`);
      const kill = e.type === 'death' && typeof e.actor === 'number' ? e : null, act = kill && w.ev[e.source]?.actor === e.actor ? w.ev[e.source] : e, N = kill && w.people[kill.actor].name;
      const grave = kill || (e.offence ?? 0) >= 0.3, found = grave && whys < most && (kill || e.actor === p.id || text.includes(w.people[e.actor]?.name)) ? reason(w, act, p, text) : null, why = found && !earlier.some(m => m.e === found.c && d.day - m.d.day < 3) ? found.text : null;
      const open = kill && kill.actor !== p.id && !text.includes(N) && !later.some(m => m.d.text.includes(N) && (m.e === act || m.e === e));
      if (e.type === 'death' && !kill && e.about === p.id && ['illness', 'hunger', 'grief'].includes(e.how)) { const c = parents(e).map(i => w.ev[i]).find(c => c.about === p.id); if (c && !text.includes(c.label)) note.after.push(`It had begun with ${label(w, c, p)}.`); }
      if (open) note.after.push(`It was ${N} who did it${why ? `, over ${why}` : ''}.`); else if (why && (!kill || text.includes(N))) note.after.push(e.actor === p.id ? `Behind it was ${why}.` : `${w.people[act.actor].name} had done it over ${why}.`); if (why) whys++;
      if (e.type === 'pact' && e.offence && e.target === p.id && e.did) note.after.push(`They had ${e.did()}.`); }
    // A plan with a day, and no line that says how it ended.
    const due = e ? promised(n) : 0, last = w.day; if (due && !earlier.some(m => m.e === e) && !later.some(m => m.d.day >= due - 1 && (m.e === e || m.e && parents(m.e).includes(e.id)))) {
      const other = [e.actor, e.target].find(x => typeof x === 'number' && x !== p.id), on = (x, day) => { const v = w.ev.filter(v => ['arrest', 'release'].includes(v.type) && v.about === x && v.day <= day).at(-1); return v?.type === 'arrest'; };
      const end = Math.min(due, last), who = [p.id, other].filter(x => x !== undefined).map(x => w.people[x]), dead = who.find(q => q.dead && q.dead <= end), gone = who.find(q => q.gone && q.gone <= end), held = who.find(q => on(q.id, end));
      if (due > last) { note.after.push(`That was to be day ${due}, and the month ended first.`); return; }
      const fate = dead ? `${dead.name} was dead by then.` : gone ? `${gone.name} was gone by then.` : held ? `${held.name} was in the cells.` : null;
      if (fate) { note.end = fate; note.due = due; } }
  });
  return out;
}
const ps1 = (beats, x) => beats.some(n => n.p.id === x);
// A month in which little happened is not a story. quiet says so, and the caller can ask about somebody else.
export function telling(w, ps) {
  const beats = select(w, ps), linked = beats.filter(n => beats.some(m => m !== n && bond(m, n) >= 0.25)), n = ps.length, weight = linked.reduce((t, m) => t + m.worth, 0);
  return { beats, weight, quiet: linked.length < 4 * n || weight < 9.5 * n };
}
export function outline(w, ps, { quiet = false } = {}) {
  const { beats, quiet: little } = telling(w, ps); if (little && !quiet) return ps.map(p => '- ' + intro(w, p)).join('\n') + '\n\n(A quiet month: too little happened, or too little of it hung together, to tell as a story.)\n';
  const days = {}, met = new Set(ps.map(p => p.id)), extra = notes(w, beats), ends = {}; for (const n of beats) { (days[n.d.day] ??= []).push(n); const x = extra.get(n); if (x.end) (ends[x.due] ??= []).push([n, x.end]); }
  for (const d in ends) days[d] ??= [];
  let s = ps.map(p => '- ' + intro(w, p, beats)).join('\n') + '\n\n';
  for (const [day, xs] of Object.entries(days)) { let prev = null; const out = [];
    for (const n of xs) { const { p, d, said } = n, x0 = extra.get(n);
      // Say the name again when "he" could be somebody else.
      const name = ps.length > 1 || !prev || x0.before.length > 0 || prev.said.some(x => w.people[x].sex === p.sex); let t = (ps.length > 1 && !VERB.test(d.text) ? `[${p.name}] ` : '') + sentence(p, d.text, name), after = '';
      for (const x of said) { if (met.has(x)) continue; met.add(x); const q = w.people[x], g = gloss(w, p, x, new RegExp(`lover ${q.name}\\b`).test(t), ps); if (!g) continue;
        const at = new RegExp(`\\b${q.name}\\b(?!')`); if (at.test(t)) t = t.replace(at, `${q.name} (${g})`); else after += ` ${q.name} was ${g}.`; }
      out.push([...x0.before, t + after, ...x0.after].join(' ')); prev = { said: [...said, ...named(w, x0.after.join(' '))] };
    }
    for (const [n, end] of ends[day] ?? []) out.push(`${n.d.day === +day ? '' : `This was the day set on day ${n.d.day}. `}${end}`);
    s += `Day ${day}. ${out.join(' ')}\n`; }
  return s;
}
export const richness = (w, p) => chronicle(w, p).reduce((s, d) => s + (d.weight >= 4 ? 2 : 1), 0);
