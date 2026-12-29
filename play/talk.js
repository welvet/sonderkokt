// Who says what, and when it can be heard. A line waits, within its part of the day, until its speaker can be seen; then it stands above
// the head long enough to be read twice. Whoever has something to say indoors gets a small sign with their face over the roof.
// Whoever will be indoors may say it on the way there: that is when most people can be seen.
const OUT = ['queue', 'square', 'gate', 'grate', 'fields', 'plantyard'], inside = place => !OUT.includes(place) && !/^(yard|stairs)/.test(place);
const MOST = 2, first = l => l.text, near = (a, b) => Math.hypot(a.x - b.x, a.z - b.z) < 5;
export const reading = text => 2.6 + text.length * 0.09;
export function makeTalk({ day, visible, ui, heard, onOpen, onPick }) {
  let waiting = [], on = [], signs = new Map(), rest = 0, clock = 0; const drop = b => { b.e.remove(); on.splice(on.indexOf(b), 1); };
  const say = (p, text, talk, office) => { const b = { p, text, talk, office, from: clock, life: reading(text) * (office ? 0.6 : 1), told: office, e: ui.say(p.id, text, office, () => onPick(p.id)) }; on.push(b); return b; };
  return {
    get on() { return on; }, get waiting() { return waiting; }, signs,
    // Lines of one scene, or an answer right after what was said to that person, belong together.
    begin(lines, length, known) { for (const b of on.slice()) drop(b); for (const s of signs.values()) s.e.remove(); signs.clear(); waiting = []; clock = rest = 0; let last = null; for (const l of lines) { const a = last?.lines.at(-1); if (a && ((l.scene && a.scene === l.scene) || (l.who === a.to && l.to === a.who && l.place === a.place))) last.lines.push(l); else waiting.push(last = { lines: [l], next: 0 }); }
      waiting = waiting.map(t => ({ ...t, lines: t.lines.filter(l => !known(l)) })).filter(t => t.lines.length); waiting.forEach((t, i) => { t.due = inside(t.lines[0].place) ? 1 : length * (0.04 + 0.42 * i / waiting.length); }); },
    office(id, text) { const p = day.by.get(id); if (p && visible(p)) { if (on.length >= MOST) drop(on[0]); say(p, text, null, true); } },
    pass(dt) { clock += dt; }, // while nobody watches
    update(dt) {
      clock += dt; rest -= dt;
      for (const b of on.slice()) { const age = clock - b.from, gone = b.p.hidden || !b.p.stay || !visible(b.p); if (!b.told && age > b.life * 0.4) { b.told = true; heard(b.p.id, b.text); }
        if (!gone && age < b.life) continue; drop(b); if (!b.told && b.talk) { b.talk.next = b.talk.lines.findIndex(l => l.text === b.text); if (!waiting.includes(b.talk)) waiting.push(b.talk); } }
      // The answer comes while the question can still be read.
      for (const t of waiting.slice()) { if (!t.running) continue; const b = on.find(b => b.talk === t); if (b && clock - b.from < b.life * 0.55) continue; const l = t.lines[t.next], p = l && day.by.get(l.who); if (!l || !p?.stay) { waiting.splice(waiting.indexOf(t), 1); continue; } if (on.length < MOST && visible(p)) { say(p, first(l), t); t.next++; } else if (!b) t.running = false; }
      if (rest <= 0 && on.length < MOST && !waiting.some(t => t.running)) for (const t of waiting) { const l = t.lines[t.next], p = l && day.by.get(l.who), more = t.lines[t.next + 1], q = more && day.by.get(more.who); if (t.due > clock || !p?.stay || p.busy || !visible(p) || (more && (on.length || (q?.stay && !near(p, q))))) continue; t.running = true; say(p, first(l), t); t.next++; rest = 1.2; break; }
      const want = new Map(); for (const t of waiting) { const p = day.by.get(t.lines[t.next]?.who); if (t.due <= clock && !t.running && p?.stay && p.hidden && p.in && !p.path.length) { const l = want.get(p.in) || []; if (l.length < 3 && !l.includes(p.id)) l.push(p.id); want.set(p.in, l); } }
      for (const [id, s] of signs) if (want.get(id)?.join() !== s.key) { s.e.remove(); signs.delete(id); } for (const [id, l] of want) if (!signs.has(id)) signs.set(id, { key: l.join(), e: ui.sign(l, () => onOpen(id)) });
    },
  };
}
