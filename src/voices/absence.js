// Somebody we follow is in the cells, dead or gone. One person, the closest, carries it on until the end of the month:
// a word every few days, about the thing the two of them had if there was one, and one in the last days.
import { isKin } from './say.js';
const free = p => !p.dead && !p.gone && !p.held;

export function makeAbsence() {
  const all = new Map(), talk = {}, pair = (a, b) => a < b ? `${a}-${b}` : `${b}-${a}`;
  const warm = (p, id) => p.ties[id]?.warmth ?? 0;
  const lovers = (w, a, b) => (w.bonds ?? []).some(q => q.k === 'affair' && [q.a, q.b].includes(a) && [q.a, q.b].includes(b));
  // Who misses them most: warmth, the same home, and what we have heard the two say to each other.
  function closest(w, X, prefer, pal) {
    let best = null, top = 0.35; for (const q of w.people) { if (q === X || !free(q) || q.t.age < 13) continue;
      const v = warm(q, X.id) + (q.household === X.household ? 0.5 : 0) + (isKin(q, X.id) ? 0.3 : 0) + Math.min(1, (talk[pair(q.id, X.id)] ?? 0) * 0.25) + (prefer(q.id) ? 0.25 : 0) + (pal === q.id ? 0.5 : 0) + (lovers(w, q.id, X.id) ? 0.4 : 0); if (v > top) { top = v; best = q; } }
    return best;
  }
  // The small matter those two had, and whose it was.
  function shared(w, X, by, stories) {
    for (const th of stories) for (const h of th.heard) { const m = /^small\.(?!pastime)(\w+)/.exec(h.key), e = m && w.ev[h.ev]; if (!e) continue; const two = [e.actor, e.target]; if (two.includes(X.id) && two.includes(by.id)) return `miss.${m[1]}.${e.actor === by.id ? 'a' : 'o'}`; }
    return null;
  }
  // And with whom, if it was not the closest: they get to say one thing about it too.
  const partner = (w, X, stories) => { for (const th of stories) for (const h of th.heard) { const e = /^small\.(?!pastime)/.test(h.key) && w.ev[h.ev]; if (e && [e.actor, e.target].includes(X.id)) { const o = e.actor === X.id ? e.target : e.actor; if (w.people[o] && free(w.people[o]) && w.people[o].t.age > 12) return w.people[o]; } } return null; };
  function topics(w, stories, add, prefer) {
    for (const th of stories) { const X = w.people[th.who], kind = X.dead ? 'dead' : X.gone ? w.ev.some(e => e.type === 'transfer' && [e.target, e.about].includes(X.id)) ? 'sent' : 'gone' : X.held ? 'held' : null, since = X.dead || X.gone || X.held?.since; let a = all.get(X.id);
      if (!kind) { if (a) { if (a.kind === 'held' && a.by !== undefined && free(w.people[a.by])) { a.home ??= w.day; if (a.n && w.day - a.home <= 3) add('miss.back', a.by, X.id, { ev: `back${a.since}`, who: X.id, w: 3.2 }); else if (w.day - a.home > 3) all.delete(X.id); } else all.delete(X.id); } continue; }
      if (!a || a.kind !== kind || a.since !== since) all.set(X.id, a = { kind, since, n: 0, last: since, by: a?.by, home: undefined });
      if (a.by === undefined || !free(w.people[a.by])) a.by = closest(w, X, prefer, partner(w, X, stories)?.id)?.id; if (a.by === undefined) continue;
      const by = w.people[a.by], o = { x: X.id, who: X.id, loose: true }, word = { held: /^arrest/, dead: /^death/, gone: /^(escape|lea\.(one|two|without))/, sent: /^sent/ }[kind], first = th.heard.filter(h => word.test(h.key) && h.day >= since).at(0);
      const home = by.household === X.household, work = by.post && by.post === X.post;
      if (!first) { // nobody has said it yet, and it has to be said before it can be missed
        const e = w.ev.findLast(e => e.type === { held: 'arrest', dead: 'death', gone: 'escape', sent: 'transfer' }[kind] && [e.target, e.about].includes(X.id)), knew = kind === 'gone' && w.ev.some(q => q.type === 'pact' && q.offence > 0 && [q.actor, q.target].includes(X.id) && [q.actor, q.target].includes(by.id));
        if (e && w.day > since) add(kind === 'held' ? (th.heard.some(h => word.test(h.key)) ? 'arrest.again' : 'arrest.kin') : kind === 'dead' ? 'death.kin' : kind === 'sent' ? 'sent.heard' : knew ? 'escape.knew' : 'escape.kin', by.id, 'any', { ...o, ev: e.id, w: 4.2 }); continue; }
      const pal = !a.own && w.day - first.day >= 2 && w.day < 30 ? partner(w, X, stories) : null; if (pal && pal !== by) add(shared(w, X, pal, stories), pal.id, 'any', { ...o, ev: `miss${since}:pal`, w: 3.6 });
      if (w.day >= 27) { add('last.' + kind, by.id, 'any', { ...o, ev: 'last', w: 5 + (w.day - 27), slots: { n: String(Math.max(2, w.day - since)) } }); continue; }
      const gap = a.n ? Math.max(3, Math.floor((28 - since) / 4)) : 2, over = w.day - Math.max(a.last, first.day) - gap; if (over < 0 || a.n >= (kind === 'held' ? 2 : 1)) continue; // more than that is only remembering
      const own = a.n < 2 && !a.own && shared(w, X, by, stories), side = kind === 'sent' ? null : lovers(w, by.id, X.id) && !home ? 'lover' : home ? 'home' : work ? 'work' : null, base = 'miss.' + kind;
      add([own, ...(a.n % 2 ? [base, side && `${base}.${side}`] : [side && `${base}.${side}`, base])].filter(Boolean), by.id, 'any', { ...o, ev: `miss${since}:${a.n}`, w: 3.2 + Math.min(1, over * 0.2) + Math.min(0.5, th.heard.length * 0.05) });
    }
  }
  const heard = (w, t, s, l, pool) => { talk[pair(s.id, l.id)] = (talk[pair(s.id, l.id)] ?? 0) + 1; const a = all.get(t.who); if (a && /^miss\./.test(t.keys[0]) && t.keys[0] !== 'miss.back') { a.n++; a.last = w.day; if (/\.[ao]$/.test(pool)) a.own = true; } };
  return { topics, heard, by: id => all.get(id)?.by, carries: id => [...all.values()].some(a => a.by === id) };
}
