// Nobody passes over what happened to their own. When somebody is taken, let out, dies or is gone, one of the family says so that day or the next, before anything else they say.
// The one we have heard most goes first; any other husband, wife, parent or child we know says it too, before they speak of anything else.
// If none of them can, somebody near does. After it the family's small talk rests. Nothing here decides words: it says who owes a line, and about whom.
import { PARTS } from '../map.js';
const KIN = new Set(['spouse', 'parent', 'child', 'sibling']), KIND = { arrest: 'arrest', release: 'home', death: 'death', escape: 'gone', transfer: 'sent' };
const REST = 2; // days
// Which spoken lines already say it.
const SAYS = { arrest: /^arrest\.(?!police|taken|why)/, home: /^(release|released|miss\.back)/, death: /^(death\.(?!why)|hus\.late)/, gone: /^(escape\.(?!failed)|lea\.(one|two|without))/, sent: /^sent\./ };
// Which news a line brings. It is new to somebody only once, and not to the one it happened to.
const newsOf = k => /^(arrest\.(?!police|taken|why)|both\.arrest)/.test(k) ? 'arrest' : /^release\.(heard|own$)/.test(k) ? 'home' : /^death\.(?!why|found)/.test(k) ? 'death' : /^(escape\.(?!failed)|lea\.(one|two|without)|eco\.out)/.test(k) ? 'gone' : /^sent\./.test(k) ? 'sent' : /^escape\.failed/.test(k) ? 'caught' : null;
const CLOSE = new Set(['spouse', 'parent', 'child']), LATER = 3; // days
export const kinOf = (p, id) => KIN.has(p.ties[id]?.kind);
const here = p => !p.dead && !p.gone;

export function makeOwn(voiced = () => 0) {
  const owed = [], rest = {}, freed = {}, facts = {};
  // Who has said or heard it, and on which day it was last told.
  const fact = (k, x) => { const f = newsOf(k); return f && Number.isInteger(x) ? facts[`${f}${x}`] ?? null : null; };
  // Within two days of losing one of their own, whether we have heard of it or not.
  const sad = (w, id) => !!resting(w, id)?.sad || owed.some(o => o.kind !== 'home' && w.day - o.day <= REST && kinOf(w.people[id], o.x) && holds(w, o));
  function note(w, e) {
    if (KIND[e.type]) { const x = e.type === 'arrest' ? e.target : e.about ?? e.target; facts[`${e.type === 'escape' && !w.people[x]?.gone ? 'caught' : KIND[e.type]}${x}`] = { day: -1, who: new Set() }; }
    const kind = KIND[e.type], x = e.type === 'arrest' ? e.target : e.about ?? e.target; if (!kind || !w.people[x] || ((kind === 'gone' || kind === 'sent') && !w.people[x].gone)) return;
    owed.push({ wait: kind === 'death' && !!w.people[x].kept, kind, x, ev: e.id, day: e.day, part: PARTS.indexOf(e.part ?? 'morning'), done: false, near: false, also: [], again: kind === 'arrest' && e.day - (freed[x] ?? -99) < 5 }); if (kind === 'home') freed[x] = e.day;
  }
  const due = (w, n) => owed.filter(o => !o.done && !o.wait && (o.day === w.day ? n >= o.part : o.day === w.day - 1));
  // Still true? Whoever is out again is not said to be in the cells, and whoever is dead is not said to be home.
  const holds = (w, o) => { const X = w.people[o.x]; return o.kind === 'death' ? !!X.dead : o.kind === 'gone' || o.kind === 'sent' ? !!X.gone : here(X) && (o.kind === 'arrest' ? !!X.held : !X.held); };
  const family = (w, o) => w.people.filter(p => p.id !== o.x && kinOf(p, o.x));
  // The followed are those the caller knows; if none of the family is, it is not for us to tell.
  function list(w, n, known) {
    for (const o of owed) if (o.wait && !w.people[o.x].kept) { o.wait = false; o.late = w.day > o.day + 1; o.day = w.day; o.part = n; } // now it may be known
    const out = []; for (const o of due(w, n)) { if (!holds(w, o)) continue; const F = family(w, o); if (!o.late && !F.some(p => known(p.id))) continue; const X = w.people[o.x];
      const able = F.filter(p => here(p) && !p.held && p.t.age > 5), warm = p => p.ties[o.x]?.warmth ?? 0, rank = p => (known(p.id) ? 2 : 0) + (p.t.age > 12 ? 1 : 0) + warm(p) + (p.household === X.household ? 0.5 : 0) + Math.min(6, voiced(p.id)) * 0.3;
      const who = able.map(p => [rank(p), p.id]).sort((a, b) => b[0] - a[0] || a[1] - b[1]).map(x => x[1]); if (o.kind === 'home') who.splice(1, 0, o.x);
      const others = !o.near && (!able.length || (w.day > o.day && n >= 2)) ? w.people.filter(p => here(p) && !p.held && p.id !== o.x && p.t.age > 14 && !F.includes(p) && (p.block === X.block || (X.post && p.post === X.post) || p.ties[o.x])).map(p => [(known(p.id) ? 2 : 0) + (p.household === X.household ? 1 : 0) + warm(p), p.id]).sort((a, b) => b[0] - a[0] || a[1] - b[1]).map(x => x[1]) : [];
      out.push({ ...o, item: o, who, others }); }
    for (const o of owed) if (o.done && o.also.length && w.day - o.day <= LATER && holds(w, o)) out.push({ ...o, item: o, who: o.also.slice(), others: [], later: true });
    return out;
  }
  // Whoever still owes it says nothing else first.
  const blocks = (w, id, n) => due(w, n).some(o => !o.near && holds(w, o) && kinOf(w.people[id], o.x)) || owed.some(o => o.done && o.also.includes(id) && w.day - o.day <= LATER && holds(w, o));
  const resting = (w, id) => rest[id] !== undefined && w.day <= rest[id].day + REST ? rest[id] : null;
  function heard(w, key, s, x, l, after = false) {
    const f = fact(key, x); if (f) { if (!after) f.day = w.day; f.who.add(s); f.who.add(l); }
    for (const o of owed) if (o.also.length && x === o.x) o.also = o.also.filter(i => i !== s && i !== l);
    for (const o of owed) { if (o.done || w.day - o.day > 1 || !SAYS[o.kind].test(key)) continue; const self = o.kind === 'home' && s === o.x; if (!(self || x === o.x || (o.kind === 'home' && l === o.x))) continue;
      if (!self && !kinOf(w.people[s], o.x)) { o.near = true; continue; } o.done = true; if (o.kind !== 'home') o.also = family(w, o).filter(p => p.id !== s && p.id !== l && p.t.age > 12 && CLOSE.has(p.ties[o.x].kind) && voiced(p.id) > 1).map(p => p.id); for (const p of family(w, o)) rest[p.id] = { day: w.day, x: o.x, sad: o.kind !== 'home' }; }
  }
  return { note, list, blocks, resting, heard, fact, sad };
}
