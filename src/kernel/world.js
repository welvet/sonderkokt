import { stream, pick, clamp, shuffle } from './rng.js';
import { MAX_HOMES } from '../map.js';
import { canBe } from './places.js';

const F = ['Mara','Ilse','Vera','Nadia','Agnes','Lena','Odile','Petra','Runa','Sabine','Tilda','Ursa','Wanda','Yara','Zofia','Bruna','Celia','Dora','Edda','Freya','Greta','Hanne','Ines','Jana','Katya','Livia','Marta','Nell','Olga','Paula','Rosa','Sonja','Thea','Vilma','Anneke','Berit','Dagny','Elke','Frida','Gerda','Heike','Irma','Klara','Liesl','Mina','Nora','Orla','Signe','Tove','Ulla'];
const M = ['Tomas','Marek','Anton','Bruno','Casimir','Dieter','Emil','Felix','Gregor','Henrik','Ivo','Josef','Konrad','Lukas','Milan','Niko','Oskar','Pavel','Radek','Stefan','Teodor','Viktor','Walter','Yuri','Zeno','Albin','Benno','Cyril','Armin','Boris','Claus','Dmitri','Egon','Florian','Georg','Hugo','Igor','Janek','Karel','Leon','Matti','Nils','Otto','Piotr','Ruben','Sergei','Till','Urban','Vaclav','Wim'];
const L = ['Voss','Harrow','Lind','Keller','Moravec','Brandt','Osk','Pell','Radu','Sorel','Tarn','Ulrich','Weiss','Zelenka','Crane','Dusek','Falk','Grau','Holt','Ister','Jarrow','Kessel'];
const POSTS = { farm: 12, workshop: 9, power: 6, depot: 4, police: 4, kitchen: 3, clinic: 2 };
export const JOB = { farm: ['grower', 'farm foreman'], workshop: ['machinist', 'workshop foreman'], power: ['plant technician', 'plant engineer'],
  depot: ['depot hand', 'depot clerk'], police: ['guard', 'guard captain'], kitchen: ['cook', 'head cook'], clinic: ['nurse', 'doctor'] };
export const FACTIONS = { ledger: 'the Ledger', wards: 'the Wards', vigil: 'the Vigil', door: 'the Door' };

export function tie(p, id, kind = 'acquaintance', warmth = 0, trust = 0.3) { return p.ties[id] ??= { kind, warmth, trust, owes: 0 }; }
export const alive = w => w.people.filter(p => !p.dead && !p.gone);
export const atLiberty = w => alive(w).filter(p => !p.held);
// While an event with a place runs, this is everyone who could be there.
export const free = w => w.run?.pull === true && w.run.place ? atLiberty(w).filter(p => canBe(w, p, w.run.place)) : atLiberty(w);
export const kin = t => ['spouse', 'child', 'parent', 'sibling', 'partner'].includes(t.kind);

export function makeWorld(seed, rules, opts = {}, n = 50) {
  const STATE = Object.fromEntries(Object.entries(rules.params).filter(([, d]) => !d.trait));
  const r = stream(seed, 'gen'), g = () => clamp((r() + r() + r()) / 3 * 1.5 - 0.25); // wide bell
  const w = { seed, rules, opts, stats: {}, queue: [], evcd: {}, now: 'kernel', day: 0, days: opts.days ?? 30, people: [], ev: [], blocks: ['A', 'B', 'C', 'D'], log: [], policies: {},
    ration: 1, rationEv: null, food: 110, bookFood: 110, goods: 20, fuel: 12, condition: 0.9, cold: 0.25, levyMiss: 0, strikes: 0, capital: 0.7, grip: 0.5 };
  const fn = shuffle(r, F), mn = shuffle(r, M), ln = shuffle(r, L); let hh = 0;
  const make = (sex, age, last, house) => {
    const p = { id: w.people.length, name: (sex === 'f' ? fn : mn).pop(), last, sex, household: house, block: w.blocks[house % 4],
      t: { bold: g(), compassion: g(), scruple: g(), conform: g(), greed: g(), ambition: g(), volatile: 0.4 + 0.6 * g(), age },
      ties: {}, knows: [], mem: [], diary: [], did: {}, cd: {}, led: {}, once: {}, stash: r() < 0.3 ? 1 + r() * 3 : 0,
      post: null, rank: 0, faction: null, informer: false, held: false, goal: null, past: null, grievanceTarget: null };
    p.s0 = { health: clamp(1 - Math.max(0, age - 45) / 80 - r() * 0.15), belief: clamp(0.25 + 0.5 * p.t.conform + (r() - 0.5) * 0.4),
      trust: clamp(0.5 + (r() - 0.5) * 0.4), blame: clamp(0.75 - 0.6 * p.t.conform + (r() - 0.4) * 0.5),
      efficacy: clamp(0.2 + 0.5 * p.t.bold + (r() - 0.5) * 0.4), order: clamp(0.2 + 0.6 * p.t.conform + (r() - 0.5) * 0.4), standing: clamp(0.2 + 0.3 * p.t.ambition + r() * 0.3) };
    for (const [k, d] of Object.entries(rules.params)) if (d.trait && !d.core) p.t[k] = d.gen ? d.gen(p, stream(seed, 'trait', k, p.id)) : 0.5;
    p.s = {}; for (const [k, d] of Object.entries(STATE)) { p.s[k] = typeof d.base === 'function' ? d.base(p) : d.base ?? 0.75; if (d.init) p.s[k] = clamp(d.init(p, stream(seed, 'init', k, p.id))); p.led[k] = {}; }
    w.people.push(p); return p;
  };
  const link = (a, b, ka, kb, lo = 0.6, hi = 1) => { const x = lo + r() * (hi - lo); a.ties[b.id] = { kind: ka, warmth: x, trust: clamp(x - r() * 0.2), owes: 0 };
    const y = lo + r() * (hi - lo); b.ties[a.id] = { kind: kb, warmth: y, trust: clamp(y - r() * 0.2), owes: 0 }; };
  while (w.people.length < n) { // when all flats are taken, the last one is shared
    const last = ln[hh % ln.length], h = Math.min(hh++, MAX_HOMES - 1), left = n - w.people.length, roll = r();
    if (roll < 0.45 && left >= 3) { // couple with children
      const a = 28 + Math.floor(r() * 25), m = make('m', a, last, h), f = make('f', a - 3 + Math.floor(r() * 6), last, h);
      link(m, f, 'spouse', 'spouse', 0.35, 1);
      const k = 1 + (r() < 0.45 && left >= 4 ? 1 : 0), kids = [];
      for (let i = 0; i < k; i++) { const c = make(r() < 0.5 ? 'f' : 'm', Math.max(7, a - 22 - Math.floor(r() * 8)), last, h); link(m, c, 'child', 'parent', 0.5, 1); link(f, c, 'child', 'parent', 0.6, 1); kids.push(c); }
      if (kids[1]) link(kids[0], kids[1], 'sibling', 'sibling', 0.3, 0.95);
    } else if (roll < 0.7 && left >= 2) { const a = 20 + Math.floor(r() * 30); link(make(r() < 0.5 ? 'f' : 'm', a, last, h), make(r() < 0.5 ? 'f' : 'm', a + 3, last, h), 'sibling', 'sibling', 0.4, 1); }
    else if (roll < 0.85 && left >= 2) { const a = 60 + Math.floor(r() * 14); link(make(r() < 0.5 ? 'f' : 'm', a, last, h), make(r() < 0.5 ? 'f' : 'm', a - 27, last, h), 'child', 'parent', 0.4, 1); }
    else make(r() < 0.5 ? 'f' : 'm', 19 + Math.floor(r() * 45), last, h);
  }
  // Siblings and children who left home: families cross household lines.
  const adults = w.people.filter(p => p.t.age >= 18);
  for (let i = 0; i < 5; i++) { const a = pick(r, adults), b = pick(r, adults); if (a.household !== b.household && !a.ties[b.id] && Math.abs(a.t.age - b.t.age) < 14) { link(a, b, 'sibling', 'sibling', 0.4, 0.95); a.last === b.last || (b.wasBorn = a.last); } }
  const slots = shuffle(r, Object.entries(POSTS).flatMap(([k, c]) => Array(c).fill(k)));
  for (const p of shuffle(r, w.people.filter(p => p.t.age >= 16 && p.t.age < 68))) { if (!slots.length) break; p.post = slots.pop(); p.skill = 0.3 + 0.6 * r(); }
  for (const post in POSTS) { const c = w.people.filter(p => p.post === post).sort((a, b) => (b.t.ambition + b.s.standing) - (a.t.ambition + a.s.standing)); const a = c.find(p => p.t.age >= 25) ?? c.sort((a, b) => b.t.age - a.t.age)[0]; if (a) { a.rank = 1; a.s.standing = clamp(a.s.standing + 0.2); } }
  // Friends, rivals, workmates.
  for (const p of w.people) {
    const near = shuffle(r, w.people.filter(q => q !== p && !p.ties[q.id] && (q.block === p.block || (p.post && q.post === p.post)) && Math.abs(q.t.age - p.t.age) < 25));
    for (const q of near.slice(0, 3)) { const riv = r() < 0.22; if (riv) { link(p, q, 'rival', 'rival', 0, 0.1); p.ties[q.id].warmth = -0.25 - r() * 0.4; q.ties[p.id].warmth = -0.1 - r() * 0.4; } else link(p, q, 'friend', 'friend', 0.25, 0.75); }
  }
  // Faction seeds.
  for (const f in FACTIONS) for (const p of shuffle(r, adults.filter(a => !a.faction && fit(a, f) > 0.55)).slice(0, 2)) { p.faction = f; p.s.commitment = 0.4 + 0.3 * r(); }
  // Buried pasts. Nobody sees these until something digs them up.
  // A past is rare: about 40% of adults carry one. init returns the past's data, or null if it does not suit them.
  const pasts = Object.values(rules.pasts); if (pasts.length) for (const p of shuffle(r, adults).slice(0, Math.round(adults.length * 0.4))) for (let i = 0; i < 4 && !p.past; i++) { const d = pick(r, pasts), x = d.init(w, p, r); if (x) p.past = { kind: d.id, ...x }; }
  for (const p of w.people) p.goal = firstGoal(w, p, r);
  return w;
}
export function fit(p, f) {
  const o = p.s.order, t = p.t;
  return { ledger: 0.5 * o + 0.5 * t.ambition, wards: 0.6 * t.compassion + 0.4 * (1 - t.greed), vigil: 0.6 * o + 0.4 * p.s.belief, door: 0.6 * (1 - o) + 0.4 * p.s.blame }[f];
}
function firstGoal(w, p, r) {
  const dep = Object.entries(p.ties).filter(([id, t]) => kin(t) && (w.people[id].t.age < 16 || w.people[id].t.age > 66)).map(([id]) => +id);
  if (p.t.age < 16) return { kind: 'grow' };
  const o = [['protect', dep.length ? 0.5 + p.t.compassion : 0], ['rise', p.t.ambition * (p.rank ? 0.4 : 1)], ['leave', 0.7 * (1 - p.s.order) * p.t.bold], ['quiet', 0.45 * (1 - p.t.bold) + 0.1]].map(([k, v]) => [k, v * (0.6 + r() * 0.8)]).sort((a, b) => b[1] - a[1])[0][0];
  return o === 'protect' ? { kind: o, who: pick(r, dep) } : { kind: o };
}
