// Who says what, and when it can be heard. A line waits, within its part of the day, until its speaker can be seen; then it stands above
// the head long enough to be read twice. Whoever has something to say indoors gets a small sign with their face over the roof.
// The talks of a part share its whole length. A place in the bread line does not last, so whoever stands there may speak sooner, and nobody
// speaks of what the map has yet to show, or begins what cannot be read to its end.
const OUT = ['queue', 'square', 'gate', 'grate', 'fields', 'plantyard'], inside = place => !OUT.includes(place) && !/^(yard|stairs)/.test(place);
const MOST = 2, first = l => l.text, near = (a, b, d = 5) => Math.hypot(a.x - b.x, a.z - b.z) < d;
const QUIET = 100; // after so many seconds without a word, somebody on the way indoors says it out here
const FIND = 12; // seconds that a face stays over a roof at the least: to see it, get there and open the building
export const reading = text => 2.4 + text.length * 0.1;
export function makeTalk({ day, visible, ui, heard, onOpen, onPick }) {
  let still = 0, length = 60, facts = [], waiting = [], on = [], signs = new Map(), rest = 0, clock = 0; const drop = b => { b.e.remove(); on.splice(on.indexOf(b), 1); };
  const need = lines => lines.reduce((a, l, i) => a + reading(first(l)) * (i < lines.length - 1 ? 0.55 : 1), 0.2), left = t => need(t.lines.slice(t.next));
  // When a talk may begin: at its time, after what it is about, sooner if the place in the line is about to be given up, and not too late.
  const leaving = t => t.line && t.lines.slice(t.next).some(l => { const p = day.by.get(l.who); return p?.inLine !== null && p?.inLine !== undefined && p.inLine / 0.84 * day.serve < t.time + 4; });
  // Whoever was sent for answers in there, not on the way.
  const there = t => { const l = t.lines[t.next]; return !l?.asked || day.by.get(l.who)?.in === l.place; };
  const due = t => there(t) && clock + left(t) <= length && t.for.every(f => f.at !== undefined ? clock > f.at + 3 : clock > t.last) && (clock >= t.due || (clock > 3 && (leaving(t) || (still > QUIET && inside(t.place) && onWay(t)))));
  const onWay = t => { const p = day.by.get(t.lines[t.next]?.who); return !!p && !p.in && p.path.length > 0; };
  const side = (p, q) => near(p, q) || (!!p.in && p.in === q.in), both = (t, p) => { const more = t.lines[t.next + 1], q = more && day.by.get(more.who); return !q?.stay || side(p, q); };
  const say = (p, text, talk, office) => { const b = { p, text, talk, office, from: clock, life: reading(text) * (office && office !== 'yours' ? 0.6 : 1), told: office, e: ui.say(p.id, text, office, () => onPick(p.id)) }; on.push(b); return b; };
  return {
    get on() { return on; }, get waiting() { return waiting; }, signs,
    // Lines of one scene, or an answer right after what was said to that person, belong together.
    // moments: { people, place, kind, names, done() } for all that this part will show. raid(line): said by the guard at an arrest. mix: a number from 0 to 1.
    begin(lines, long, known, { moments = [], raid = () => false, doomed = () => false, mix = 0.5 } = {}) { length = long; facts = moments; for (const b of on.slice()) drop(b); for (const s of signs.values()) s.e.remove(); signs.clear(); waiting = []; clock = rest = 0; let last = null; for (const l of lines) { const a = last?.lines.at(-1); if (a && ((l.scene && a.scene === l.scene) || (l.who === a.to && l.to === a.who && l.place === a.place))) last.lines.push(l); else waiting.push(last = { lines: [l], next: 0 }); }
      waiting = waiting.map(t => ({ ...t, lines: t.lines.filter(l => !known(l)) })).filter(t => t.lines.length); for (const t of waiting) { const [l] = t.lines, w = [l.who, l.to]; t.place = l.place; t.line = l.place === 'queue'; t.raid = raid(l); t.time = need(t.lines); t.last = Math.max(1, length - t.time - (inside(l.place) ? FIND : 3)); t.now = t.raid || l.asked || w.some(doomed);
        t.for = t.raid ? [] : facts.filter(f => !w.some(i => f.kind === 'dead' && f.people.includes(i)) && t.lines.some(l => f.names.some(n => n.test(l.text)) || (f.place === l.place && ['birth', 'breakin', 'dead'].includes(f.kind)) || (f.scene && f.scene === l.scene))); }
      waiting.sort((a, b) => b.now - a.now || a.for.length - b.for.length || b.line - a.line); waiting.forEach((t, i) => { t.due = t.now ? 0.5 : 2 + (t.last - 2) * (i + mix) / waiting.length; }); },
    office(id, text, yours) { const p = day.by.get(id); if (p && (yours ? p.stay && !p.hidden : visible(p))) { for (const b of on.filter(b => b.p === p)) drop(b); if (on.length >= MOST) drop(on[0]); say(p, text, null, yours === 'word' ? false : yours ? 'yours' : true).asked = !!yours; } },
    pass(dt) { clock += dt; }, // while nobody watches
    // After a time out of sight: what was said meanwhile has been said. An answer somebody was sent to give is the exception.
    miss() { for (const b of on.slice()) if (clock - b.from > b.life * 0.5) drop(b); else b.from = clock; const now = new Set(on.map(b => b.talk)); waiting = waiting.filter(t => t.lines[0].asked || now.has(t) || (!t.running && clock < t.due)); for (const t of waiting) t.running = now.has(t); },
    update(dt) {
      clock += dt; rest -= dt; still = on.length ? 0 : still + dt;
      for (const b of on.slice()) { const age = clock - b.from, gone = b.p.hidden || !b.p.stay || (!b.asked && !visible(b.p)); if (!b.told && age > b.life * 0.4) { b.told = true; heard(b.p.id, b.text); }
        if (!gone && age < b.life) continue; drop(b); if (!b.told && b.talk) { b.talk.next = b.talk.lines.findIndex(l => l.text === b.text); if (!waiting.includes(b.talk)) waiting.push(b.talk); } }
      for (const f of facts) if (f.at === undefined && f.done()) f.at = clock;
      // The answer comes while the question can still be read.
      for (const t of waiting.slice()) { if (!t.running) continue; const b = on.find(b => b.talk === t); if (b && clock - b.from < b.life * 0.55) continue; const l = t.lines[t.next], p = l && day.by.get(l.who); if (!l || !p?.stay) { waiting.splice(waiting.indexOf(t), 1); continue; } if (on.length < MOST && visible(p)) { say(p, first(l), t); t.next++; } else if (!b) t.running = false; }
      if (rest <= 0 && on.length < MOST && !waiting.some(t => t.running)) for (const t of waiting) { const l = t.lines[t.next], p = l && day.by.get(l.who), more = t.lines[t.next + 1], q = day.by.get(more?.who ?? (t.raid ? l.to : undefined)); if (!due(t) || !p?.stay || (p.busy && !t.raid) || !visible(p) || (t.raid && q && !(near(p, q, 2) && !p.path.length)) || (more && (on.length || (q?.stay && !(side(p, q) && visible(q)))))) continue; t.running = true; say(p, first(l), t); t.next++; rest = 1.2; break; }
      const want = new Map(); for (const t of waiting) { const p = day.by.get(t.lines[t.next]?.who); if (!due(t) || t.running || !p?.stay || !both(t, p)) continue; if (p.hidden && p.in && (!p.path.length || signs.has(p.in)) && (signs.has(p.in) || clock + left(t) + FIND <= length + 0.5)) { const l = want.get(p.in) || []; if (l.length < 3 && !l.includes(p.id)) l.push(p.id); want.set(p.in, l); } else if (!p.hidden && !p.busy && !visible(p) && (!p.path.length || signs.has('who:' + p.id))) want.set('who:' + p.id, [p.id]); }
      for (const [id, s] of signs) if (want.get(id)?.join() !== s.key) { s.e.remove(); signs.delete(id); } for (const [id, l] of want) if (!signs.has(id)) signs.set(id, { key: l.join(), e: ui.sign(l, () => onOpen(id)) });
    },
  };
}
