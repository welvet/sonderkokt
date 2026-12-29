import { free } from './kernel/world.js';
import { stream } from './kernel/rng.js';
// Stand-ins for the player. They only see what a player would: the police file, not the truth.
const files = (w, min) => free(w).filter(p => p.t.age >= 15 && p.s.file > min).sort((a, b) => b.s.file - a.s.file).map(p => p.id);
const heldOver = (w, n) => w.people.filter(p => p.held && w.day - p.held.since >= n).map(p => p.id);
export const ADMINS = {
  soft: w => ({ ration: 1, grant: () => true, release: heldOver(w, 1) }),
  steady: w => ({ ration: w.bookFood < 95 ? 0.85 : 1, arrest: w.day % 2 ? files(w, 0.5).slice(0, 1) : [], release: heldOver(w, 4), grant: (w, e) => stream(w.seed, e.id, 'g')() < 0.5 }),
  harsh: w => ({ ration: w.day < 4 ? 1 : 0.68, searches: true, arrest: files(w, 0.42).slice(0, 2), release: heldOver(w, 9), grant: () => false, claim: w.day % 5 === 0 ? 1 : 0 }),
  squeeze: w => ({ ration: w.day < 5 ? 1 : w.day < 15 ? 0.47 : w.day < 22 ? 0.75 : 1, searches: w.day > 8, arrest: files(w, 0.42).slice(0, 1), release: heldOver(w, 5), grant: (w, e) => stream(w.seed, e.id, 'g')() < 0.3, claim: [8, 15, 23].includes(w.day) ? 1 : 0 }),
};
