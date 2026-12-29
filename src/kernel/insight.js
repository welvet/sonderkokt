import { stream } from './rng.js';
import { JOB } from './world.js';
// What the player may see. Signs are honest but partial: behaviour, never numbers, never the reason.
export function insight(w, p) {
  const r = stream(w.seed, w.day, p.id, 'signs'), all = w.rules.signs.filter(d => d.when(p, w)).map(d => d.text(p, w));
  return { id: p.id, name: `${p.name} ${p.last}`, age: p.t.age, job: p.post ? JOB[p.post][p.rank] : p.t.age < 16 ? 'child' : 'no post', block: p.block, household: p.household,
    status: p.dead ? 'dead' : p.gone ? 'missing' : p.held ? 'in custody' : 'free', file: p.s.file > 0.6 ? 'red' : p.s.file > 0.25 ? 'amber' : 'clean', signs: all.filter(() => r() < 0.55).slice(0, 3) };
}
export function report(w) {
  return { day: w.day, ration: w.ration, harvestClaimed: Math.round(w.claimed), foodInBooks: Math.round(w.bookFood), events: w.ev.filter(e => e.day === w.day && e.pub).map(e => e.label), odd: w.people.filter(p => !p.dead && !p.gone).map(p => insight(w, p)).filter(i => i.signs.length >= 2).slice(0, 5) };
}
