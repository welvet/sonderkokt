// The cook decides what the ladle brings up, and what goes in the pot.
import { P, free, he, him, his, Cap, call, event, say, push, eff, learn, attach } from '../../api.js';
import { on, head, warm, best, decide, isKin, sin, shift, mark, hurt, later, due, settle } from './_work.js';
const short = w => w.ration < 0.92 || w.cover < 0.92;
export default [
  { kind: 'modifier', id: 'thick-soup', label: 'the soup from the bottom of the pot', days: 6, push: { hunger: -0.12 } },
  { kind: 'modifier', id: 'thin-soup', label: 'the thin soup', days: 6, push: { hunger: 0.1, anger: 0.03 } },
  { kind: 'event', id: 'ladling', place: 'kitchen', scope: 'city', cooldown: 4, chance: w => short(w) && on(w, 'kitchen').length ? 0.4 : 0,
    run: (w, r) => { const c = best(on(w, 'kitchen'), () => r()), F = free(w).filter(q => q !== c && (q.block === c.block || c.ties[q.id])); if (F.length < 3) return;
      const want = best(F, q => warm(c, q) * (isKin(c, q) ? 1.3 : 1) + 0.6 * q.s.hunger + (q.stash > 2 ? 0.3 * c.t.greed : 0)), loser = best(F.filter(q => q !== want && !isKin(c, q)), q => -warm(c, q) + 0.25 * (1 - q.s.standing) + (q.t.age > 60 ? 0.15 : 0) + r() * 0.3); if (!loser) return;
      if (decide(r, [['tilt', 0.35 + 0.35 * warm(c, want) + 0.3 * want.s.hunger], ['fair', 0.25 + 0.65 * eff(c, 'scruple') + 0.15 * c.s.fear]]) === 'fair') {
        if (isKin(c, want) && want.s.hunger > 0.25 && !c.once.workFair) { c.once.workFair = 1; say(w, c, `Gave ${call(w, c, want.id)} the same grey soup as everyone else. The whole queue was watching the ladle.`, null, 4); say(w, want, `Held out the bowl to ${call(w, want, c.id)} and got what everyone got.`, null, 3); shift(want, c, -0.1); push(c, 'standing', 0.15, 'life'); push(c, 'craft', 0.08, 'life'); } return; }
      const e = event(w, 'ladle', { actor: c.id, target: loser.id, about: loser.id, favoured: want.id, offence: 0.12, label: `the way ${c.name} filled the bowls`, did: n => `given ${n ?? loser.name} water and ${want.name} the meat` });
      attach(w, want, 'thick-soup', { cause: e.id }); attach(w, loser, 'thin-soup', { cause: e.id }); mark(w, loser, e.id); sin(c, e.id, loser.id); hurt(w, c, 0.2, e.id);
      say(w, c, `Reached to the bottom of the pot for ${call(w, c, want.id)}. ${loser.name}, next in line, got the top of it.`, e.id, 4); say(w, loser, `Stood behind ${want.name} in the soup line and could see the bottom of ${his(loser)} own bowl.`, e.id, 3);
      if (r() < 0.3 + 0.3 * loser.t.volatile) { learn(w, loser, { ev: e.id, actor: c.id }); shift(loser, c, -0.25); shift(loser, want, -0.15); } } },
  { kind: 'event', id: 'bad-meat', place: 'kitchen', scope: 'city', cooldown: 12, chance: w => w.day > 4 && on(w, 'kitchen').length ? (short(w) ? 0.09 : 0.04) : 0,
    run: (w, r) => { const c = head(w, 'kitchen') || on(w, 'kitchen')[0], hungry = short(w);
      if (decide(r, [['serve', 0.2 + 0.45 * c.s.fear + 0.2 * c.t.conform + (hungry ? 0.15 : 0)], ['bin', 0.15 + 0.4 * eff(c, 'scruple') + 0.3 * eff(c, 'bold') + 0.25 * c.s.craft]]) === 'bin') { const e = event(w, 'binned', { actor: c.id, pub: true, label: 'the day without meat', did: () => 'thrown away a week of meat' }); push(c, 'file', 0.3, e.id); push(c, 'craft', 0.1, e.id); for (const q of free(w)) push(q, 'hunger', 0.08, e.id); say(w, c, `Smelled the meat, and had it buried behind the kitchen. The office asked who had authorised it. ${Cap(he(c))} gave ${his(c)} own name.`, e.id, 4); return; }
      const e = event(w, 'spoiled', { actor: c.id, offence: 0.5, label: 'the bad meat', did: n => n ? `fed ${n} spoiled meat` : 'cooked spoiled meat' }); hurt(w, c, 0.3, e.id); later(w, 2, 'sickness', { ev: e.id });
      say(w, c, `Smelled the meat before ${he(c)} saw it. ${Cap(he(c))} put in vinegar and pepper, and served it${hungry ? '; there was nothing else' : ', because the menu had been signed'}.`, e.id, 5); for (const q of on(w, 'kitchen')) if (q !== c && r() < 0.6) { learn(w, q, { ev: e.id, actor: c.id }); say(w, q, `Saw what ${c.name} put in the pot, and ate only bread that night.`, e.id, 3); } } },
  { kind: 'event', id: 'after-the-meat', place: null, scope: 'city', chance: w => due(w, 'sickness') ? 1 : 0,
    run: (w, r) => { const d = due(w, 'sickness'); settle(w, d); const src = w.ev[d.ev], c = P(w, src.actor), F = free(w).filter(q => q !== c && q.post !== 'kitchen'), out = [];
      for (let i = 0; i < 3; i++) { const q = best(F.filter(q => !out.includes(q)), q => (q.t.age < 13 || q.t.age > 60 ? 0.35 : 0) + 0.5 * q.s.reserves + (1 - q.s.health) * 0.4 + r() * 0.8); if (q) out.push(q); } if (out.length < 2) return;
      const e = event(w, 'sickness', { source: src.id, target: out[0].id, pub: true, causes: [src.id], label: 'the kitchen sickness', fate: 'was ill from the kitchen meat', sick: out.map(q => q.id) });
      for (const q of out) { push(q, 'illness', 0.55, e.id); push(q, 'health', -0.08, e.id); mark(w, q, src.id); sin(c, src.id, q.id); say(w, q, `Was sick all night. So were ${out.filter(x => x !== q).map(x => x.name).join(' and ')}.`, e.id, 4); }
      if (!c.dead) { hurt(w, c, 0.35, e.id); const own = out.find(q => warm(c, q) > 0.4); say(w, c, own ? `Heard who was ill. One of them was ${call(w, c, own.id)}.` : `Heard the names of the sick read out at the clinic door, and knew what they had eaten.`, e.id, 4); } } },
];
