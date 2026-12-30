// The words for what people bring to the player (contracts, "the district asks"): the request, the keys, a word to the answer, and what became of it.
// It reads only what it is given: who asks, who it is about, numbers. Whether a gauge or a person is right is not among them, and is not asked for.
import { spoken, cap } from './say.js';
import { LETTERS } from './habits.js';
import lines from './lines/asks.js';
import back from './lines/back.js';
export const ASK = 100, KEY = 32;
const read = lines => Object.fromEntries(Object.entries(lines).map(([kind, text]) => { const k = { ask: [], keys: {}, say: {}, seen: {}, later: {} };
  for (const l of text.split('\n').filter(Boolean)) { const [, sign, first, rest] = /^(\S) (\S+) (.+)$/.exec(l) ?? []; const put = (o, key) => (o[key] ??= []).push(rest), [by, was = null] = (first ?? '').split(':');
    if (sign === '?') k.ask.push({ way: by === 'a' ? null : LETTERS[by], was, text: rest }); else if (sign === '!') k.keys[first] = rest; else if (sign === '>') put(k.say, first); else if (sign === '.') put(k.seen, first); else if (sign === '+') put(k.later, first); else if (sign !== '#') throw new Error(`asks ${kind}: ${l}`); }
  return [kind, k]; }));
// BACK: when an earlier answer brings somebody back. The rule sends its own request along (plain), which is one of the versions, and what was answered (was).
export const ASKS = read(lines), BACK = read(back);
const PLACE = { power: 'plant', police: 'guard post' }, ONE = { loaves: 'loaf', sacks: 'sack', crates: 'crate', days: 'day', pills: 'pill', scoops: 'scoop', names: 'name', people: 'person', years: 'year' };
const forms = (p, o, k) => { const f = p.sex === 'f'; Object.assign(o, { [k]: p.name, [`${k}he`]: f ? 'she' : 'he', [`${k}him`]: f ? 'her' : 'him', [`${k}his`]: f ? 'her' : 'his', [`${k}himself`]: f ? 'herself' : 'himself', [`${k}He`]: f ? 'She' : 'He', [`${k}His`]: f ? 'Her' : 'His' }); };
// a: { kind, who, x, y, z, and the other slots of the kind: n, m, post, ypost, job, thing, b }. Numbers may be numbers.
function slots(w, a) {
  const P = i => Number.isInteger(i) ? w.people[i] : null, o = {}; for (const k of ['n', 'm']) if (a[k] !== undefined && a[k] !== null) o[k] = spoken(a[k]); for (const k of ['post', 'ypost', 'job']) if (a[k]) o[k] = PLACE[a[k]] ?? a[k]; for (const k of ['thing', 'b']) if (a[k]) o[k] = a[k];
  for (const [k, i] of [['w', a.who], ['x', a.x], ['y', a.y], ['z', a.z]]) if (P(i)) forms(P(i), o, k); const X = P(a.x); if (X) for (const k of ['he', 'him', 'his', 'himself', 'He', 'His']) o[k] = o[`x${k}`]; return o; }
export function write(t, o) { let ok = true; const s = t.replace(/\{(\w+)\}/g, (m, k) => { if (o[k] === undefined || o[k] === null || o[k] === '') ok = false; return o[k]; }); return ok ? cap(s).replace(/\b(one) (\w+)\b/gi, (m, a, b) => ONE[b] ? `${a} ${ONE[b]}` : m) : null; }
export function makeAsks() {
  const used = {};
  // The one used least, then by chance. Lines in the way of the one who asks come before plain ones about as often as not.
  const pick = (L, o, r, max = ASK) => { const ok = []; for (const t of L ?? []) { const s = write(t.text ?? t, o); if (s && s.length <= max) ok.push([-10 * (used[t.id ?? t.text ?? t] ?? 0) + (t.way ? 0.35 : 0) + r(), t.id ?? t.text ?? t, s]); } if (!ok.length) return null; const [, id, s] = ok.sort((a, b) => b[0] - a[0])[0]; used[id] = (used[id] ?? 0) + 1; return s; };
  const kind = a => { const k = a.kind.replace(/^ask-/, ''); return ASKS[k] ?? BACK[k]; };
  return {
    has: a => !!kind(a),
    ask(w, a, r, way) { const k = kind(a), o = slots(w, a), L = k?.ask.filter(t => (!t.way || t.way === way) && (!t.was || t.was === a.was)); if (k && a.plain) L.push({ text: a.plain, id: `plain ${a.kind}` }); const text = k && pick(L, o, r); if (!text) return null; const options = {}; for (const id in k.keys) { const s = write(k.keys[id], o); if (s) options[id] = s; } return { text, options }; },
    asked(w, a, r) { const k = kind(a); return k ? pick(k.say[a.option], slots(w, a), r) : null; },
    came(w, a, r) { const k = kind(a); return k ? pick(a.how ? k.later[`${a.option}.${a.how}`] : k.seen[a.option], slots(w, a), r) : null; },
  };
}
