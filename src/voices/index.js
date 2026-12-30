// Short spoken lines for the day the simulation has just run. Reads the world, never writes to it, and needs no files.
//   const v = makeVoices(w);        once per run
//   stepPart(w, orders); v.hear(w)  lines of every part not heard yet: { id, day, part, speaker, listener, text, place, inside, scene, answers }
//   v.report(w)                     the morning report, after the morning part
//   v.letters(w)                    what the Capital and the office have written since the last call
//   v.urgent(w, { kind, who, about }), v.ending(w)
// speaker and listener are ids of people. In written texts the speaker can also be 'capital' or 'office'.
import { stream } from '../kernel/rng.js';
import { PARTS, PLACES } from '../map.js';
import days from './lines/days.js';
import deeds from './lines/deeds.js';
import office from './lines/office.js';
import { small } from './lines/small.js';
import turns from './lines/turns.js';
import missing from './lines/absence.js';
import secrets from './lines/hidden.js';
import chains from './lines/chains.js';
import ways from './lines/ways.js';
import own_, { children } from './lines/own.js';
import answers, { childAnswers } from './lines/answers.js';
import { parse, parseWays, pool, fits, fill, slotsOf, address, isKin, spoken, MAX } from './say.js';
import { makeThreads } from './threads.js';
import { TURN } from './chains.js';
import { makeOwn, kinOf } from './own.js';
import { makeKeep } from './keep.js';
import quiz from './lines/quiz.js';
import { makeQuiz } from './quiz.js';
import { makeAsks } from './asks.js';
import { makeRoom, veiled } from './room.js';
import { WAYS, LETTERS, wayOf, suits } from './habits.js';
import { EAR, fromEvent, fromKnowledge, fromDiary, lasting, idle } from './claims.js';
parse(days); parse(deeds); parse(office); parse(small); parse(turns); parse(missing); parse(secrets); parse(chains); parse(children); parse(childAnswers); parseWays(ways, LETTERS); parseWays(own_, LETTERS); parseWays(answers, LETTERS); parseWays(quiz, LETTERS);

const ROOM = { morning: 1, work: 2, evening: 3, night: 1, sleep: 0 };  // lines on an ordinary day
const SPACE = { morning: 1, work: 2, evening: 3, night: 1, sleep: 0 }; // and at most, when a lot has happened
const LATE = new Set(['attack.victim', 'doorstep.guard', 'accident.to', 'released', 'speak.hush', 'gift.to']);
const LETTER = 100, SIDE = 14;
const HOME = /boots\?|my boots\./, GAP = 3; // asked of the one you live with; days without a word before somebody we follow is looked for
// Lines somebody remembers from one run to the next. Each of them is there in about one run of four.
const RARE = /upside down|hated (the )?snow|do the stairs|did the stairs|without (a|his|her|\{his\}) (coat|scarf)|They said, who|The one with the|counted the lit windows|summer shoes|a bowl too many|crossed me out|They were busy|laughed at me once|had the other key|has the other key|only ever said good morning|say I've fed the stove|kept (some|the) soup down/i;
const alive = p => !p.dead && !p.gone;

// Lines that take it for granted that somebody is here: not said of whoever is gone or dead, and most of them not of whoever is in the cells.
const HERE = /^(inform|mid\.(sore|nothing|owing|back|well)|eco\.(price|crumbs|hush|paid|owed|lent|count)|noe\.(crumbs|affair)|pri\.|cru\.|theft|hoard|armband|attack|nam\.(sense|cut|kind)|deb\.|hid\.(?!\w+\.away)|promotion|failing|nurse|better|speak|outburst|shield|aff\.|hus\.asked|gift|loan|blackmail|favour|fetched)/, OUT = /^(fetched|inform\.nothing|mid\.(sore|nothing|back|well)|eco\.(price|crumbs|hush|paid)|noe\.(crumbs|affair)|armband|nam\.(sense|cut)|better|failing|nurse|attack\.quiet)/;
// What happened to somebody's own: [the family's key, a neighbour's key, the family's pools, a neighbour's pools].
const NEWS = { arrest: ['arrest.kin', 'arrest.heard', o => o.again ? ['arrest.own.again', 'arrest.own'] : ['arrest.own', 'arrest.own.again'], ['arrest.first', 'arrest.heard']], home: ['release', 'release.heard', () => ['release.own'], ['release.heard', 'release.own']], death: ['death.kin', 'death.heard', () => ['death.own'], ['death.first', 'death.heard']], gone: ['escape.kin', 'escape.heard', () => ['escape.own'], ['escape.first', 'escape.heard']], sent: ['sent.kin', 'sent.heard', () => ['sent.own'], ['sent.heard']] };
// Lines that one of the same home, or of the family, does not leave without an answer: a loss, a confession, a betrayal.
const GRAVE = /^((arrest|death|escape|sent)\.(own|first|heard|kin|again|after|here)|lea\.(one|two|door|unpack)|nam\.(tell|let-go|face|taken)|bla\.by|hus\.told|aff\.late|tell\.pump)/;
const AFTER = { arrest: 'arrest.after', home: 'release.after', death: 'death.after', gone: 'escape.after', sent: 'sent.after' };
// What may be asked of a child of twelve or less by somebody older.
const ASKED = /^(room|nurse|cough|sick|idle|war|pum|tell|childbread|kid|better|last\.child|lea\.want|home|release|miss\.back)/;
// How often somebody speaks plainly when nothing presses them: a way of speaking in every line is a tic.
const LIGHT = 0.7;

export function makeVoices(w0, { used = [] } = {}) {
  const own = {};
  const said = new Set(used), older = new Set(used), texts = new Set(), seen = new Set(), why = new Map(), topics = [];
  const voiced = {}, noted = {}; // how often somebody has spoken, and when they were last heard or heard of
  const serious = {}; // the last day somebody said or was told something grave
  const last = {}, rested = {}, spoke = {}, told = {}, perDay = {}, pages = {}; // when a pool, a person with a pool, a person and an event were last used
  const talk = { all: 0, side: 0 }; // openings so far, and those that belong to no thread: at most one in eight
  const T = makeThreads(), R = makeRoom(), G = makeKeep(), Q = makeQuiz(), A = makeAsks(), O = makeOwn(id => voiced[id] ?? 0), way = {}, opened = {};
  const later = []; // deaths nobody may know of yet
  let evs = 0, done = '', free = { day: 0, n: 0 }, written = 0, reported = 0, book = null, count = 0;
  const P = (w, id) => w.people[id];
  const gap = (w, id) => T.leads(id) && alive(P(w, id)) && !P(w, id).held ? w.day - (noted[id] ?? w.day) : 0;
  const near = (w, s, t) => [t.x, t.who, typeof t.to === 'number' ? t.to : undefined].some(i => Number.isInteger(i) && (P(w, i).household === s.household || isKin(s, i))) || (s.post === 'police' && /police|questioning/.test(t.keys[0]));

  // Nobody says both of these: [one, the other, within how many days].
  const CLASH = [[/slept (right )?through|slept all night/, /can't sleep|didn't sleep|wake at four|keep waking|don't sleep/, 5], [/long way round/, /short way/, 30], [/don't look at the fence|try not to/, /walked (by|as far as) the fence/, 30], [/won't take bread again/, /(took|taken|take) (a loaf|some bread|the bread)|loaf from the depot/, 30], [/in the lining/, /better place for/, 30], [/finished mine/, /can't eat/, 3], [/bag's under the bed/, /coat back on its hook/, 3], [/better, thank|quite well|quite recovered/, /still get tired|still hurts/, 4]];
  const clash = (w, s, text) => (own[s.id] ?? []).some(o => CLASH.some(([a, b, n]) => w.day - o.day <= n && ((a.test(o.text) && b.test(text)) || (b.test(o.text) && a.test(text)))));
  // The best line for a topic, or null: every slot known, short enough, never said before in this run, and right for this speaker.
  function phrase(w, keys, s, l, o, r, max = MAX, ages = true) {
    const slots = slotsOf(w, s, l, o); if (ages && max === MAX) for (const k of ['n', 'm']) if (slots[k] !== undefined) slots[k] = spoken(slots[k]);
    const X = o.x !== undefined && o.x !== null ? P(w, o.x) : null, calm = ages && s ? wayFor(w, s) : null, mine = s && ages && ((!o.news && shaken(w, s.id, calm)) || (calm === 'dry' && l && O.sad(w, l.id))) ? 'things' : calm, theirs = ages && l ? wayFor(w, l) : null, again = (o.w ?? 0) >= 2.8 || o.first, strong = o.must || o.first || s?.s.fear > 0.6, lean = strong ? 1 : r() < LIGHT ? -1 : 1; // what matters may be put in words from an earlier run, if there are no others left
    const small_ = ages && s && l && l.t.age <= 12 && s.t.age > 12, named = !ages || !X || X.id === l?.id || o.free || T.fresh(w, X.id, s.id, l?.id); // otherwise "he" would be nobody
    for (const plain of (o.chain || o.hid) && mine ? [false, true] : [false]) for (const k of keys) { const ok = []; // a thread is not left lying because somebody's way has no line for it
      for (let t of pool(k) ?? []) { if (t.way) { if (t.way !== mine) continue; } else if (!t.any && !plain && (mine || theirs) && !could(t, mine, theirs)) { if (mine || !could({ ...t, parts: [t.parts[0]] }, null, null) || t.sign !== '*') continue; t = { ...t, parts: [t.parts[0]] }; } if ((RARE.test(t.id) && pool(k).length > 5 && stream(w.seed, t.id, 'voices-rare')() > 0.25) || (said.has(t.id) && !(again && older.has(t.id))) || (ages && s && !(fits(t, s) && suits(t.id, s, X, l)))) continue; if (t.parts[1] && (!l || (l.held && !o.cells) || (l.t.age <= 12 && !/^(war|pum)/.test(k) && !k.startsWith('kid') && !k.startsWith('childbread') && !k.startsWith('last')) || o.alone)) continue;
        if (HOME.test(t.id) && !/I keep my boots/.test(t.id) && l && (l.household !== s.household || w.people.some(q => q !== l && q !== X && s.ties[q.id]?.kind === 'spouse' && q.household === s.household && alive(q) && !q.held))) continue;
        if (small_ && t.parts[0].includes('?') && !ASKED.test(k)) continue;
        if (!named && !t.id.includes('{x}') && (!(o.own || o.loose) || /\{(he|him|his)\}|\b(he|she|him|her)\b/i.test(t.id))) continue; if (o.free && t.id.includes('{x}') && X && !T.known(w, X.id)) continue;
        const f = fill(t, slots); if (!f || (!o.room && f.some(x => w.people.some(q => q.kept && x.includes(q.name)))) || f.some(x => x.length > max || texts.has(x)) || (s && ages && clash(w, s, f[0]))) continue;
        ok.push([(older.has(t.id) ? -5 : 0) + r() + ('+!~'.includes(t.sign || ' ') ? 0.2 : 0) + (t.way ? lean : 0), t, f]); }
      if (ok.length) { const [, t, f] = ok.sort((a, b) => b[0] - a[0])[0]; const owes = ages && s && l && !l.held && l.t.age > 5 && GRAVE.test(k) && (kinOf(l, s.id) || l.household === s.household) || (l && !!o.ask), g = t.parts[1] ? f : owes ? reply(w, k, s, l, o, r, f, true) : !theirs || o.alone || (!GRAVE.test(k) && r() < (o.chain ? 0.4 : 0.8)) || (l.held && !o.cells) ? f : reply(w, k, s, l, o, r, f); return { t, f: g.f ?? g, a: g.a, key: k, plain, strong, shaken: mine !== calm }; } }
    return null;
  }
  const shaken = (w, id, k) => (k === 'dry' || k === 'polite') && O.sad(w, id);
  // The answer comes in the way of whoever gives it. Somebody who hears it about their own answers as one of the family.
  function reply(w, k, s, l, o, r, f, owes = false) { const slots = slotsOf(w, l, s, o), ok = [], X = Number.isInteger(o.x) ? o.x : null, kind = X === null || /\.after$/.test(k) ? null : /^(arrest|nam\.taken)/.test(k) ? 'arrest' : /^death/.test(k) ? 'death' : /^(escape\.(?!failed)|lea\.(one|two))/.test(k) ? 'gone' : /^sent/.test(k) ? 'sent' : /^release\.(own$|heard)/.test(k) ? 'home' : null, close = kind && kinOf(l, X), kid = l.t.age <= 12;
    if (!owes && !close && shaken(w, l.id, way[l.id])) return f;
    const loss = kind || /\.after$/.test(k), dull = O.sad(w, l.id) || O.sad(w, s.id), from = close && !kid ? `re.own.${kind}` : owes && loss ? /^release\.after/.test(k) ? 'ans.home' : kind ? `ans.${kind}` : 'ans.after' : o.reply ?? `re.${k.replace(/^arrest\.own.*/, 'arrest.first').replace(/^(death|escape)\.own/, '$1.first').replace(/^release\.own$/, 'release.heard')}`;
    for (const t of pool(from) ?? []) { if (kid ? t.sign !== '*' : t.sign === '*' || !(t.way === way[l.id] || (owes && t.any)) || (!close && owes && dull && t.way === 'dry')) continue; if (!suits(t.id, l, null, s)) continue; const g = fill(t, slots); if (g && g[0].length <= MAX && !texts.has(g[0])) ok.push([(said.has(t.id) ? -5 : 0) + (t.id.includes('{r}') ? 1 : 0) + (t.way ? 0.3 : 0) + r(), t, g[0]]); }
    if (!ok.length) return f; const [, t, g] = ok.sort((a, b) => b[0] - a[0])[0]; said.add(t.id); older.delete(t.id); return { f: [f[0], g], a: t }; }
  // A line without a way: could this person have said it, and the other one the answer?
  const could = (t, a, b) => { const [x, y] = t.sign === '<' ? [b, a] : [a, b]; return (!x || WAYS[x].own(t.parts[0])) && (!t.parts[1] || !y || WAYS[y].own(t.parts[1])); };
  const wayFor = (w, p) => p.id in way ? way[p.id] : way[p.id] = wayOf(p, way, w.people.filter(q => q.household === p.household).map(q => way[q.id]).filter(Boolean), T.chains().filter(c => c.on && c.people.includes(p.id)).flatMap(c => c.people).map(i => way[i]).filter(Boolean));
  const take = x => { said.add(x.t.id); older.delete(x.t.id); for (const f of x.f) texts.add(f); };

  function gather(w) { // new events and new knowledge become topics
    for (let i = later.length - 1; i >= 0; i--) { const e = later[i]; if (veiled(w, e.target)) continue; later.splice(i, 1); if (!R.list().some(q => q.x === e.target)) for (const t of fromEvent(w, e, stream(w.seed, e.id, 'voices-event'))) if (t.keys[0] !== 'death.here') topics.push({ ...t, day: w.day, part: PARTS.indexOf(w.part ?? 'morning'), n: topics.length }); }
    for (; evs < w.ev.length; evs++) { const e = w.ev[evs]; O.note(w, e); if (e.type === 'death' && veiled(w, e.target)) { later.push(e); continue; } const r = stream(w.seed, e.id, 'voices-event'); const fresh = fromEvent(w, e, r); if (fresh.replaces) for (const t of topics) if (fresh.replaces.test(t.keys[0])) t.used = true; for (const t of fresh) topics.push({ ...t, day: e.day, part: PARTS.indexOf(e.part ?? 'morning'), n: topics.length }); }
    const part = PARTS.indexOf(w.part ?? 'morning');
    for (const p of w.people) for (const k of p.knows) { const id = `${p.id}:${k.ev}:${k.actor}`; if (seen.has(id)) continue; seen.add(id); for (const t of fromKnowledge(w, p, k)) topics.push({ ...t, day: w.day, part, n: topics.length }); }
    for (const p of w.people) for (let i = pages[p.id] ?? 0; i < p.diary.length; i++) { pages[p.id] = i + 1; const t = p.diary[i].day === w.day && fromDiary(w, p, p.diary[i]); if (t) topics.push({ ...t, day: w.day, part, n: topics.length }); }
    for (let i = topics.length - 1; i >= 0; i--) if (topics[i].used || topics[i].day + topics[i].from + topics[i].days < w.day) topics.splice(i, 1);
  }

  function hearPart(w, part) {
    const r = stream(w.seed, w.day, part, 'voices'), out = [], n = PARTS.indexOf(part), stay = {}, here = {};
    if (part === 'sleep') return out;
    // Whoever is dead or away by the end of this part says nothing in it, and nobody speaks to them. If no event tells when they left, they are silent all day.
    const went = p => { const e = w.ev.find(e => e.day === w.day && ['death', 'escape', 'transfer'].includes(e.type) && [e.target, e.about].includes(p.id)); return e ? PARTS.indexOf(e.part ?? 'morning') : -1; };
    const left = new Set(w.people.filter(p => !alive(p) && went(p) <= n).map(p => p.id));
    for (const s of w.today.stays) if (s.part === part && s.doing !== 'sleep') { stay[s.person] = s; (here[s.place] ??= []).push(s.person); }
    const dark = w.today.dark[part] ?? [];
    const can = id => { const s = stay[id]; return !!s && !left.has(id) && (s.place === 'cells' ? P(w, id).post === 'police' && !P(w, id).held : s.doing !== 'held'); };
    const open = topics.filter(t => !t.used && (t.from === 0 ? t.day === w.day ? n >= t.part : w.day <= t.day + t.days : w.day >= t.day + t.from && w.day <= t.day + t.from + t.days));
    // Something that was said there and then has to be said there and then.
    const now = open.filter(t => t.days > 0 || t.from > 0 || (t.day === w.day && t.part === n));
    const list = now.concat(lasting(w, r), T.settle(w, id => gap(w, id)), R.topics(w, n, id => !!T.get(id)?.heard.some(h => h.key.startsWith('last.'))), G.topics(w)); for (const id in stay) if (can(+id) && T.known(w, +id)) if (r() < 0.06 || gap(w, +id) >= GAP) for (const t of idle(w, P(w, +id), stay[id], r)) list.push({ ...t, x: !t.front && stay[t.x]?.place === stay[id].place ? undefined : t.x, free: true, idle: true });
    if (free.day !== w.day) free = { day: w.day, n: stream(w.seed, w.day, 'voices-free')() < 0.6 ? 1 : 0 }; // not every day has talk that belongs to nobody

    const thin = talk.all < 2.6 * (w.day - 1); T.thin(thin);
    const look = t => {
      if (t.s === undefined || !can(t.s) || O.blocks(w, t.s, n) || spoke[t.s] === `${w.day}${part}` || (perDay[t.s]?.day === w.day && perDay[t.s].n >= (t.must ? 4 : 3))) return null; const s = P(w, t.s), st = stay[t.s], rests = O.resting(w, t.s);
      if (rests && t.x !== rests.x && t.who !== rests.x && (t.idle || t.free || t.own || t.hid || t.mid || (t.chain && !t.must))) return null; // small talk and other matters wait
      if (Number.isInteger(t.x)) { const X = P(w, t.x), k = t.keys[0]; if ((!alive(X) && HERE.test(k)) || (X.held && OUT.test(k))) return null; }
      if (!t.room && veiled(w, t.x, t.y, t.v, t.victim, t.who)) return null; // nobody gives a hidden death away
      if (/^last\./.test(t.keys[0]) && [t.x, t.who].some(i => R.pending(w, i))) return null; // first what has come out, then the last word
      if (/\.police$/.test(t.keys[0]) && s.post !== 'police') return null;
      if ((s.held && s.held.since < w.day) || (t.place && st.place !== t.place) || (t.in && !t.in.test(st.place)) || (t.doing && st.doing !== t.doing) || (t.out && /^(home|cells|police)/.test(st.place)) || (t.dark && !dark.length) || (st.doing === 'ill' && !t.bed && !/^(cough|last|better)/.test(t.keys[0]))) return null;
      const cd = t.idle ? (gap(w, t.s) >= GAP ? 0 : 3) : t.rest ? 0 : t.free ? t.cd ?? 0 : 0; if (cd && t.keys.some(k => w.day - (last[k] ?? -99) < cd)) return null; if (t.rest && w.day - (rested[`${t.s}:${t.keys[0]}`] ?? -99) < t.rest) return null;
      const m = T.weigh(w, t); if (!m) return null; if (m.free && !T.known(w, t.s) ) return null; if (m.free && !t.idle && t.ev !== undefined && (told[t.ev]?.n ?? 0) >= 2) return null;
      const told_ = O.fact(t.keys[0], t.x); if (told_ && !t.idle && told_.day === w.day) return null; // no news twice on a day
      if ((serious[t.s] === w.day || (serious[t.s] === w.day - 1 && !t.mid) || spotted[st.place]) && (t.idle || t.free || t.mid || t.own)) return null; // and no small talk on top of it
      let l = null, best = null; const hush = gap(w, t.s) >= GAP ? gap(w, t.s) : 0; // somebody we follow may talk to whoever is next to them, who then does not answer
      const kin = m.begins && t.x !== undefined; // a story had better begin in front of somebody who does not know everything
      for (const q of here[st.place]) { if (q === t.s || q === t.x || q === t.y || q === t.victim || q === t.v || left.has(q) || (stay[q].doing === 'held' && t.to !== q)) continue; const Q = P(w, q); if (typeof t.to !== 'number' && Q.t.age < 6) continue; if (told_?.who.has(q)) continue; if (s.t.age > 12 && Q.t.age <= 12 && t.to !== q && (t.secret || t.hid || t.chain)) continue;
        if (t.secret && Q.post === 'police' && t.to !== 'police' && t.to !== q && Q.household !== s.household) continue; if (!T.news(w, t, Q, m.first)) continue; if ((m.free || (!m.chain && Q.household !== s.household)) && !T.known(w, q) && typeof t.to !== 'number' && t.to !== 'police' && !(hush && (voiced[q] || hush > GAP))) continue; // nobody is brought in only to listen
        const v = typeof t.to === 'number' ? (t.to === q ? 1 : null) : (typeof t.to === 'function' ? t.to : EAR[t.to])(s, Q); if (v === null) continue; const z = v + (T.known(w, q) ? 0.6 : 0) + (kin && Q.household !== s.household ? 0.8 : 0) + r() * 0.5; if (best === null || z > best) { best = z; l = Q; } }
      if (!l) return null;
      if (!m.hid && !m.chain && w.day > 2 && !T.known(w, t.s) && !near(w, s, t)) return null; // who has no part of their own stays silent
      const heard = t.x !== undefined && t.x !== null && !t.front && stay[t.x]?.place === st.place && alive(P(w, t.x)); if (heard) return null; // nobody is talked about while standing there
      if (w.day > 4 && !m.chain && !m.hid && !(m.begins && t.w >= 2.9)) for (const q of [s, l]) if (!voiced[q.id] && !T.leads(q.id) && !(q === l && hush) && !(q === s && near(w, s, t)) && !(q === l && l.household === s.household)) return null; // nobody turns up for a single line
      const quiet = Math.max(gap(w, t.s), Number.isInteger(t.x) ? gap(w, t.x) : 0), late = quiet >= GAP;
      const old = t.free && w.day - (last[t.keys[0]] ?? -9) < 5 ? 0.6 : 0, again = m.begins ? (opened[t.keys[0].split('.')[0]] ?? 0) * 0.7 : 0;
      return { t, s, l, st, m, late, score: (t.must ? 5 : 0) + (quiet > 2 ? Math.min(4, (quiet - 2) * 0.8) : 0) + t.w + m.plus + ((t.chain ? t.echo || TURN.has(t.step_) : m.first || m.begins) ? 1 : 0) * (PLACES[st.place].inside ? st.place.startsWith('home') ? -0.5 : 0.4 : 1) - again - old + (m.free && T.known(w, t.s) ? 0.5 + Math.min(2.5, gap(w, t.s) * 0.4) : 0) - (perDay[t.s]?.day === w.day ? 0.3 : 0) + r() * 0.6 };
    };
    const late_ = w.day > 26 ? 1 : 0, room = late_ + Math.max(1, ROOM[part] + (r() < 0.2 ? 1 : 0) - (r() < 0.2 ? 1 : 0)), spots = {}, spotted = {}, no = new Set();
    // Says one thing: who, to whom, in which words, and what follows from its having been said.
    const speak = a => {
      const first = a.m.first ?? (/^(misreading|understood)/.test(a.t.keys[0]) && !told.dial ? ['dial.first'] : null), keys = a.t.pools ?? a.t.keys.filter(k => a.st.place.startsWith('home') || !/^miss\.\w+\.home$/.test(k)).filter(k => a.st.doing === 'work' || !/^miss\.\w+\.work$/.test(k)), f = phrase(w, first ?? keys, a.s, a.l, { ...a.t, ...(first ? { first } : {}), alone: a.t.alone || O.blocks(w, a.l.id, n) || (!voiced[a.l.id] && !T.known(w, a.l.id) && a.l.household !== a.s.household && w.day > 4 && typeof a.t.to !== 'number' && a.t.to !== 'police') }, r); if (!f) return false; take(f); a.t.used = true;
      if (a.t.n !== undefined) for (const o of topics) if (o.ev === a.t.ev && o.keys[0] === a.t.keys[0] && o.s === a.t.s) o.used = true;
      if (a.m.begins) { const k = a.t.keys[0].split('.')[0]; opened[k] = (opened[k] ?? 0) + 1; } if (GRAVE.test(f.key)) { spotted[a.st.place] = true; serious[a.s.id] = serious[a.l.id] = w.day; } if (a.m.free) free.n++; talk.all++; if (a.m.free || a.t.own || a.t.hid) talk.side++; O.heard(w, a.t.keys[0], a.s.id, a.t.x, a.l.id, !!a.t.after); R.heard(w, a.t, a.s, a.l); G.heard(w, a.t, a.s, a.l); T.hear(w, a.t, a.s, a.l, f.f.join(' '), a.m.who, f.key, !!PLACES[a.st.place].inside, a.st.place);
      const scene = w.today.scenes.find(x => x.part === part && x.place === a.st.place && (x.event !== null && x.event === a.t.ev)) ?? w.today.scenes.find(x => x.part === part && x.place === a.st.place && x.people?.includes(a.s.id) && x.people.includes(a.l.id));
      const line = (sp, li, text, answers) => { const id = `${w.day}-${part}-${count++}`; texts.add(text); (own[sp.id] ??= []).push({ day: w.day, text }); voiced[sp.id] = (voiced[sp.id] ?? 0) + 1; noted[sp.id] = w.day; if (!answers && Number.isInteger(a.t.x)) noted[a.t.x] = w.day; out.push({ first: answers ?? id, free: a.m.free, key: a.t.keys[0], group: a.m.who !== undefined ? `who${a.m.who}` : a.t.ev ?? `${a.st.place}:${a.t.keys[0]}`, line: { id, day: w.day, part, speaker: sp.id, listener: li?.id ?? null, text, place: a.st.place, inside: !!PLACES[a.st.place]?.inside, scene: scene?.id ?? null, answers } });
        why.set(id, { key: f.key, truth: answers ? null : a.t.truth, how: answers ? 'answer' : a.t.how, event: Number.isInteger(a.t.ev) ? a.t.ev : null, about: a.t.x ?? null, story: a.m.who ?? (a.t.mid ? a.t.s : null), chain: a.t.chain ? `${a.t.chain.id}:${a.t.chain.k}` : null, step: a.t.step_ ?? null, hidden: a.t.hid ?? null, way: (answers ? f.a ?? f.t : f.t).way ?? null, plain: f.plain, any: !!(answers ? f.a : f.t)?.any, strong: !!f.strong, shaken: !!f.shaken, news: !!a.t.news, template: f.t.id }); return id; };
      const [A, B] = f.t.sign === '<' ? [a.l, a.s] : [a.s, a.l], id = line(A, B, f.f[0], null); if (A !== a.s) why.get(id).how = 'sees'; if (f.f[1]) line(B, A, f.f[1], id);
      spots[a.st.place] = (spots[a.st.place] ?? 0) + 1; spoke[a.s.id] = `${w.day}${part}`; last[a.t.keys[0]] = w.day; rested[`${a.s.id}:${a.t.keys[0]}`] = w.day;
      perDay[a.s.id] = perDay[a.s.id]?.day === w.day ? { day: w.day, n: perDay[a.s.id].n + 1 } : { day: w.day, n: 1 };
      if (f.key === 'dial.first') told.dial = true; if (a.t.ev !== undefined) told[a.t.ev] = { n: (told[a.t.ev]?.n ?? 0) + 1 };
      return true;
    };
    // What happened to somebody's own comes before everything else, and takes its place among the lines of this part.
    const tell = (o, id, near) => { if (!can(id)) return false; const s = P(w, id), st = stay[id], self = id === o.x, X = P(w, o.x), fact = O.fact(NEWS[o.kind][1], o.x), old = !!fact && (fact.day === w.day || !!o.later), late = o.kind === 'death' ? R.late(w, o.x) : 0; if ((near && old) || X.kept) return false; if (s.held) return false; const [kin, other, pools, theirs] = NEWS[o.kind], together = !self && stay[o.x]?.place === st.place && alive(P(w, o.x)); if (together && !(o.kind === 'home' && can(o.x))) return false;
      const taken = T.get(o.x)?.heard.some(h => /^arrest/.test(h.key)), all = here[st.place].filter(q => q !== id && q !== o.x && !left.has(q) && stay[q].doing !== 'held' && P(w, q).t.age > 5 && !(near && fact?.who.has(q))).map(q => { const Q = P(w, q); return [(Q.household === s.household ? 0.6 : 0) + (kinOf(Q, o.x) ? 0.5 : 0) + (T.known(w, q) ? 0.8 : 0) + (s.ties[q]?.warmth ?? 0) - (s.t.age > 12 && Q.t.age <= 12 ? 1.2 : 0) - (!old && fact?.who.has(q) ? 1.5 : 0) - (Q.post === 'police' ? 1.5 : 0) + r() * 0.3, q]; }).sort((x, y) => y[0] - x[0] || x[1] - y[1]);
      for (const l of together ? [o.x] : all.slice(0, 3).map(x => x[1])) { const after = !self && !together && (old || !!fact?.who.has(l)), t = { after, keys: [self ? 'released' : near ? other : together ? 'release' : kin], pools: self ? (taken ? ['released.own', 'released'] : ['released.own']) : together ? (taken ? ['release', 'release.own.to'] : ['release.own.to']) : near ? late ? ['death.late'] : theirs : late && !after && s.t.age > 12 ? R.cost(w, o.x, id) ? [`death.own.${R.cost(w, o.x, id)}`, 'death.own.late'] : ['death.own.late'] : after && s.t.age > 12 ? [AFTER[o.kind], ...pools(o)] : pools(o), s: id, to: l, slots: late ? { n: String(late) } : {}, x: self || together ? undefined : o.x, who: o.x, ev: o.ev, w: 9, how: near ? 'public' : 'kin', truth: 'true', from: 0, days: 0, must: true, loose: true, news: true };
        if (speak({ t, s, l: P(w, l), st, m: { who: late && !T.known(w, o.x) && !T.known(w, id) ? undefined : o.x, plus: 0, news: true }, late: false })) return true; }
      return false; };
    for (const o of O.list(w, n, id => T.known(w, id))) { let ok = false; for (const id of o.who) if (tell(o, id, false)) { ok = true; if (!o.later) break; } if (!ok) for (const id of o.others) if (tell(o, id, true)) break; }
    // One at a time, because every line changes what may follow it.
    for (let turn = 0; turn < 40 && out.length < SPACE[part] * 2; turn++) {
      const said_ = new Set(out.map(x => x.first)).size; let a = null; if (said_ >= SPACE[part] + late_ - (talk.all > 4.2 * w.day + 6 && part === 'evening' ? 1 : 0)) break; // a loud month gets quieter evenings
      for (const t of list) { if (no.has(t) || t.used) continue; const x = look(t); if (!x) continue; if ((x.m.free || t.own || t.hid) && (talk.side + 1) * SIDE > talk.all + (x.late ? 24 : 5)) continue; if (x.m.free && !x.late && !thin && (free.n >= 1 || out.some(y => y.free))) continue; if (said_ >= room + (thin ? 1 : 0) && !x.late && (x.m.free || t.w < 3)) continue; if ((spots[x.st.place] ?? 0) >= 3) continue; if (!Number.isFinite(x.score)) throw new Error(`no score for ${t.keys[0]}`); if (!a || x.score > a.score) a = x; }
      if (!a) break; no.add(a.t); speak(a);
    }
    // What belongs together stands together, and in the order it can be said.
    const order = []; for (const x of out) if (!order.includes(x.group)) order.push(x.group);
    return out.map((x, i) => [order.indexOf(x.group), LATE.has(x.key) ? 1 : /\.police$|^(attack|release)$/.test(x.key) ? -1 : 0, i, x.line]).sort((a, b) => a[0] - b[0] || a[1] - b[1] || a[2] - b[2]).map(x => x[3]);
  }

  function hear(w) {
    if (!w.today) return []; gather(w); const out = [];
    for (const part of PARTS) { const id = `${w.day}:${part}`; if (!w.today.stays.some(s => s.part === part) || (done && order(done) >= order(id))) continue; done = id; out.push(...hearPart(w, part)); }
    return out;
  }
  const order = id => { const [d, p] = id.split(':'); return +d * 10 + PARTS.indexOf(p); };

  // Written texts. The forms may return, everything else is used once.
  const chief = (w, post) => w.people.filter(p => alive(p) && !p.held && p.post === post && p.t.age > 19).sort((a, b) => (b.rank ?? 0) - (a.rank ?? 0) || a.id - b.id)[0] ?? null;
  function write(w, speaker, keys, o, r, form, extra = {}, max = MAX) {
    let f = phrase(w, [].concat(keys), speaker, null, o, r, max, false); if (f) take(f);
    else if (form) { const t = pool(form)[0], x = fill(t, slotsOf(w, speaker, null, o)); if (x) f = { t, f: x, key: form }; }
    if (!f) return null; const id = `w${w.day}-${count++}`; why.set(id, { key: f.key, template: f.t.id, truth: o.truth ?? 'true', event: o.ev ?? null }); return { id, day: w.day, text: f.f[0], ...extra };
  }
  function report(w) {
    const r = stream(w.seed, w.day, 'voices-report'), out = [], add = (post, keys, o, form) => { const p = chief(w, post), x = write(w, p, keys, o, r, form, { speaker: p?.id ?? 'office', post, form: false }); if (x) { x.form = why.get(x.id).key.endsWith('.form'); out.push(x); } };
    const n = Math.round(w.bookFood), m = book; book = n; const since = w.ev.slice(reported).filter(e => e.pub && !(e.day === w.day && ['petition', 'ration', 'claim'].includes(e.type))); reported = w.ev.length;
    const lied = w.ev.some(e => e.type === 'falsify' && w.day - e.day < 12), st = { slots: { n: String(n), m: m === null ? undefined : String(Math.abs(n - m)), k: m === null ? undefined : String(m) }, truth: lied ? 'mistaken' : 'true' };
    if (m === null || m !== n) add('depot', n >= (m ?? 0) ? 'report.stock.up' : 'report.stock.down', st, m === null ? undefined : 'report.stock.form'); else add('depot', [], st, 'report.stock.form');
    const cells = w.people.filter(p => p.held).length, one = t => since.filter(e => e.type === t && !veiled(w, e.target, e.about)).slice(0, 2), room = () => out.length < 5;
    for (const e of one('death').concat(one('burial').filter(e => e.late))) if (room()) { const x = P(w, e.target ?? e.about); add('clinic', 'report.death', { x: x.id, ev: e.id, slots: { n: String(x.t.age) } }, 'report.death.form'); }
    for (const e of one('escape')) if (room()) { const x = e.about ?? e.actor; add('police', P(w, x).gone ? 'report.escape' : 'report.escape.failed', { x, ev: e.id }); }
    for (const e of one('sabotage')) if (room()) add('power', 'report.wrecked', { ev: e.id });
    for (const e of one('strike')) if (room()) add(e.post, 'report.strike', { x: e.actor, ev: e.id, slots: { n: String(e.n) } });
    for (const e of one('accident')) if (room() && alive(P(w, e.target))) { const post = P(w, e.target).post ?? 'workshop'; if (chief(w, post)?.id !== e.target) add(post, 'report.accident', { x: e.target, ev: e.id }); }
    for (const e of w.ev.filter(e => e.type === 'misreading' && e.day === w.day - 1)) if (room() && w.ev.some(d => d.type === 'disbelieved' && d.dial === e.dial)) add(e.place, 'report.warned', { ev: e.id, truth: 'lie' });
    for (const e of one('arrest')) if (room() && P(w, e.target).held) add('police', 'report.arrest', { x: e.target, ev: e.id, slots: cells > 1 ? { m: String(cells) } : {} }, 'report.arrest.form');
    for (const e of one('release')) if (room() && alive(P(w, e.about)) && !P(w, e.about).held) add('police', 'report.release', { x: e.about, ev: e.id }, 'report.release.form');
    if (out.length === 1 && w.day > 1 && r() < 0.5) add('police', 'report.quiet', {});
    return out;
  }
  // [pool, slots] for each event that arrives on paper.
  const PAPER = {
    'strange-order': e => e.block ? ['capital.beds', { b: e.block }] : ['capital.trade'], quota: () => ['capital.quota'], oranges: () => ['capital.oranges'], 'labour-list': () => ['capital.list'], amnesty: () => ['capital.amnesty'],
    'comes-due': e => /receipt/.test(e.label) ? ['capital.receipt'] : /glass/.test(e.label) ? ['capital.glass'] : /oranges/.test(e.label) ? ['capital.oranges.bill'] : null,
    receipt: e => [e.full ? 'capital.receipt.full' : 'capital.receipt.short'], inspection: (e, w) => ['capital.inspection', { name: inspector(w) }], requisition: e => ['capital.sacks', { n: String(Math.round(e.sacks)) }], photograph: () => ['capital.photograph'], 'founders-day': () => ['capital.day'],
    ration: e => [e.to < e.from ? 'office.down' : 'office.up', { n: String(Math.round(e.to * 100)) }, 'office'], claim: () => ['office.claim', {}, 'office'],
  };
  // The packs keep their own notes under names that can change, so look for the name instead of the place.
  const inspector = w => { for (const v of Object.values(w)) if (v && typeof v === 'object' && v.inspector?.name) return v.inspector.name; return undefined; };
  function letters(w) {
    const out = [], r = stream(w.seed, w.day, w.part, 'voices-letters');
    for (; written < w.ev.length; written++) { const e = w.ev[written], a = PAPER[e.type]?.(e, w); if (!a) continue; const x = write(w, null, a[0], { slots: a[1] ?? {}, ev: e.id }, r, null, { speaker: a[2] ?? 'capital', event: e.id, part: e.part }, LETTER); if (x) out.push(x); }
    return out;
  }
  // kind: bread, free, arrest, accused, strike, levy, sick, speak, fence. who asks, about whom, and n if there is a number.
  function urgent(w, q) {
    const { kind, who, about, n } = q; if (/^ask-/.test(kind)) { const s = P(w, who), a = { x: about, n, ...q, ...q.data }, way = s ? wayFor(w, s) : null, x = A.ask(w, a, stream(w.seed, w.day, w.part, who ?? 'office', kind, 'voices-ask'), way); return x && { speaker: who ?? null, ...x }; }
    const s = P(w, who), key = `urgent.${kind}`; if (!s || !pool(key)) return null; const x = about !== undefined ? P(w, about) : null, home = w.people.filter(q => alive(q) && !q.held && q.household === s.household).length;
    return write(w, s, key, { x: about, slots: { n: n !== undefined ? String(n) : kind === 'free' ? (x?.held && w.day - x.held.since > 1 ? String(w.day - x.held.since) : undefined) : kind === 'bread' && home > 1 ? String(home) : undefined } }, stream(w.seed, w.day, who, kind, 'voices-urgent'), null, { speaker: who, kind });
  }
  // After the player has answered: a word from the one who asked, and what became of it (without how: what is seen at once; with how: later).
  const asks = q => ({ x: q.about, ...q, ...q.data }), asked = (w, q) => { const text = A.asked(w, asks(q), stream(w.seed, w.day, w.part, q.who ?? 'office', q.kind, q.option, 'voices-asked')); return text && { speaker: q.who ?? null, text }; };
  const came = (w, q) => { const text = A.came(w, asks(q), stream(w.seed, w.day, w.part, q.who ?? 'office', q.kind, q.option, q.how ?? '', 'voices-came')); return text && { text }; };
  // The answer to a question at the police: a is what the simulation says about it (contracts). Whether it is true is not asked here.
  function answer(w, a) {
    const s = P(w, a.who), way = wayFor(w, s), x = Q.answer(w, a, stream(w.seed, w.day, w.part, a.who, 'voices-answer'), shaken(w, s.id, way) ? 'things' : way, texts); if (!x) return null;
    texts.add(x.text); const id = `q${count++}`; why.set(id, { key: x.key, template: x.id, truth: a.lie ? 'lie' : 'true', event: a.ev ?? null }); return { id, text: x.text };
  }
  // A few people, on an evening like any other, and a count of names.
  function ending(w) {
    const count_ = w.people.filter(p => !p.gone && (!p.dead || p.kept)), cells = count_.filter(p => p.held).length, stormed = (w.crowded ?? 0) >= 4 && count_.length >= 35; // the same people the game counts as living
    const r = stream(w.seed, 'voices-ending'), out = [], here = T.ids().concat(w.people.map(p => p.id)).filter((id, i, a) => a.indexOf(id) === i && alive(P(w, id)) && !P(w, id).held && P(w, id).t.age > 12), homes = new Set();
    for (const id of here) { if (out.length >= 4) break; const s = P(w, id); if (homes.has(s.household)) continue; const lost = w.people.find(q => q.dead && !q.kept && isKin(s, q.id)), held = w.people.find(q => q.held && !q.dead && isKin(s, q.id));
      const key = lost && !out.some(x => x.kind === 'lost') ? 'lost' : held && !out.some(x => x.kind === 'held') ? 'held' : 'plain', l = w.people.find(q => q !== s && alive(q) && !q.held && q.t.age > 12 && q.household === s.household);
      const f = phrase(w, [stormed && (key === 'plain' || out.length === 0) ? 'end.stormed' : key === 'plain' ? 'end' : `end.${key}`, 'end'], s, l, { x: (lost && key === 'lost' ? lost : held)?.id, alone: !l }, r); if (!f) continue; take(f); homes.add(s.household);
      const put = (sp, li, text, answers) => { const no = `e${count++}`; out.push({ id: no, day: w.day, speaker: sp.id, listener: li?.id ?? null, text, kind: key, answers }); return no; }; const a = put(s, l, f.f[0], null); if (f.f[1]) put(l, s, f.f[1], a); }
    out.push({ id: `e${count++}`, day: w.day, speaker: 'office', listener: null, text: fill(pool(cells ? 'end.office.held' : 'end.office')[0], { n: String(w.people.length), m: String(count_.length), k: String(cells) })[0], kind: 'count', answers: null });
    return out;
  }
  // For tests and for whoever writes the lines. Nothing on screen may ask.
  return { hear, report, letters, urgent, asked, came, answer, ending, used: () => [...said], cast: T.ids, ways: () => ({ ...way }), hidden: T.hidden, rooms: R.list, keeps: G.list, chains: T.chains, stories: T.list, why: id => why.get(id) ?? null };
}
export { address };
