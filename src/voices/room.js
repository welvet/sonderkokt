// A death that the family hides (p.kept). As long as it is hidden nobody says that the person is dead, mourns them or misses them, at home either:
// what is heard are things that sound harmless. When it comes out, whoever was told one of them remembers it.
const LEAST = 3, OUT = 6; // hints at most, one a day; days in which somebody comes back to it
const free = p => !p.dead && !p.gone && !p.held, warm = (p, id) => p.ties[id]?.warmth ?? 0;
export const veiled = (w, ...ids) => ids.some(i => Number.isInteger(i) && !!w.people[i]?.kept);

export function makeRoom() {
  const all = new Map();
  function topics(w, n, closed = () => false) {
    for (const p of w.people) if (p.kept && p.kept.by !== null && !all.has(p.id)) all.set(p.id, { x: p.id, by: p.kept.by, dead: p.dead, told: [], done: new Set(), last: -1, out: null });
    const out = [];
    for (const r of all.values()) { const X = w.people[r.x], add = (key, s, to, o = {}) => { if (!r.done.has(key)) out.push({ keys: [key], s, to, x: r.x, who: r.x, w: 4.4, how: 'sees', truth: 'lie', from: 0, days: 0, loose: true, room: r, step_: key, ...o }); };
      const F = w.people.filter(q => q.household === X.household && q.id !== r.x && free(q)), days = { slots: { n: String(w.day - r.dead) } };
      if (X.kept) { if (r.done.size >= LEAST || r.last === w.day) continue; const other = (s, q) => q.household === X.household || q.t.age < 6 ? null : 1 + warm(s, q.id) - (q.post === 'police' ? 0.5 : 0);
        for (const q of F) { if (q.id === r.by) add('room.two', q.id, other, { out: true, w: 5 }); else if (q.t.age > 5) add(q.t.age > 12 ? 'room.bed' : 'room.child', q.id, other, { out: true }); if (q.t.age > 12 && F.length > 1) add('room.home', q.id, (s, z) => z.household === X.household ? 1 : null, { in: /^home/, truth: 'true', w: 3.6 }); }
        if (w.day - r.dead > 1) for (const q of w.people) if (free(q) && q.t.age > 12 && q.household !== X.household && !q.ties[r.x]?.kind?.match(/spouse|parent|child/) && (q.block === X.block || (X.post && q.post === X.post) || q.ties[r.x])) for (const f of F) if (f.t.age > 5) add('room.ask', q.id, f.id, { ...days, truth: 'true', ask: true, w: 4.6 + warm(q, r.x) * 0.3 }); }
      else { r.out ??= { day: w.day, n, e: w.ev.findLast(e => e.type === 'found-out' && e.about === r.x) };
        const e = r.out.e; if (e && Number.isInteger(e.actor) && w.day - r.out.day <= 3 && free(w.people[e.actor])) add(`death.found.${e.how}`, e.actor, (s, q) => q.household === X.household || (q.t.age < 13 && s.t.age > 12) ? null : 1 + warm(s, q.id), { ...days, y: e.target, truth: 'true', must: true, w: 6, ev: e.id }); if (w.day - r.out.day > OUT || r.done.has('room.after') || r.done.has('death.late')) continue; const o = { ...days, truth: 'true', must: true, w: 5, ev: `room${r.x}` }, ear = (s, q) => q.household === X.household || q.t.age < 13 ? null : 1 + warm(s, q.id);
        const heard = r.told.filter(t => free(w.people[t.l]) && w.people[t.l].t.age > 12); if (!closed(r.x)) for (const t of heard) add('room.after', t.l, ear, { ...o, y: t.s });
        if (!e && !heard.length || w.day - r.out.day > 2) for (const q of w.people) if (free(q) && q.t.age > 12 && q.household !== X.household && (q.block === X.block || q.ties[r.x])) add('death.late', q.id, ear, o); } }
    return out;
  }
  function heard(w, t, s, l) { const r = t.room; if (!r) return; r.done.add(t.step_); r.last = w.day; const X = w.people[r.x]; if (/^room\.(two|bed|child)$/.test(t.step_)) r.told.push({ s: s.id, l: l.id }); if (t.step_ === 'room.ask' && X) r.told.push({ s: l.id, l: s.id }); }
  // Was it hidden for longer than a night, and for how long?
  const late = (w, x) => { const r = all.get(x); return r && !w.people[x].kept ? Math.max(2, (r.out?.day ?? w.day) - r.dead) : 0; };
  // It is out, and nobody outside the home has spoken of it yet.
  const pending = (w, x) => { const r = all.get(x); return !!r && !w.people[x].kept && w.day - (r.out?.day ?? w.day) <= OUT && ![...r.done].some(k => /^(room\.after|death\.)/.test(k)); };
  // What it costs the one who hid it.
  const cost = (w, x, id) => { const e = all.get(x)?.out?.e ?? w.ev.findLast(e => e.type === 'found-out' && e.about === x); return e?.target === id ? e.end : null; };
  return { topics, heard, late, pending, cost, list: () => [...all.values()] };
}
