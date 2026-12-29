import { P, push, say, attach, warm, free, kin, alive, mind, vary, adult, best, here, home, his } from './_mind.js';
// Envy needs a face. It settles on one neighbour, sours the tie, and is answered when that person falls.
const whole = (w, q) => home(w, q).find(k => k.t.age < 16 && kin(q.ties[k.id] || {}));
const lost = p => p.s.grief > 0.28 && p.mem.some(m => m.strength > 0.3 && kin(p.ties[m.victim] || {}));
export default [
  { kind: 'hook', id: 'envy-looks', phase: 'evening', each: (w, p) => { if (p.held || !adult(p)) return; const m = mind(p);
    if (m.envied !== undefined && !here(P(w, m.envied))) { if (!(p.s.envy > 0.1)) m.envied = undefined; return; }
    if (m.envied === undefined) { const near = free(w).filter(q => q !== p && adult(q) && q.household !== p.household && (q.block === p.block || q.post && q.post === p.post) && !((p.ties[q.id]?.warmth || 0) > 0.5));
      const g = lost(p) && vary(p, near.filter(q => whole(w, q))); if (g) { m.envied = g.id; m.envyKind = 'family'; }
      else if (p.t.greed + p.t.ambition > 1.12 && p.t.compassion < 0.7 && p.stash < 0.5) { const q = best(near.filter(q => q.stash > 1.8), q => q.stash - 2 * (p.ties[q.id]?.warmth || 0)); if (q) { m.envied = q.id; m.envyKind = 'bread'; } } if (m.envied === undefined) return; }
    const q = P(w, m.envied), x = m.envyKind === 'family' ? (whole(w, q) ? 0.35 * p.s.grief : 0) : q.stash > 1 && p.stash < q.stash ? 0.05 + 0.3 * p.s.hunger + 0.08 * Math.max(0, p.t.greed + p.t.ambition - 1.1) : 0;
    if (!x) { if (p.s.envy < 0.1) m.envied = undefined; return; }
    push(p, 'envy', x, m.envyKind === 'family' ? 'grief' : 'hunger'); if (p.s.envy > 0.2) warm(p, q, -0.12 * p.s.envy); } },
  { kind: 'line', id: 'envy-shows', param: 'envy', above: 0.42, weight: 3, ok: (p, w) => here(P(w, mind(p).envied)), text: (p, y, w) => { const q = P(w, mind(p).envied), k = whole(w, q);
    return mind(p).envyKind === 'family' && k ? `Began to go the long way round, so as not to meet ${q.name} walking with ${k.name}.` : `Began to notice which evenings there was smoke from ${q.name}'s chimney, and what it smelled of.`; } },
  ...['arrest', 'death', 'attack', 'accident'].map(on => ({ kind: 'reaction', id: `envied-${on}`, on, run: (w, e) => { const v = P(w, e.target); if (!v) return; for (const p of alive(w)) if (p !== v && p.id !== e.actor && !p.held && mind(p).envied === v.id && p.s.envy > 0.17) {
    push(p, 'envy', -0.7, e.id); attach(w, p, 'mind-glad', { cause: e.id, data: { who: v.id, ev: e.id } }); say(w, p, `Heard about ${e.label}. ${p.name} ate everything on ${his(p)} plate that evening, and slept.`, e.id, 3); } } })),
];
