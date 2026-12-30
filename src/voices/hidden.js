// One hidden thing in every run: a secret the simulation keeps, or a name that was asked for round a table.
// Heard through a few innocent lines, weeks apart. Which thing it is stays in here.
import { stream } from '../kernel/rng.js';
const around = p => !!p && !p.dead && !p.gone && !p.held;
const START = [2, 8, 14, 22], GAP = 4;
// For each beat: who says it, to whom, who it is about. A list of speakers means whoever comes first.
const PLAN = {
  letters: [t => [t.other, 'any'], t => [t.who, t.other], t => [t.other, 'any'], t => [t.other, t.who]],
  credit: [(t, near) => [near(t.who, t.other), 'any', t.who], t => [t.who, 'any'], t => [t.other, 'any'], t => [t.who, 'any']],
  radio: [t => [t.who, 'close'], t => [t.who, 'any'], t => [t.who, 'close'], t => [t.who, 'close']],
  reporter: [t => [t.who, 'stranger'], t => [t.who, 'stranger'], t => [t.who, 'any'], t => [t.who, 'close']],
  margin: [t => [t.who, 'any'], t => [t.who, 'any'], t => [t.who, 'any'], t => [t.who, 'any']],
  steps: [t => [t.who, 'any'], t => [t.who, 'any'], t => [t.who, 'any'], t => [t.who, 'any']],
  buried: [t => [t.who, 'any', t.other], t => [t.who, 'any'], t => [t.who, 'any'], t => [t.who, 'any']],
  cuckoo: [t => [t.who, 'any', t.child], (t, near) => [near(t.child, t.who, t.other, t.husband), 'any', t.child], t => [t.other, t.who, t.child], t => [t.husband, 'any', t.child]],
  unread: [t => [t.who, 'any'], t => [t.who, 'any'], t => [t.who, 'any'], t => [t.who, 'any']],
  order: [t => [t.other, t.who], t => [t.who, 'close', t.x], t => [t.who, t.other, t.x], t => [t.other, 'any']],
};
// Said when somebody the thing needs is not there any more, or when it has come out between them.
const INSTEAD = {  letters: (t, P) => t.done && around(P(t.who)) ? ['out', t.other, t.who] : !around(P(t.who)) ? [P(t.who).held && !P(t.who).dead ? 'taken' : 'away', t.other, 'any', t.who] : null, credit: (t, P) => t.done ? ['out', t.who, 'any'] : P(t.who).dead ? ['away', t.other, 'any', t.who] : null, buried: (t, P, w) => P(t.other)?.held ? ['away', t.who, 'any', t.other] : w.day >= 26 ? ['end', t.who, 'any'] : null };

export function makeHidden() {
  let it = null, wait = null; const P = w => id => w.people[id];
  function choose(w, cast) {
    const r = stream(w.seed, 'voices-hidden'); wait ??= r() < 0.3 ? 12 : 0;
    const asked = w.ev.find(e => e.type === 'fac-order' && e.order === 'order-name' && e.obeyed && w.day <= 20 && around(P(w)(e.actor)) && around(P(w)(e.target)) && w.ev.some(i => i.type === 'inform' && i.actor === e.actor && i.causes?.includes(e.id)));
    if (wait && asked && w.day <= wait + 8 && cast.has(asked.actor)) { const i = w.ev.find(i => i.type === 'inform' && i.actor === asked.actor && i.causes?.includes(asked.id)); return { kind: 'order', who: asked.actor, other: asked.target, x: i.about ?? i.target, ev: asked.id, from: w.day }; }
    if (w.day < wait || w.day > 18) return null; const all = (w.sec ?? []).filter(t => PLAN[t.kind] && !t.done && t.born <= 1 && around(P(w)(t.who)) && (t.other === null || around(P(w)(t.other))) && (cast.has(t.who) || (w.day > 7 && cast.has(t.other)) || w.day > 12) && (t.other === null || cast.has(t.other) || w.day > 7)); // about people already heard of, if there is one r();
    return all.length ? { ...all[Math.floor(stream(w.seed, 'voices-hidden-which')() * all.length)], from: w.day, of: true } : null;
  }
  function topics(w, add, cast) {
    if (!it) { if (w.day < 4) return; const t = choose(w, cast); if (!t) return; it = { t, beat: 0, last: -9, instead: false }; }
    const t = it.t.of ? w.sec.find(q => q.id === it.t.id) ?? it.t : it.t, p = P(w), late = it.t.from > 2, start = late ? it.t.from + (it.t.of ? [0, 4, 8, 13] : [0, 1, 4, 9])[it.beat] : START[it.beat];
    const near = (id, ...not) => w.people.filter(q => around(q) && q.t.age > 14 && q.id !== id && !not.includes(q.id) && (q.block === p(id).block || q.post === p(id).post)).map(q => q.id);
    const put = (key, s, to, x, o = {}) => { if (typeof to === 'number' && !around(p(to))) return; for (const i of [].concat(s)) if (around(p(i))) add(key, i, to, { x: x ?? undefined, hid: it.t.kind, beat: it.beat, loose: true, secret: it.t.kind !== 'credit', ev: `hid${it.t.kind}`, w: 3.2 + Math.min(0.8, (w.day - it.last) * 0.05) + (w.day > 25 ? 1.6 : 0), slots: { word: t.word }, how: 'did', truth: 'lie', ...o }); };
    if (it.last > 0 && w.day - it.last < (late || w.day > 25 ? 2 : GAP)) return;
    const alt = it.beat > 0 && !it.instead && INSTEAD[it.t.kind]?.(t, p, w); if (alt) return put(`hid.${it.t.kind}.${alt[0]}`, alt[1], alt[2], alt[3], { alt: true });
    if (it.beat && it.beat < 3 && w.day >= 26 && it.t.kind !== 'buried') it.beat = 3; // the last one is said, whatever was missed before it
    if (it.t.kind === 'unread' && it.t.of && t.paper !== undefined) return; // from here on the paper tells it (chains.js)
    if (it.instead || it.beat > 3 || (w.day < start && w.day < 26)) return; if (it.t.kind === 'buried' && it.beat === 2 && !w.ev.some(e => e.type === 'remains')) return; if (it.t.kind === 'order' && it.beat === 2 && !p(t.x).held) { if (w.day < start + 5) return; it.beat = 3; }
    const [s, to, x] = PLAN[it.t.kind][it.beat](t, near); put(`hid.${it.t.kind}.${it.beat + 1}`, s, to, x); if (it.t.kind === 'buried' && it.beat === 3) put('hid.buried.5', t.who, t.other);
  }
  const still = t => !!it && t.beat === it.beat && !it.instead; // one line for each beat
  const heard = (w, t) => { if (!t.hid) return; it.last = w.day; if (t.alt) it.instead = true; else it.beat++; };
  return { topics, heard, still, people: () => it ? [it.t.who, it.t.other, it.t.kind === 'order' ? it.t.x : null].filter(Number.isInteger) : [], what: () => it && { kind: it.t.kind, who: it.t.who, beats: it.beat } };
}
