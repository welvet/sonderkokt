import { P, he, his, him, call, event, say, push, attach, has, loss, eff, stream, causeIds } from '../../api.js';
import { on, best, warm, adult, W } from './_work.js';
// What a district does when too many of its people are in the cells. First it holds together with whoever is left. Then it gives way, and not always in the same place.
const here = p => !p.dead && !p.gone, held = w => w.people.filter(p => p.held);
const mean = (w, k) => { const L = w.people.filter(here); return L.reduce((s, p) => s + p.s[k], 0) / (L.length || 1); };
const strainOf = w => held(w).length;
const FULL = { workshop: 9, power: 6 }, LEAST = { farm: 8, depot: 2, kitchen: 2 };
const fit = p => here(p) && !p.held && p.t.age >= 16 && p.t.age < 71 && p.s.health > 0.5 && p.s.illness < 0.35 && !p.rank && p.s.fear < 0.9;
const TOOL = { workshop: 'lathe', power: 'boiler gate' };
export default [
  { kind: 'modifier', id: 'crank', label: 'the work done by hand', days: 5, world: { made: 1.15 }, push: { fatigue: (w, p) => p.post === 'workshop' ? 0.06 : 0 } },
  { kind: 'modifier', id: 'shorter-list', label: 'the shorter list', days: 8, world: { levy: 0.88 } },

  // An empty place at a machine is filled by whoever is nearest, and it still has somebody's height and habits.
  { kind: 'event', id: 'called-up', scope: 'city', place: 'workshop', part: 'work', bring: 'event', cooldown: 3, chance: w => w.day > 5 && ['workshop', 'power'].some(k => on(w, k).length <= FULL[k] - 3 && w.people.some(p => p.held && p.post === k)) ? 0.7 : 0,
    run: (w, r) => { const k = best(['workshop', 'power'].filter(k => on(w, k).length <= FULL[k] - 3 && w.people.some(p => p.held && p.post === k)), k => 1 - on(w, k).length / FULL[k]); if (!k) return;
      const q = best(w.people.filter(p => fit(p) && p.post !== k && (!p.post || LEAST[p.post] !== undefined && on(w, p.post).length > LEAST[p.post])), p => (p.post ? 0 : 0.6) + 0.5 * p.s.health - (p.t.age < 18 || p.t.age > 62 ? 0.3 : 0) + r() * 0.3), v = best(w.people.filter(p => p.held && p.post === k), p => w.ev[p.held.ev]?.day ?? 0); if (!q || !v) return;
      const e = event(w, 'called-up', { actor: q.id, target: v.id, about: q.id, pub: true, causes: [v.held.ev], label: `the place ${v.name} left at work`, did: n => `been put in ${n}'s place` }); q.was_ = q.post; q.post = k; q.skill = Math.min(q.skill ?? 0.4, 0.45); push(q, 'fatigue', 0.12, e.id); push(q, 'strain', 0.06, e.id);
      say(w, q, warm(q, v) > 0.25 ? `Was put at ${call(w, q, v.id)}'s ${TOOL[k]} until ${he(v)} came back. The gloves on the hook had kept the shape of ${his(v)} hands.` : q.t.age > 60 ? `Was fetched back to work at ${q.t.age}, to ${v.name}'s ${TOOL[k]}. Nobody asked if ${he(q)} could still see the marks.` : `Was put at ${v.name}'s ${TOOL[k]} without being shown anything. There was a mark on the floor where ${v.name} had always stood.`, e.id, 4); } },
  { kind: 'event', id: 'turned-by-hand', scope: 'city', place: 'workshop', part: 'work', bring: 'event', cooldown: 6, chance: w => w.day > 7 && (w.power ?? 1) < 0.72 && w.goods < 14 && on(w, 'workshop').length > 3 && !has(w, 'city', 'crank') ? 0.6 : 0,
    run: w => { const p = best(on(w, 'workshop'), q => q.skill + 0.4 * q.t.grasp); if (!p) return; const e = event(w, 'by-hand', { actor: p.id, about: p.id, pub: true, label: 'the work done by hand', did: () => 'turned the machines by hand' }); attach(w, 'city', 'crank', { cause: e.id }); push(p, 'craft', 0.15, e.id);
      say(w, p, `Took the belt off the dead motor and put two people on a crank. It was slower, and for the first time ${he(p)} could hear what the lathe was doing.`, e.id, 4); } },
  // Why less was asked for is not known. A clerk may have counted, or a page may have been left out.
  { kind: 'event', id: 'list-shorter', scope: 'city', place: 'depot', part: 'work', bring: 'event', max: 1, cooldown: 30, chance: w => w.day > 9 && w.levyMiss > 0.18 ? 0.35 : 0,
    run: w => { const c = best(on(w, 'depot'), q => q.rank ? 1 : 0.2 * q.t.scruple), e = event(w, 'shorter-list', { actor: c?.id, pub: true, label: 'the shorter list', did: () => 'read out the shorter list' }); attach(w, 'city', 'shorter-list', { cause: e.id }); if (c) say(w, c, `The new list from the Capital had one line fewer than the last. Turned it over to see if the line was on the back.`, e.id, 4); } },

  // Cells made for four.
  { kind: 'event', id: 'cell-fever', scope: 'city', place: 'cells', bring: 'event', cooldown: 4, chance: w => strainOf(w) >= 9 ? 0.4 : 0,
    run: (w, r) => { const H = held(w).sort((a, b) => a.s.health - b.s.health), v = H[Math.floor(r() * 3)] ?? H[0]; if (!v) return; const e = event(w, 'cell-fever', { target: v.id, about: v.id, causes: [v.held.ev], pub: true, label: 'the fever in the cells', did: n => `left ${n} in a full cell` }), n = H.length;
      for (const p of H.filter(p => p !== v).sort((a, b) => stream(w.seed, w.day, a.id, 'lice')() - stream(w.seed, w.day, b.id, 'lice')()).slice(0, 3)) push(p, 'illness', 0.4, e.id); push(v, 'illness', 0.55, e.id); push(v, 'health', -0.1, e.id);
      say(w, v, `There were ${n} of them in cells made for four, and one bucket. The fever began with ${him(v)}.`, e.id, 4); const g = best(on(w, 'police'), q => eff(q, 'compassion')); if (g) { push(g, 'illness', 0.25, e.id); say(w, g, `Stopped going into the cells to count. Counted the coughs from the corridor.`, e.id, 3); } } },

  // A family that has had somebody taken does not always wait for the next one.
  { kind: 'event', id: 'empty-flat', scope: 'city', place: 'grate', cooldown: 6, max: 1, chance: w => w.day > 13 && strainOf(w) >= 9 && w.day < 30 ? 0.2 : 0,
    run: (w, r) => { const H = {}; for (const p of w.people) if (here(p) && !p.held && !p.preg) (H[p.household] ??= []).push(p); const taken = new Set(w.ev.filter(e => e.type === 'arrest' || e.type === 'death').map(e => P(w, e.target)?.household));
      const F = best(Object.values(H).filter(F => F.length > 1 && F.length < 6 && taken.has(F[0].household) && F.some(adult) && F.every(p => p.s.health > 0.35)), F => Math.max(...F.map(p => p.s.grievance + 0.5 * eff(p, 'bold') + 0.4 * p.s.file)) + 0.2 * r()); if (!F) return; const l = best(F.filter(adult), p => eff(p, 'bold') + p.s.grievance), c = causeIds(l, 'grievance', 1);
      const evs = F.map(p => { const e = event(w, 'escape', { actor: p.id, target: p.id, about: p.id, pub: true, causes: c, label: `${p.name}'s disappearance`, fate: 'was gone in the morning', did: () => 'gone' }); say(w, p, p === l ? `Laid the table for supper, so that it would look right from the door. Then took the others out through the tunnel, one hand on the next.` : `Was told to put on two of everything and not to ask. Went through the tunnel holding on to ${call(w, p, l.id)}'s coat.`, e.id, 5); return [p, e]; });
      for (const p of F) p.gone = w.day; for (const [p, e] of evs) loss(w, e, p, 0.6);
      const n = best(w.people.filter(q => here(q) && !q.held && adult(q) && q.block === l.block), q => warm(q, l) + 0.2 * r()); if (n) say(w, n, `Went in to ${l.name}'s and found the table laid and the soup still warm. Ate it standing up, and told nobody until the next day.`, evs[0][1].id, 4); } },

  // The long strike. One post sitting down is an evening's talk. All of them is a morning with no sound in it.
  { kind: 'event', id: 'no-sound', scope: 'city', place: 'square', part: 'evening', bring: 'event', cooldown: 30, max: 1, chance: w => w.day > 14 && strainOf(w) >= 8 && mean(w, 'grievance') > 0.38 && !W(w).still ? 0.14 : 0,
    run: w => { const A = w.people.filter(p => here(p) && !p.held && adult(p) && p.post && p.post !== 'police'), l = best(A, p => p.s.grievance + 0.4 * eff(p, 'bold') + 0.3 * p.s.standing); if (!l) return; const e = event(w, 'long-strike', { actor: l.id, pub: true, offence: 0.7, causes: causeIds(l, 'grievance', 2), label: 'the mornings without a sound', did: () => 'asked everyone to stay at home until the cells were opened' });
      W(w).still = { ev: e.id, day: w.day, held: strainOf(w), by: l.id }; push(l, 'file', 0.3, e.id); push(l, 'standing', 0.2, e.id); (e.claims ??= []).push({ by: l.id, to: 'queue', act: 'ask', about: null, what: 'stay-home', believes: true, why: 'duty', mood: 'cold' });
      say(w, l, `Went from door to door with one sentence: nobody works until the cells are opened. Most of them had been waiting for somebody to say it.`, e.id, 5); } },
  { kind: 'hook', id: 'still', phase: 'evening', run: w => { const s = W(w).still; if (!s || s.over) return; const l = P(w, s.by), now = strainOf(w);
    if (now < 0.6 * s.held || w.ration > 0.95) { s.over = w.day; for (const p of w.people) if (here(p)) push(p, 'efficacy', 0.05, s.ev); if (here(l)) say(w, l, now < 0.6 * s.held ? `The cells were opened, not all of them. In the morning people went to work, and looked at one another on the way.` : `There was a full loaf on the counter again. People took it, and in the morning they went to work. The cells had not been opened.`, s.ev, 5); return; }
    if (w.day - s.day > 4) { s.over = w.day; for (const p of w.people) if (here(p)) push(p, 'efficacy', -0.12, s.ev); if (here(l)) say(w, l, l.held ? `Heard the workshop start up again through the wall of the cell.` : `Heard the workshop start up again. Nobody had decided it. It had only been cold for five days.`, s.ev, 5); return; }
    for (const p of w.people) if (here(p) && !p.held && p.post && p.post !== 'police') { p.cd.strike = w.day - 11; if (p.s.belief < 0.72 && p.t.conform < 0.9) { push(p, 'efficacy', 0.3, s.ev); push(p, 'grievance', 0.14, s.ev); push(p, 'trust', -0.1, s.ev); } } } },
];
