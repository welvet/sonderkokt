// The thing somebody carries because they want to leave (p.wish), and what becomes of it (event 'keepsake').
// It is shown early (chains.js), or here as soon as it is likely to be sold or given away. Then the owner and whoever has it now each say one thing.
const free = p => !!p && !p.dead && !p.gone && !p.held, warm = (p, id) => p.ties[id]?.warmth ?? 0;
const SHOWN = 2, DAYS = 5; // shown here in a run at most; days in which an outcome can still be told

export function makeKeep() {
  const shown = new Set(), all = []; let evs = 0, extra = 0;
  function topics(w) {
    for (; evs < w.ev.length; evs++) { const e = w.ev[evs]; if (e.type === 'keepsake') all.push({ e, done: new Set(), last: -1 }); }
    const out = [], P = id => w.people[id], add = (k, step, keys, s, to, o = {}) => { if (free(P(s)) && P(s).t.age > 12) out.push({ keys: [keys], s, to, who: k?.e.owner ?? s, w: 4.6, how: 'sees', truth: 'true', from: 0, days: 0, loose: true, keep: k ?? { show: s }, step_: step, ...o }); };
    const other = (...no) => (s, q) => no.includes(q.id) || q.t.age < 13 || q.post === 'police' ? null : 0.6 + warm(s, q.id) + (q.household === s.household ? 0.4 : 0);
    if (w.day > 3 && w.day < 25 && extra < SHOWN) for (const p of w.people) { if (!p.wish || shown.has(p.id) || !free(p)) continue; const home = w.people.filter(q => free(q) && q.household === p.household), ill = p.s.illness > 0.36 || p.s.health < 0.48, hungry = p.stash < 0.8 && Math.max(...home.map(q => q.s.hunger)) > 0.36; if (ill || hungry) add(null, 'show', `lea.want.${p.wish}`, p.id, other(), { w: 4 }); }
    for (const k of all) { const { e } = k, a = e.owner, q = e.how === 'sold' || e.how === 'given' ? e.target : e.actor, X = P(a), day = w.day - e.day, o = { slots: { word: e.thing }, ev: e.id }; if (day > DAYS || k.last === w.day || k.done.size > 1) continue;
      const own = (key, to, x) => { if (!k.done.has('own')) add(k, 'own', `kee.${key}`, a, to, { ...o, x, must: true }); }, has = key => { if (!k.done.has('has')) add(k, 'has', `kee.${key}`, q, other(a), { ...o, x: a, must: !k.done.size || !free(X) }); };
      if (e.how === 'sold') { own('sold', other(q), q); has('bought'); } else if (e.how === 'given') { own('give', q); has('got'); } else if (e.how === 'taken') { own('taken', other(q)); has('kept'); } else has(X.dead ? 'found' : 'left'); }
    return out;
  }
  function heard(w, t, s, l) { if (t.chain?.k === 'leave' && t.step_ === 'want') { shown.add(s.id); return; } const k = t.keep; if (!k) return; if (k.show !== undefined) { shown.add(k.show); extra++; return; } k.done.add(t.step_); k.last = w.day; if (t.keys[0] === 'kee.give') k.last = w.day; }
  return { topics, heard, shown: id => shown.has(id), list: () => all };
}
