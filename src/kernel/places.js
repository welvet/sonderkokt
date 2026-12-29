// Where everybody is. Each person has one place in each part of the day, first from a fixed cycle, then from what they do.
// w.at is the simulation's own record. w.today is written for the screen and never read here, so nothing on screen can change a run.
import { stream } from './rng.js';
import { PLACES } from '../map.js';
// Where the factions meet: the office behind the depot, the wash-house in the hall, the old gatehouse, the boiler cellar.
export const meetingPlace = f => ({ ledger: 'depot', wards: 'hall', vigil: 'gate', door: 'power' })[f] ?? 'hall';

const living = w => w.people.filter(p => !p.dead && !p.gone);
// Two families may share one stove: lodging says in whose home a household lives for now.
export const homeOf = (w, p) => { const l = w.lodging?.[p.household]; return `home:${l && l.until >= w.day ? l.at : p.household}`; };
export const lodge = (w, household, at, until) => { (w.lodging ??= {})[household] = { at, until }; };
// Spends the coming sleep part somewhere else than at home.
export const overnight = (w, p, place) => { p.bedAt = { day: w.day, place }; };

const spot = (w, p, r) => { // out in the evening or at night, when nothing calls them home
  const x = r(); return x < 0.45 ? `stairs:${p.block}` : x < 0.8 ? `yard:${p.block}` : 'square'; };
// On duty after hours: one guard at the police, one walking, one technician at the boilers.
// When there is little bread, some stay in the queue overnight.
const scarce = w => (w.cover ?? 1) < 0.9 || w.ration < 0.75;
function duty(w) {
  const on = (post, n) => { const a = living(w).filter(p => p.post === post && !p.held && !ailing(p)); return a.length ? a[(w.day + n) % a.length] : null; };
  const d = {}, beat = ['depot', 'square', 'plantyard', 'gate', 'depot', 'yard:' + w.blocks[w.day % 4]];
  const a = on('police', 0), b = on('police', 1), c = w.policies.searches ? on('police', 2) : null, t = on('power', 0);
  if (c) d[c.id] = 'depot'; if (b) d[b.id] = beat[w.day % beat.length]; if (a) d[a.id] = 'police'; if (t) d[t.id] = 'power'; return d;
}
export const ailing = p => p.s.illness > 0.6 || p.s.health < 0.22;

const CYCLE = {
  morning: (w, p, r) => p.post === 'kitchen' ? ['kitchen', 'work'] : p.t.age > 11 && r() < 0.12 ? [r() < 0.5 ? 'square' : `yard:${p.block}`, 'water'] : [homeOf(w, p), 'wake'],
  work: (w, p, r) => { const x = r(), age = p.t.age; if (p.post) return [p.post, 'work'];
    if (age < 16) return x < 0.7 ? ['hall', 'learn'] : [x < 0.85 ? `yard:${p.block}` : 'square', 'play'];
    if (p.s.illness > 0.35 && x < 0.6) return ['clinic', 'ill'];
    return x < 0.5 ? [homeOf(w, p), 'rest'] : x < 0.65 ? [`stairs:${p.block}`, 'talk'] : x < 0.8 ? [`yard:${p.block}`, 'water'] : ['square', 'talk']; },
  evening: (w, p, r, on) => p.post === 'kitchen' ? ['kitchen', 'work'] : on.queue.has(p.id) ? ['queue', 'queue'] : p.t.age > 9 && r() < 0.06 ? [spot(w, p, r), 'talk'] : [homeOf(w, p), 'eat'],
  night: (w, p, r, on) => on.duty[p.id] ? [on.duty[p.id], 'guard'] : on.queue.has(p.id) && r() < 0.35 ? ['queue', 'queue'] : p.t.age > 14 && r() < 0.34 - 0.16 * w.cold ? [spot(w, p, r), 'talk'] : [homeOf(w, p), 'rest'],
  sleep: (w, p, r, on) => p.bedAt?.day === w.day ? [p.bedAt.place, 'sleep'] : on.duty[p.id] ? [on.duty[p.id], 'guard'] : [homeOf(w, p), 'sleep'],
};
export function cycle(w, part) {
  w.part = part; w.at = {}; w.marks = []; w.seen = []; const on = { duty: ['night', 'sleep'].includes(part) ? duty(w) : {}, queue: new Set() };
  // One person from each household stands in the bread queue. They take turns.
  if (part === 'evening' || (part === 'night' && scarce(w))) { const H = {}; for (const p of living(w)) if (!p.held && !ailing(p) && p.t.age > (part === 'night' ? 15 : 11) && p.post !== 'kitchen' && !on.duty[p.id]) (H[p.household] ??= []).push(p); for (const a of Object.values(H)) on.queue.add(a[w.day % a.length].id); }
  for (const p of living(w)) {
    if (p.held) { w.at[p.id] = { place: 'cells', doing: 'held', pin: true }; continue; }
    const bed = ailing(p); let [place, doing] = CYCLE[part](w, p, stream(w.seed, w.day, p.id, part, 'place'), on);
    if (shut(w, p, place)) { place = homeOf(w, p); doing = 'rest'; }
    if (bed && place !== 'clinic' && part !== 'sleep') { place = homeOf(w, p); doing = 'ill'; }
    w.at[p.id] = { place, doing, pin: false, bed };
  }
}
export const whereIs = (w, p) => w.at?.[p.id]?.place ?? null;
export const doingNow = (w, p) => w.at?.[p.id]?.doing ?? null;
export const present = (w, place) => living(w).filter(p => w.at?.[p.id]?.place === place);
// A place the office has closed. Only those who work there still go in.
const shut = (w, p, place) => w.closed?.[place] !== undefined && p.post !== place;
// Someone can come if nothing has claimed them in this part of the day. The very ill stay in bed.
export function canBe(w, p, place) { const s = w.at?.[p.id]; if (!s || p.dead || p.gone) return !w.at; if (s.place === place) return true; if (shut(w, p, place)) return false; return !s.pin && !(s.bed && place !== homeOf(w, p) && place !== 'clinic'); }
export function bring(w, p, place, doing) { if (!place || !w.at?.[p.id] || !canBe(w, p, place)) return false; const s = w.at[p.id]; if (doing) s.doing = doing; else if (s.place !== place) s.doing = w.run?.doing ?? 'talk'; s.place = place; s.pin = true; return true; }
// A claimed place under one of these names depends on the person: home, post, stairs, yard. their: the same, for the other person.
export function resolve(w, x, p, q) {
  if (typeof x === 'function') x = x(w, p, q); if (!x) return null; if (PLACES[x]) return x;
  const own = x.startsWith('their ') ? q ?? p : p, k = x.replace('their ', ''); if (k === 'here') return whereIs(w, own);
  const id = k === 'home' ? homeOf(w, own) : k === 'post' ? own.post ?? homeOf(w, own) : k === 'stairs' || k === 'yard' ? `${k}:${own.block}` : null;
  if (!id) throw new Error(`${w.now}: unknown place "${x}"`); return id;
}
// A moment without an event of its own is still a moment, if somebody has a line about it.
export function mark(w, run, kind) { if (run.place && !run.evs.length && run.who.size && run.weight >= 2) w.marks.push({ kind, place: run.place, people: [...run.who], weight: run.weight }); }
// Two or more people meet, for rules whose people are only known while they run. False, and nobody moves, if one of them cannot come.
// From then on the rule runs at that place. A hook may call it once for every meeting.
export function meet(w, place, people, doing) { const id = resolve(w, place, people[0], people[1]); if (!people.every(p => canBe(w, p, id))) return false;
  for (const p of people) bring(w, p, id, doing); const run = w.run; if (run) { mark(w, run, run.kind); Object.assign(run, { place: id, pull: false, evs: [], who: new Set(people.map(p => p.id)), weight: 0 }); } return true; }
// These reports, letters and lies are about somebody who is not there.
const ABSENT = new Set(['inform', 'testify', 'shield', 'certificate', 'false-report', 'petition', 'letter', 'correction', 'light-crate', 'receipt', 'standin']);

// What an event record says about its place, and who comes there for it.
export function locate(w, e, want) {
  e.part = w.part; if (!w.at) return; const who = [e.actor, e.target].filter(x => x !== undefined && x !== null).map(x => w.people[x]), about = e.about !== undefined ? w.people[e.about] : null;
  const run = w.run; let place = want ? resolve(w, want, who[0] ?? about, who[1]) : run?.place ?? null;
  if (place && (want || run?.pull)) for (const p of ABSENT.has(e.type) ? who.slice(0, 1) : who) bring(w, p, place);
  if (!place || (who.length && !who.some(p => whereIs(w, p) === place))) place = who.map(p => whereIs(w, p)).find(Boolean) ?? (about ? whereIs(w, about) : null) ?? place;
  e.place = place; if (run) run.evs.push(e.id);
}
// Lines written while a rule with a place runs: these people are there, if they can be.
export function noteLine(w, p, weight) { const run = w.run; if (!run || w.echo) return; run.weight = Math.max(run.weight, weight); if (run.pull === true && run.place) bring(w, p, run.place); if (whereIs(w, p) === run.place) run.who.add(p.id); }

// --- what the screen gets ---
// Names of animations. An event type that is not listed is its own kind.
const KIND = { theft: 'steal', scavenge: 'steal', childbread: 'steal', inform: 'report', testify: 'report', shield: 'report', sabotage: 'wreck', escape: 'leave', 'fac-meeting': 'meeting', 'fac-order': 'meeting', 'fac-plan': 'meeting', 'fac-queue': 'push', crush: 'push', gift: 'give', loan: 'give', amends: 'give', favour: 'give', sale: 'trade', pawn: 'trade', bribe: 'trade', 'fac-ultimatum': 'quarrel', 'fac-sides': 'quarrel', said: 'quarrel', outburst: 'quarrel', brokenword: 'quarrel', repair: 'mend', mended: 'mend', misreading: 'mistake', 'light-crate': 'pack', petition: 'letter', visit: 'visit', confess: 'confess', court: 'embrace', affair: 'embrace' };
// How much a moment is worth showing, when no line of its own says more. Events without a number count 2, or 3 if public.
const WEIGHT = { death: 5, arrest: 5, attack: 5, sabotage: 5, birth: 5, escape: 5, release: 4, accident: 4, crush: 4, burial: 4, standin: 5, shortage: 0, ration: 0, claim: 0, ignored: 0, granted: 0, convoy: 3, secret: 0, correction: 0 };
function scenes(w) {
  const out = [], add = (kind, place, people, event, weight) => { if (place && people.length && weight >= 2) out.push({ kind: KIND[kind] ?? kind, place, people, event, weight }); };
  const at = id => w.at[id]?.place;
  for (const e of w.ev.slice(w.partFrom)) { if (!e.place || e.day !== w.day) continue; const who = new Set([e.actor, e.target].filter(x => x !== undefined && x !== null && at(x) === e.place)); let top = 0;
    if (!who.size && e.about !== undefined && at(e.about) === e.place) who.add(e.about); const lines = [];
    for (const p of w.people) for (let i = p.diary.length - 1; i >= 0 && p.diary[i].day === w.day; i--) if (p.diary[i].ev === e.id && at(p.id) === e.place) { lines.push(p.id); top = Math.max(top, p.diary[i].weight); }
    for (const id of lines) who.add(id); if (e.type === 'strike') for (const id in w.at) if (w.at[id].doing === 'strike' && at(id) === e.place) who.add(+id);
    const base = WEIGHT[e.type]; if (base === 0) continue; add(e.type, e.place, [...who], e.id, Math.min(5, Math.round(base ?? Math.max(top, e.pub ? 3 : 0)))); }
  for (const m of w.marks) add(m.kind, m.place, m.people.filter(id => at(id) === m.place), m.event ?? null, Math.round(m.weight));
  // The same moment is shown once, with everyone who was in it, under its strongest name.
  // Several people doing the same thing at one place are one scene, under the event of the first.
  const one = []; for (const s of out.sort((a, b) => b.weight - a.weight)) { const twin = one.find(o => o.place === s.place && o.kind === s.kind && o.people.length + s.people.length < 9 && ['steal', 'letter', 'strike', 'report', 'queue'].includes(s.kind)); if (twin) { for (const x of s.people) if (!twin.people.includes(x)) twin.people.push(x); continue; }
    const o = one.find(o => o.place === s.place && (o.event === s.event && s.event !== null || (s.people.every(x => o.people.includes(x)) && o.weight >= s.weight + (o.kind === s.kind ? 0 : 1)))); if (!o) one.push(s); }
  return one;
}
export function record(w) {
  if (!w.today || w.today.day !== w.day || w.part === 'morning') w.today = { day: w.day, stays: [], scenes: [], dark: {} };
  const by = {}; for (const id in w.at) (by[w.at[id].place] ??= []).push(+id);
  for (const id in w.at) { const s = w.at[id]; w.today.stays.push({ person: +id, part: w.part, place: s.place, doing: s.doing, with: by[s.place].filter(x => x !== +id) }); }
  // Blocks without light in this part of the day.
  w.today.dark[w.part] = w.blocks.filter(b => (w.mods ?? []).some(m => m.id === 'dark') || (w.gmods?.['block:' + b] ?? []).some(m => m.id === 'unlit'));
  let n = 0; for (const s of scenes(w)) w.today.scenes.push({ id: `${w.day}-${w.part}-${n++}`, part: w.part, ...s });
}
