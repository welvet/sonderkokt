import { P, he, his, him, Cap, free, say, event, push, eff, learn, meet, here, loose, adult, warm, best, bump, isKin, open, threads, shut, knows, claim } from './_a.js';
// Whoever was arrested on somebody's word may find out whose word it was. Each way costs the one who let it out something. Sometimes the wrong person is believed.
const inCells = s => s.place === 'cells';
const find = (w, t, v, who, how, from) => { const ok = learn(w, v, { ev: t.ev, actor: who.id, how }, from); if (!ok) return false; t.known = w.day; t.who = who.id; (t.ways ??= []).push(t.way); return true; };
const ways = {
  // A guard says it without meaning to.
  guard: (w, t, v, by, s, r) => { const g = best(free(w).filter(q => q.post === 'police' && q !== v && q !== by), q => 0.4 * (1 - q.t.conform) + 0.3 * q.t.volatile + 0.5 * r()); if (!g || !meet(w, v.held ? 'cells' : 'police', [g, v])) return false;
    const e = event(w, 'slip', { actor: g.id, target: v.id, about: v.id, source: t.ev, causes: [t.a], label: `what ${g.name} let slip`, did: n => `let a name slip to ${n ?? v.name}` }); claim(e, g, v, 'name', { about: by.id, what: 'informer', ev: t.ev }); push(g, 'fear', 0.12, e.id); push(g, 'shame', 0.12, e.id);
    say(w, g, v.held ? `Told ${v.name} through the hatch to thank ${by.name} for the bed. It was meant as a joke.` : `Gave ${v.name} back ${his(v)} belt, and said that ${by.name} had at least looked sorry. Heard ${him(g)}self say it.`, e.id, 4);
    return find(w, t, v, by, v.held ? `had been told through the hatch whom to thank for the bed` : `had gone to fetch ${his(v)} belt, and heard a name from ${g.name} that ${g.name} had not meant to say`); },
  // A neighbour saw, and decides that it should be known.
  neighbour: (w, t, v, by, s, r) => { const N = free(w).filter(q => adult(q) && q !== v && q !== by && warm(q, v) > 0.05 && warm(q, by) < 0.45 && !isKin(q, by) && (knows(q, t.ev, by.id) || !inCells(s) && q.block === by.block)); const n = best(N, q => warm(q, v) - warm(q, by) + 0.4 * eff(q, 'bold') + (knows(q, t.ev, by.id) ? 0.6 : 0) + 0.3 * r()); if (!n || v.held || !meet(w, 'their home', [n, v])) return false;
    if (!knows(n, t.ev, by.id)) learn(w, n, { ev: t.ev, actor: by.id, how: `had seen ${by.name} come out of the police post, that same week, with something under ${his(by)} coat` });
    const e = event(w, 'told-name', { actor: n.id, target: v.id, about: by.id, source: t.ev, causes: [t.a], label: `what ${n.name} had seen`, did: () => `told a neighbour's secret` }); claim(e, n, v, 'name', { about: by.id, what: 'informer', ev: t.ev, why: 'duty' }); push(n, 'fear', 0.1, e.id); bump(v, n, 0.15, 0.2);
    say(w, n, `Told ${v.name} who it had been. ${by.name} lived on the same stairs, and would still be living there in the morning.`, e.id, 4); if (loose(by)) { bump(by, n, -0.3, -0.2); push(by, 'fear', 0.15, e.id); }
    return find(w, t, v, by, undefined, n.id); },
  // It is written down somewhere, and paper gets left about.
  paper: (w, t, v, by, s) => { if (v.held) return false; const same = by.household === v.household, e = event(w, 'paper', { target: v.id, about: v.id, source: t.ev, causes: [t.a], label: same ? `the receipt in the drawer` : `the sheet under the form`, did: () => '' });
    if (loose(by)) push(by, 'repute', 0.1, e.id);
    return find(w, t, v, by, same && !inCells(s) ? `had looked for a candle, and found a police receipt in ${by.name}'s drawer` : `had signed for ${his(v)} release on top of another sheet, and read the name at the foot of it`); },
  // Some people cannot hide it.
  face: (w, t, v, by) => { if (v.held || !loose(by) || by.s.shame + 0.4 * by.t.scruple < 0.28 || !meet(w, 'queue', [by, v])) return false;
    const e = event(w, 'face', { actor: by.id, target: v.id, about: v.id, source: t.ev, causes: [t.a], label: `${by.name}'s face in the queue`, did: () => 'looked away' }); push(by, 'hunger', 0.12, e.id); push(by, 'shame', 0.12, e.id);
    say(w, by, `Saw ${v.name} in the bread queue, back from the cells. Left it without ${his(by)} bread.`, e.id, 4);
    return find(w, t, v, by, `had met ${by.name} in the bread queue, and watched ${him(by)} leave it without any bread`); },
  // Or it looks like somebody who had nothing to do with it.
  wrong: (w, t, v, by, s, r) => { if (v.held) return false; const x = best(free(w).filter(q => adult(q) && q !== v && q !== by && q.household !== v.household && !isKin(v, q) && warm(v, q) < 0.15 && (q.stash > 1.2 || q.post === 'police' || q.s.repute > 0.15)), q => q.s.repute - warm(v, q) + 0.1 * Math.min(3, q.stash) + 0.3 * r()); if (!x) return false;
    const e = event(w, 'mistaken', { actor: v.id, target: x.id, about: x.id, source: t.ev, causes: [t.a], label: `what ${v.name} believed about ${x.name}`, did: n => `suspected ${n}` }); push(x, 'repute', 0.12, e.id); push(x, 'solitude', 0.1, e.id); bump(x, v, -0.15);
    if (loose(by)) { push(by, 'shame', 0.2 * by.t.scruple, e.id); push(by, 'secrecy', 0.15, e.id); say(w, by, `Heard that ${v.name} blamed ${x.name} for the arrest. ${by.t.scruple > 0.5 ? `Opened ${his(by)} mouth, and shut it again.` : `Agreed that ${x.name} had always looked the type.`}`, e.id, 4); }
    return find(w, t, v, x, x.post === 'police' ? `had seen ${x.name} laugh with the guard who made the arrest` : x.stash > 1.2 ? `had seen ${x.name} carry home a whole loaf in the week of the arrest` : `had noticed that the talk stopped whenever ${x.name} came in`); },
};
const CHANCE = { cells: 0.04, home: 0.18 };
export default [
  { kind: 'reaction', id: 'word', on: 'arrest', run: (w, e) => { const s = e.source !== undefined ? w.ev[e.source] : null; if (s?.type !== 'inform' || s.actor === undefined || s.actor === e.target) return; open(w, 'named', { a: e.id, b: s.actor, v: e.target, ev: s.id }); } },
  { kind: 'hook', id: 'finds-out', phase: 'evening', run: (w, r) => { for (const t of threads(w, 'named')) { const v = P(w, t.v), by = P(w, t.b), s = w.ev[t.ev]; if (!here(v)) { shut(t, 'gone'); continue; }
    if (knows(v, t.ev, by.id)) { t.known ??= w.day; shut(t, 'known'); continue; } if (!adult(v) || w.day <= t.day) continue;
    // Home for a week, and nobody has said anything. To go on asking costs more than not to know.
    if (!v.held && t.home !== undefined && w.day > t.home + 6 && r() < 0.2 + 0.25 * v.s.fear + 0.2 * v.s.numb + 0.15 * v.t.conform - 0.2 * v.s.anger - (v.goal?.kind === 'truth' ? 0.1 : 0)) { const o = best(w.people.filter(q => here(q) && adult(q) && q !== v && (q.block === v.block || q.post && q.post === v.post)), q => (q === by ? 0.3 : 0) + 0.3 * warm(v, q) + 0.4 * r()), e = event(w, 'stops-asking', { actor: v.id, about: v.id, source: t.ev, causes: [t.a], label: `what ${v.name} stopped asking`, did: () => 'stopped asking who it had been' }); e.end = t.who !== undefined ? 'sure-of-the-wrong-one' : 'unknown';
      shut(t, 'unasked'); push(v, 'trust', -0.1, e.id); push(v, 'solitude', 0.12, e.id); if (v.goal?.kind === 'truth' && (v.goal.ev === t.a || v.goal.ev === t.ev)) v.goal = { kind: 'quiet' };
      const x = t.who !== undefined ? P(w, t.who) : null; say(w, v, x ? `Had not spoken to ${x.name} since the cells, and did not mean to. Asked nobody else.` : o ? `Decided not to find out whose word it had been. ${o.name} said good evening on the way in, and ${he(v)} said good evening.` : `Decided not to find out whose word it had been.`, e.id, 4); continue; }
    if (t.home === undefined && !v.held) t.home = w.day; if (r() > (v.held ? CHANCE.cells : w.day - t.home > 9 ? 0.06 : CHANCE.home) * (t.who !== undefined ? 0.5 : 1)) continue;
    const o = [['guard', 0.2], ['neighbour', 0.5], ['paper', 0.16], ['face', 0.3], ['wrong', t.who !== undefined || t.denied ? 0 : 0.14]].map(([k, x]) => [k, x * r()]).sort((a, b) => b[1] - a[1]);
    for (const [k, x] of o) { t.way = k; if (x > 0 && ways[k](w, t, v, by, s, r)) { if (t.who === by.id) shut(t, 'known'); break; } } } } },
];
