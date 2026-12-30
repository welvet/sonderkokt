import { doorsteps } from './life.js';
import { Building } from './kit.js';
// One function per building. Each stands on its own, centred on 0,0, with its front to +z. layout.js says where it goes.
// b.e is the outside, b.roof goes when the building is opened, b.k is the inside.
// The idea behind all of them: plain concrete halls built for machines, later forced to hold people. Most machines are dead and have been given handles.

// --- Small things used in several places ---
const Q = Math.PI / 2, noise = i => Math.abs((Math.sin(i * 91.7) * 43758.5) % 1);
export function note(k, x, y, z, ry = 0) { k.at(x, y, z, ry, () => { k.box(0, 0, 0, 0.26, 0.32, 0.02, 'paper', { flat: true }); k.box(0, 0.28, 0.012, 0.16, 0.07, 0.01, 'tape', { flat: true }); }); }
function bed(k, x, z, ry, cover = 'coatNavy') { k.at(x, 0, z, ry, () => { k.box(0, 0.2, 0, 0.95, 0.1, 1.9, 'metalDark', { cut: false }); for (const a of [-1, 1]) for (const c of [-1, 1]) k.box(a * 0.42, 0, c * 0.88, 0.06, c < 0 ? 0.85 : 0.6, 0.06, 'metalDark'); k.box(0, 0.3, 0, 0.88, 0.16, 1.82, 'sack', { cut: false }); k.box(0, 0.36, 0.28, 0.93, 0.15, 1.28, cover, { cut: false }); k.box(0, 0.44, -0.68, 0.56, 0.1, 0.32, 'white', { cut: false }); k.box(0, 0.55, -0.9, 0.9, 0.06, 0.05, 'metalDark'); }); }
function mat(k, x, z) { k.box(x, 0.02, z, 0.78, 0.13, 1.6, 'coatGrey', { cut: false }); k.box(x, 0.14, z - 0.62, 0.5, 0.08, 0.3, 'sack', { cut: false }); }
function table(k, x, z, w, d, places = 0) { k.box(x, 0.68, z, w, 0.08, d, 'wood'); for (const [a, b] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) k.box(x + a * (w / 2 - 0.08), 0, z + b * (d / 2 - 0.08), 0.07, 0.68, 0.07, 'metalDark'); for (let i = 0; i < places; i++) { const px = x + (i % 2 ? 1 : -1) * w * 0.27, pz = z + (i < 2 ? -1 : 1) * d * 0.28; k.cyl(px, 0.76, pz, 0.13, 0.05, 'metal', { flat: true }); } }
function chair(k, x, z, ry) { k.at(x, 0, z, ry, () => { k.box(0, 0.42, 0, 0.42, 0.06, 0.42, 'wood'); k.box(0, 0.66, -0.19, 0.42, 0.24, 0.05, 'wood'); for (const [a, b] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) k.box(a * 0.17, 0, b * 0.18, 0.05, b < 0 ? 0.9 : 0.42, 0.05, 'metalDark'); }); }
export function bench(k, x, z, ry, len = 1.7) { k.at(x, 0, z, ry, () => { k.box(0, 0.38, 0, len, 0.1, 0.42, 'woodDark'); for (const s of [-1, 1]) k.slab(s * len * 0.34, 0, 0, 0.3, 0.38, 0.4, 'wallPale', { cut: 0.07, bevel: 0 }); }); }
function stove(b, x, z) { b.k.slab(x, 0, z, 0.7, 0.85, 0.6, 'black', { cut: 0.1 }); b.k.cyl(x - 0.12, 0.85, z - 0.1, 0.09, 1.65, 'rust', { seg: 6 }); b.k.cyl(x + 0.16, 0.85, z + 0.06, 0.15, 0.2, 'metal', { seg: 8 }); b.screen(x, 0.3, z + 0.31, 0.3, 0.16, 0.02, 'flame'); }
function cupboard(k, x, z, ry, color = 'plateDark') { k.at(x, 0, z, ry, () => { k.slab(0, 0, 0, 1, 1.7, 0.45, color, { cut: 0.06 }); k.box(0, 0.12, 0.23, 0.03, 1.45, 0.02, 'black'); for (const y of [1.2, 1.32, 1.44]) for (const s of [-1, 1]) k.box(s * 0.25, y, 0.23, 0.3, 0.04, 0.02, 'black'); }); }
export function crate(k, x, y, z, s = 0.8, ry = 0, color = 'crate') { k.at(x, y, z, ry, () => { k.slab(0, 0, 0, s, s, s, color, { cut: s * 0.1 }); for (const f of [0.1, 0.78]) k.box(0, s * f, 0, s * 1.05, s * 0.1, s * 1.05, 'metalDark', { cut: false }); k.box(0, s * 0.36, s * 0.51, s * 0.36, s * 0.26, 0.02, 'paper', { flat: true }); }); }
export function drum(k, x, y, z, color = 'drum') { k.cyl(x, y, z, 0.36, 1, color, { seg: 8 }); for (const f of [0.28, 0.66]) k.cyl(x, y + f, z, 0.385, 0.05, 'metalDark', { seg: 8 }); k.cyl(x, y + 1, z, 0.3, 0.02, 'metalDark', { seg: 8 }); }
export function sack(k, x, y, z, ry = 0) { k.at(x, y, z, ry, () => { k.slab(0, 0, 0, 0.75, 0.32, 0.5, 'sack', { cut: 0.14, bevel: 0.12 }); k.box(0.42, 0.12, 0, 0.14, 0.12, 0.12, 'sack'); }); }
function hanging(b, x, y, z) { b.k.box(x, y + 0.12, z, 0.03, 0.4, 0.03, 'black'); b.k.slab(x, y + 0.02, z, 0.5, 0.14, 0.3, 'metalDark', { cut: 0.07, top: [0.5, 0.5] }); b.lamp(x, y, z, 0.1); }
// A louvred box on a roof. The big ones once cleaned the air.
function vent(k, x, y, z, s = 1, dead = true) { k.slab(x, y, z, 0.8 * s, 0.55 * s, 0.8 * s, 'plate', { cut: 0.1 * s }); for (let i = 0; i < 3; i++) k.box(x, y + (0.1 + i * 0.13) * s, z + 0.41 * s, 0.55 * s, 0.05 * s, 0.03, 'black'); if (dead) k.box(x, y + 0.55 * s, z, 0.5 * s, 0.03, 0.62 * s, 'rust', { ry: 0.4 }); }
function duct(k, pts, s, color = 'metal') { for (let i = 1; i < pts.length; i++) { const [a, b] = [pts[i - 1], pts[i]], d = a.map((v, j) => Math.abs(v - b[j])), m = a.map((v, j) => (v + b[j]) / 2); k.slab(m[0], m[1] - (d[1] + s) / 2, m[2], d[0] + s, d[1] + s, d[2] + s, color, { cut: s * 0.2 }); const long = Math.max(...d), n = Math.floor(long / 1.1); for (let j = 1; j <= n; j++) { const f = j / (n + 1), p = a.map((v, q) => v + (b[q] - v) * f), t = d.map(v => v === long ? 0.08 : s * 1.12); k.box(p[0], p[1] - t[1] / 2, p[2], t[0], t[1], t[2], 'metalDark', { cut: false }); } } }
// A hand wheel on a stem that used to turn by itself, with the dead motor still behind it and a note.
export function valve(k, x, y, z, ry = 0, s = 1) { k.at(x, y, z, ry, () => { k.slab(0, -0.2 * s, -0.08, 0.36 * s, 0.4 * s, 0.24, 'machine', { cut: 0.07 * s }); k.rod(0, 0, 0.12, 0.04 * s, 0.24, 'metal', { along: 'z', seg: 6 }); k.ring(0, 0, 0.24, 0.24 * s, 0.035 * s, 'rust', { seg: 8 }); for (const a of [0.4, 0.4 + Q]) k.box(0, -0.02, 0.24 + (a > 1 ? 0.007 : 0), 0.44 * s, 0.04 * s, 0.03, 'rust', { rz: a, cut: false }); note(k, 0.42 * s, -0.25, 0.02); }); }
// The door reader every door has, at the height of a machine, not of a face. Dead, and sometimes broken off.
const reader = (k, x, z = 0, i = 0) => { k.slab(x, 0.55, z, 0.22, 0.36, 0.12, 'plateDark', { cut: 0.05 }); if (i % 3) k.box(x, 0.76, z + 0.07, 0.12, 0.05, 0.02, 'black', { flat: true }); };
// A camera on a bracket. Nearly all are dead; live ones have a light.
export function camera(b, x, y, z, ry, live = false) { b.e.at(x, y, z, ry, () => { b.e.box(0, 0, 0.18, 0.06, 0.06, 0.4, 'metalDark'); b.e.slab(0, -0.12, 0.45, 0.2, 0.2, 0.42, live ? 'plate' : 'plateDark', { cut: 0.05, rx: live ? 0.4 : 1.1 }); if (live) b.elit.box(0.05, 0.02, 0.66, 0.05, 0.05, 0.04, 'signalLight', { kind: 'glow' }); }); }
// A flat roof with a raised rim whose corners are cut, patched here and there.
function flat(k, w, d, y, color, z = 0, seed = 1, rim = 'cap') { k.slab(0, y, z, w + 0.5, 0.32, d + 0.5, rim, { cut: 0.4, bevel: 0.1 }); k.slab(0, y + 0.31, z, w + 0.36, 0.04, d + 0.36, 'edge', { cut: 0.36, bevel: 0 }); k.slab(0, y + 0.33, z, w + 0.1, 0.05, d + 0.1, color, { cut: 0.33, bevel: 0 }); for (let i = 0; i < 4; i++) { const a = noise(seed + i), c = noise(seed + i + 9); k.box((a - 0.5) * (w - 2), y + 0.35, z + (c - 0.5) * (d - 1.6), 0.7 + c, 0.03, 0.6 + a * 0.6, i % 2 ? 'patch' : 'rust', { ry: (a - 0.5) * 0.3, cut: false }); } }
const win = (x, o = {}) => ({ x, w: 0.72, from: 1.05, to: 1.8, ...o }), door = (x, o = {}) => ({ x, w: 0.95, from: 0, to: 2, ...o });

// --- Housing: a slab with a steel frame bolted onto it, two floors, the upper one set back behind a gallery. Six homes and a stair tower ---
export const HOMES = [[-2.9, 0], [0, 0], [2.9, 0], [-2.9, 2.72], [0, 2.72], [2.9, 2.72]]; // middle of each home, height of its floor
export function housing(look, letter = 'A') {
  const b = new Building('block-' + letter, 'Block ' + letter, look), { k, e, roof } = b, W = 8.6, D = 5.2, H = 2.5, U = 2.7, uz = -D / 2 + U / 2, seed = letter.charCodeAt(0), covers = ['coatNavy', 'coatBrown', 'coatOlive', 'coatGrey', 'coverallBlue', 'shawl'], cov = i => covers[(seed + i) % 6];
  const inn = { A: 'innerWarm', B: 'innerGreen', C: 'innerBlue', D: 'innerGrey' }[letter], w2 = (x, i) => win(x, (seed * 3 + i * 5) % 7 < 2 ? { lit: false, board: (seed + i) % 2 === 0 } : { curtain: i % 2 ? cov(i) : null });
  b.wall('S', { z: D / 2, len: W + 0.2, h: H, inn, ribs: false, holes: [door(-3.3), w2(-1.95, 0), door(-0.5), w2(0.75, 1), door(2.2), w2(3.45, 2)], top: q => { for (const x of [-3.3, -0.5, 2.2]) reader(q, x + 0.66, 0.16, Math.round(x + seed)); } });
  b.wall('N', { z: -D / 2, len: W + 0.2, h: H, inn, holes: [w2(-2.9, 3), w2(0, 4), w2(2.9, 5)] });
  for (const s of ['E', 'W']) { const x = s === 'E' ? W / 2 : -W / 2; b.wall(s, { x, len: D, h: H, inn, ribs: s === 'W', holes: s === 'W' ? [w2(1.2, 6)] : [] }); b.wall(s, { x, z: uz, y: H + 0.18, len: U, h: H, inn, ribs: s === 'W', holes: s === 'W' ? [win(0)] : [], low: 0.3, base: null }); }
  b.wall('N', { z: -D / 2, y: H + 0.18, len: W + 0.2, h: H, inn, holes: [w2(-2.9, 7), w2(0, 8), w2(2.9, 9)], low: 0.3, base: null });
  b.wall('S', { z: uz + U / 2, y: H + 0.18, len: W + 0.2, h: H, inn, ribs: false, holes: [door(-3.4), w2(-2.2, 10), door(-0.6), w2(0.6, 11), door(2.1), w2(3.3, 12)], low: 0.2, base: null });
  // Closed: the gallery with its plate railing, the frame, and the roof with the machinery that once aired the flats.
  roof.slab(0, H, D / 2 - 1.2, W + 0.3, 0.2, 2.6, 'wallDark', { cut: 0.08 }); for (let i = 0; i < 6; i++) if ((seed + i) % 6 !== 4) roof.slab(-3.6 + i * 1.44, H + 0.3, D / 2 + 0.02, 1.3, 0.55, 0.06, i % 3 ? 'plateDark' : 'plate', { cut: 0.05, bevel: 0 }); roof.box(0, H + 0.92, D / 2, W + 0.2, 0.06, 0.08, 'metalDark');
  for (const x of [-4.35, -1.45, 1.45, 4.35]) { roof.slab(x, 0, D / 2 + 0.16, 0.3, 5.5, 0.3, 'rib', { cut: 0.07, bevel: 0 }); roof.slab(x, H - 0.1, D / 2 + 0.18, 0.46, 0.4, 0.4, 'metalDark', { cut: 0.09 }); roof.box(x, 5.2, uz + 1.6, 0.22, 0.26, 2.5, 'rib', { cut: false }); }
  roof.box(-2.9, 1.7, D / 2 + 0.2, 0.1, 5.2, 0.1, 'rib', { rz: 1.02 - Q, cut: false, y: 0 });
  for (let i = 0; i < 3; i++) if ((seed + i) % 4) roof.box(-3.4 + i * 2.6 + (seed % 3) * 0.3, H + 0.28, D / 2 + 0.1, 0.5, 0.62, 0.04, ['coatGrey', 'white', 'sack'][i], { flat: true, cut: false }); // washing, grey
  const top = 2 * H + 0.18; flat(roof, W, U, top, 'roof', uz, seed, 'cap'); roof.slab(-2.6, top + 0.3, uz, 2.1, 1.05, 1.5, 'plate', { cut: 0.2 }); for (let i = 0; i < 5; i++) roof.box(-3.4 + i * 0.4, top + 0.5, uz + 0.77, 0.22, 0.6, 0.04, 'black'); roof.slab(-2.6, top + 1.35, uz, 1.3, 0.14, 0.9, 'rust', { cut: 0.1 }); duct(roof, [[-1.5, top + 0.75, uz], [1.2, top + 0.75, uz], [1.2, top + 0.3, uz]], 0.42, 'metal'); vent(roof, 2.7, top + 0.32, uz + 0.3, 0.9); roof.box(3.7, top + 0.3, uz - 0.7, 0.05, 1.9, 0.05, 'metalDark'); roof.box(3.7, top + 1.9, uz - 0.7, 0.8, 0.04, 0.04, 'metalDark');
  // The heat comes in here: a lagged pipe from the street, a valve somebody has to turn by hand.
  roof.pipe([[3.9, 5.3, D / 2 + 0.6], [3.9, 5.3, D / 2 + 0.34], [3.9, 0.3, D / 2 + 0.34]], 0.11, 'lag'); valve(roof, 3.9, 1.25, D / 2 + 0.44, 0, 0.8);
  doorsteps(roof, letter, H, D, uz, U);
  // Stair tower: closed it is a slim slab with the letter stencilled on it, open it shows the steps.
  const sx = W / 2 + 0.72; roof.slab(sx, 0, -0.75, 1.3, 6.6, 3.5, 'wall', { cut: 0.22 }); roof.slab(sx, 6.6, -0.75, 1.5, 0.2, 3.7, 'edge', { cut: 0.26 }); roof.slab(sx, 6.78, -0.75, 1.28, 0.05, 3.48, 'roof', { cut: 0.2, bevel: 0 }); roof.box(sx, 0, 1.03, 0.8, 1.95, 0.06, 'black', { cut: false }); roof.slab(sx, 1.98, 1.15, 1.1, 0.16, 0.6, 'plateDark', { cut: 0.08 }); roof.box(sx - 0.66, H + 0.18, 0.55, 0.05, 1.95, 0.72, 'black', { cut: false }); b.screen(sx - 0.3, 2.5, 1.01, 0.16, 1.5, 0.04, 'window', 'r'); reader(roof, sx + 0.56, 1.02, seed);
  roof.letters(letter, sx, 4.75, 1.0, 0.27, 'white'); roof.at(sx + 0.65, 0, -0.75, Q, () => roof.letters(letter, 0, 4.4, 0, 0.36, 'white')); for (let i = 0; i < 12; i++) roof.box(sx + 0.72, 0.6 + i * 0.32, -1.9, 0.05, 0.04, 0.4, 'metalDark');
  for (let i = 0; i < 9; i++) k.box(sx + 0.13, i * 0.29, 0.8 - i * 0.3, 0.75, 0.1, 0.34, 'metal'); k.box(sx, H + 0.08, -2.05, 1.1, 0.12, 0.9, 'metal'); k.box(sx, 0, -0.75, 1.3, 0.06, 3.5, 'floorWork', { flat: true });
  k.box(W / 2 + 0.26, H + 0.08, -0.6, 0.4, 0.1, 2.9, 'metal'); k.box(0.1, H + 0.08, uz + U / 2 + 0.5, W + 0.5, 0.1, 0.8, 'metal'); // open, the gallery is only a narrow walkway, so that the rooms below can be seen
  // Inside. The walls between homes stay under full height so that they do not hide the next room.
  k.box(0, 0, 0, W, 0.08, D, 'floorHome', { flat: true }); k.box(0, H, uz, W + 0.2, 0.18, U + 0.1, 'wallDark', { cut: false }); k.box(0, H + 0.18, uz, W, 0.04, U, 'floorHome', { flat: true });
  for (const x of [-1.45, 1.45]) { k.box(x, 0, uz, 0.12, H, U, inn); k.box(x, 0, 1.3, 0.12, 1.15, 2.4, inn, { cut: false }); k.box(x, 1.15, 1.3, 0.14, 0.04, 2.4, 'cap', { flat: true }); k.box(x, H + 0.22, uz, 0.12, 1.5, U, inn); k.box(x, H + 1.72, uz, 0.14, 0.04, U, 'cap', { flat: true }); }
  duct(k, [[-4.1, 1.95, -2.2], [4.1, 1.95, -2.2]], 0.34, 'metal'); duct(k, [[-4.1, H + 1.85, -2.2], [4.1, H + 1.85, -2.2]], 0.28, 'metalDark'); // the duct runs through every room
  bed(k, -3.7, -1.45, 0, cov(0)); table(k, -2.3, 0.95, 1.1, 1.1, letter === 'A' ? 4 : 2); chair(k, -3.05, 0.95, Q); chair(k, -2.3, 0.05, 0); chair(k, -2.3, 1.85, Math.PI); stove(b, -2.2, -2.2);
  bed(k, -0.85, -1.45, 0, cov(1)); if (letter !== 'D') bed(k, 0.35, -1.45, 0, cov(2)); table(k, 0.1, 0.9, 1, 0.8, 1); chair(k, 0.1, 0.1, 0); stove(b, 1.05, -2.2); valve(k, -1.34, 1.1, 0.7, Q, 0.6); if (letter === 'B') { k.cyl(0.35, 0.76, 0.8, 0.08, 0.12, 'rust', { seg: 6 }); k.ball(0.35, 0.98, 0.8, 0.13, 'leaf'); } // one plant, in a tin
  bed(k, 3.7, -1.45, 0, cov(3)); cupboard(k, 2.3, -2.25, 0); table(k, 2.8, 0.8, 1.1, 0.8, 1); chair(k, 2.8, 1.6, Math.PI); if (letter > 'B') crate(k, 2, 0.08, 1.9, 0.5);
  k.at(0, H + 0.2, 0, 0, () => { bed(k, -3.7, -1.5, 0, cov(4)); cupboard(k, -2.2, -2.25, 0, 'metalDark'); chair(k, -1.8, -0.6, -Q); mat(k, -2.58, -1.1); bed(k, -0.8, -1.5, 0, cov(5)); table(k, 0.6, -1.9, 1, 0.7, 1); chair(k, 0.6, -1.1, Math.PI); bed(k, 3.7, -1.5, 0, cov(1)); bed(k, 2.2, -1.5, 0, cov(2)); });
  for (const [x, z] of [[-2.38, -0.85], [1.05, -0.95], [2.48, -0.9]]) k.at(0, 0.08, 0, 0, () => mat(k, x, z)); k.at(0, H + 0.2, 0, 0, () => { mat(k, 0.05, -1.05); chair(k, 2.2, -0.45, 0); });
  for (const x of [-2.6, 0.1, 2.9]) { hanging(b, x, 2, 1.1); hanging(b, x, 4.5, -1); }
  return b.light(-2.4, 1.9, 1.1, 'lamp', 1.5, 5.5).light(2.4, 2, 1.1, 'lamp', 1.2, 5.5).light(0.2, 4.6, -0.6, 'lamp', 1.4, 7);
}

// --- Boiler house: a hall, a plain square stack, coal, and the entrance to its yard ---
export function plant(look) {
  const b = new Building('power', 'Power plant', look), { k, e, roof } = b, W = 8.4;
  e.slab(-3, 0, -3.1, 1.9, 0.9, 1.9, 'brick', { cut: 0.2 }); e.slab(-3, 0.9, -3.1, 1.5, 10.5, 1.5, 'wallDark', { cut: 0.22, top: [0.72, 0.72], bevel: 0 }); for (let i = 1; i < 6; i++) { const s = 1.56 - i * 0.075; e.slab(-3, i * 1.75, -3.1, s, 0.14, s, 'metalDark', { cut: 0.22, bevel: 0 }); } e.slab(-3, 11.4, -3.1, 1.3, 0.3, 1.3, 'cap', { cut: 0.2 }); for (let i = 0; i < 26; i++) e.box(-2.5 + i * -0.007, 1 + i * 0.4, -2.34, 0.4, 0.05, 0.05, 'metal');
  for (const x of [-0.6, 1.4]) { e.slab(x, 0.3, -2.6, 1.6, 2.4, 1.7, 'drum', { cut: 0.42 }); for (const y of [0.9, 1.9]) e.slab(x, y, -2.6, 1.68, 0.1, 1.78, 'metalDark', { cut: 0.44, bevel: 0 }); e.box(x, 0, -2.6, 1.3, 0.3, 1.3, 'wallDark'); valve(e, x, 0.75, -1.66, 0, 0.7); } duct(e, [[-2.4, 3.6, -3.1], [-1.2, 3.6, -3.1], [-1.2, 3.6, -0.8]], 0.7, 'rust');
  e.pipe([[4.3, 0.5, -1.6], [4.3, 0.5, -2.6], [2.3, 0.5, -2.6]], 0.17, 'lag'); for (const z of [0.4, 0.8]) e.pipe([[3.6, 3.2, z + 0.9], [4.35, 3.2, z + 0.9], [4.35, 0.35, z + 0.9]], 0.13, 'lag');
  const tall = (x, o) => win(x, { w: 0.9, from: 0.9, to: 2.3, ...o });
  b.walls4(W, 5.2, 3.1, { z: 1.4, inn: 'innerGreen', out: 'brick', holes: { S: [{ x: -2.7, w: 1.8, from: 0, to: 2.4, color: 'plateDark' }, tall(-0.6), tall(0.8, { lit: false, board: true }), tall(2.6)], N: [tall(2.8)], E: [tall(-0.9, { lit: false }), tall(1.2)], W: [tall(-1), tall(1)] } });
  flat(roof, W, 5.2, 3.1, 'roof3', 1.4, 5); roof.slab(-0.4, 3.4, 1.4, 6.2, 0.9, 1.8, 'plateDark', { cut: 0.3 }); for (let i = 0; i < 5; i++) { b.screen(-2.6 + i * 1.12, 3.65, 2.31, 0.7, 0.3, 0.03, i % 3 === 1 ? 'windowOff' : 'window', 'r'); b.screen(-2.6 + i * 1.12, 3.65, 0.49, 0.7, 0.3, 0.03, 'window', 'r'); } vent(roof, 3.5, 3.4, 0, 1.1); vent(roof, 3.5, 3.4, 2.8, 1.1);
  k.box(0, 0, 1.4, W, 0.1, 5.2, 'floorWork', { flat: true });
  const turbine = (x, z, runs) => k.at(x, 0.1, z, 0, () => { k.slab(0, 0, 0, 3.5, 0.35, 1.4, 'metalDark', { cut: 0.15 }); for (let i = 0; i < 5; i++) if (runs || i !== 2) k.rod(-1.3 + i * 0.42, 0.95, 0, 0.45 + i * 0.07, 0.36, i % 2 ? 'machine' : 'metal', { seg: 8 }); else k.rod(-0.46, 0.95, 0, 0.2, 0.42, 'copper', { seg: 6 });
    k.slab(1.2, 0.35, 0, 1, 1.25, 1.15, runs ? 'machine' : 'machine2', { cut: 0.2 }); k.rod(0.1, 0.95, 0, 0.12, 3.6, 'black', { seg: 6 }); note(k, 1.05, 0.95, 0.6); note(k, 1.42, 0.8, 0.6); if (!runs) { k.rod(-0.4, 0.55, 1.05, 0.62, 0.3, 'metal', { along: 'z', seg: 8 }); note(k, 0.8, 1, 0.6); } });
  turbine(0.6, 0.3, true); turbine(0.8, 2.3, false); // the nearer one stands still, with a cover off
  for (const z of [-0.2, 1.3]) { k.slab(-3.4, 0.1, z, 1.1, 2.2, 1.1, 'rust', { cut: 0.3 }); valve(k, -3.4, 1.2, z + 0.62, 0, 0.8); } k.pipe([[-3.4, 2.3, -0.2], [-3.4, 2.6, -0.8], [-1.5, 2.6, -0.8], [-1.5, 1.05, -0.8], [-1.5, 1.05, 0.3]], 0.12, 'copper');
  k.box(3, 0.1, -0.85, 1.6, 0.9, 0.5, 'metalDark'); k.box(3, 1, -1, 1.6, 0.8, 0.2, 'metalDark'); for (let i = 0; i < 4; i++) b.lamp(2.4 + i * 0.38, 1.45, -0.86, 0.06, i === 3 ? 'signalLight' : 'lampOn'); note(k, 2.6, 1.02, -0.86); note(k, 3.4, 0.9, -0.86); for (const x of [-2, 2.2]) hanging(b, x, 2.35, 1.4);
  return b.light(1.4, 2.6, 2.2, 'lamp', 1.7, 6).light(-2.6, 2.2, 2.4, 'lamp', 1.3, 5.5).light(1.5, 2.2, -0.4, 'cool', 1, 5);
}

// --- Farm: a glasshouse with more racks than it has room for. The fields lie open in front of it ---
function crops(k, z, x0, n, kind, seed, y = 0) { const w = n * 0.58; if (!y) k.slab(x0 + w / 2 - 0.29, 0.04, z, w + 0.2, 0.36, 0.95, 'woodDark', { cut: 0.06, bevel: 0 }); else k.box(x0 + w / 2 - 0.29, y - 0.12, z, w + 0.1, 0.1, 0.8, 'metalDark', { cut: false }); k.box(x0 + w / 2 - 0.29, y + (y ? 0 : 0.38), z, w, 0.06, y ? 0.7 : 0.8, 'soil', { flat: true });
  for (let i = 0; i < n; i++) { const x = x0 + i * 0.58, a = noise(i * 7 + seed), g = kind === 'grey', b = y ? y - 0.36 : 0; if (a < (g ? 0.45 : 0.12)) continue; k.ball(x, b + 0.53, z + (a - 0.5) * 0.15, (g ? 0.12 : 0.2) + a * 0.1, g ? 'dead' : i % 3 ? 'leaf2' : 'leaf', { s: [1, kind === 'tall' ? 1.5 : 0.75, 1] }); } }
export function farm(look) {
  const b = new Building('farm', 'Farm', look), { k, e, roof } = b, W = 10.6, D = 5.8, R = D / 2, rise = 1.1, L = Math.hypot(R, rise), A = Math.atan2(rise, R);
  for (const [s, len, x, z] of [['S', W, 0, R], ['N', W, 0, -R], ['E', D, W / 2, 0], ['W', D, -W / 2, 0]]) b.wall(s, { x, z, len: len + 0.2, h: 0.75, low: 0.35, inn: 'innerGreen', out: 'brick', ribs: false, holes: s === 'S' ? [{ x: 0.66, w: 1.1, from: 0, to: 2.2, gap: true }] : [] });
  e.box(0, 0, 0, W, 0.08, D, 'floorTile', { flat: true }); crops(e, -2.1, -4.6, 15, 'tall', 0); crops(e, -2.1, -4.6, 15, 'low', 5, 1.15); crops(e, -2.1, -4.6, 15, 'low', 17, 1.95); crops(e, -0.35, -4.2, 14, 'low', 31); crops(e, 1.75, -4.6, 6, 'low', 33); crops(e, 1.75, -4.6, 6, 'low', 41, 1.15); crops(e, 1.75, 1.5, 6, 'grey', 60); crops(e, -0.35, -4.2, 14, 'low', 71, 1.05); crops(e, 1.75, 1.5, 6, 'low', 77, 1.15); for (const [x, n] of [[-5.75, 6], [-6.35, 4]]) for (let i = 0; i < n; i++) e.box(x, i * 0.16, 1.9, 0.5, 0.12, 0.8, i % 3 ? 'plateDark' : 'machine2', { cut: false, ry: (i % 2) * 0.06 }); // glass hides little, so the beds are always drawn
  for (const x of [-4.8, -1.6, 1.6, 4.1]) for (const z of [-2.5, -1.7]) e.box(x, 0, z, 0.07, 2.3, 0.07, 'metalDark');
  // The picking arm, seized on its rail in mid reach.
  e.box(0, 2.62, 0.4, W - 0.4, 0.14, 0.16, 'metal', { cut: false }); e.slab(1.9, 2.2, 0.4, 0.7, 0.42, 0.5, 'machine2', { cut: 0.1 }); e.box(1.95, 1.65, 0.05, 0.16, 0.7, 0.16, 'machine2', { rx: 0.75 }); e.box(1.95, 1.05, -0.35, 0.12, 0.7, 0.12, 'metal', { rx: -0.25 }); for (const s of [-1, 1]) e.box(1.95 + s * 0.1, 0.86, -0.3, 0.05, 0.28, 0.06, 'metalDark', { rz: s * 0.3 }); note(e, 1.9, 2.25, 0.67);
  for (let i = 0; i <= 8; i++) { const x = -5.3 + i * 1.325, q = i % 2 ? roof : e; for (const s of [-1, 1]) { q.box(x, 0.75, s * R, 0.13, 1.8, 0.13, 'rib', { cut: false }); q.box(x, 3.1 - L / 2, s * R / 2, 0.12, L, 0.12, 'rib', { rx: -s * Math.atan2(R, rise), cut: false }); } }
  for (const [y, z] of [[2.5, -R], [2.5, R], [3.6, 0]]) e.box(0, y - 0.05, z, W + 0.2, 0.16, 0.16, y > 3 ? 'edge' : 'rib', { cut: false });
  for (const s of [-1, 1]) { roof.box(0, 3.02, s * R / 2, W, 0.02, L, 'glass', { kind: 'glass', rx: s * A }); roof.box(0, 0.75, s * R, W, 1.75, 0.02, 'glass', { kind: 'glass' }); roof.box(s * W / 2, 0.75, 0, 0.02, 1.75, D, 'glass', { kind: 'glass' }); for (const z of [-1, 1]) roof.box(s * W / 2, 0.75, z, 0.1, 2.3, 0.1, 'rib', { cut: false }); }
  for (const [i, s] of [[0, 1], [5, 1], [6, 1], [2, -1], [7, -1]]) roof.box(-4.64 + i * 1.325, 3.05, s * R / 2, 1.25, 0.04, L * 0.5, i % 2 ? 'plateDark' : 'patch', { rx: s * A, cut: false }); for (const [i, c] of [[1, 'woodDark'], [6, 'plateDark']]) roof.box(-4.64 + i * 1.325, 0.85, R + 0.03, 1.22, 0.9, 0.04, c); // panes that broke and were not replaced with glass
  for (const [z, x, w] of [[-2.0, 0, 8.4], [-0.4, -1.4, 5.2], [1.6, 1.2, 3.6]]) { e.box(0, 2.42, z, 8.8, 0.1, 0.34, 'metalDark', { cut: false }); b.screen(x, 2.38, z, w, 0.04, 0.2, 'grow', 'e'); } valve(e, -5.2, 1.0, R + 0.2, 0, 0.8);
  return b.light(-2.4, 2.2, 0, 'cool', 1.5, 7).light(2.6, 2.2, 0, 'cool', 1, 6);
}
// The fields: rows under the open sky, one of them grey, a water tank, the feeder that decides what each row gets, and the compost.
export function fields(look) {
  const b = new Building('fields', 'Fields', look), k = b.e; k.box(0, 0, 0, 10.6, 0.075, 5.4, 'soil', { flat: true });
  crops(k, -2, -4.6, 12, 'low', 8); crops(k, -0.6, -4.6, 11, 'grey', 99);
  for (const x of [-5.2, -1.75, 1.75, 5.2]) k.slab(x, 0, 2.7, 0.2, 0.95, 0.2, 'wallPale', { cut: 0.05 }); for (const y of [0.35, 0.72]) k.box(0, y, 2.7, 10.4, 0.05, 0.05, 'metalDark', { edge: false });
  for (const [a, c] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) k.box(3.8 + a * 0.7, 0, -0.9 + c * 0.7, 0.16, 1.9, 0.16, 'rib', { cut: false }); k.slab(3.8, 1.9, -0.9, 2, 1.7, 2, 'drum', { cut: 0.55, bevel: 0.2 }); for (const y of [2.15, 3]) k.slab(3.8, y, -0.9, 2.1, 0.1, 2.1, 'metalDark', { cut: 0.58, bevel: 0 }); k.pipe([[3.8, 1.9, -0.9], [3.8, 0.3, -0.9], [2.2, 0.3, -0.9]], 0.1, 'metal'); valve(k, 3.8, 1.1, 0.05, 0, 0.8);
  k.at(-1.4, 0, 1.1, 0.2, () => { k.slab(0, 0.05, 0, 1.7, 1.5, 0.9, 'machine', { cut: 0.18 }); k.slab(-0.45, 1.55, 0, 0.6, 0.6, 0.6, 'metal', { cut: 0.14, top: [1.4, 1.4], bevel: 0 }); k.box(0.42, 0.5, 0.46, 0.7, 0.8, 0.04, 'black', { flat: true }); valve(k, 0.42, 0.9, 0.5, 0, 0.7); note(k, -0.35, 1.0, 0.47); note(k, -0.6, 0.55, 0.47); });
  for (const [x, z, c] of [[-0.9, 2.2, 'copper'], [-0.5, 2.35, 'metal'], [-0.1, 2.1, 'copper']]) k.cyl(x, 0.05, z, 0.13, 0.05, c, { seg: 6 }); k.box(0.7, 0.05, 1.7, 0.9, 0.05, 0.7, 'machine', { ry: 0.4 });
  for (const [x, z, a] of [[-4.5, 1.6, 0.3], [-4.4, 0.9, 1.2], [-3.7, 1.8, 2]]) sack(k, x, 0.05, z, a); sack(k, -4.35, 0.37, 1.35, 0.8);
  for (const s of [-1, 1]) k.slab(2.6 + s * 0.9, 0, 1.75, 0.14, 0.8, 1.3, 'wallDark', { cut: 0.04 }); k.box(2.6, 0, 1.15, 1.7, 0.8, 0.12, 'wallDark'); k.slab(2.6, 0, 1.8, 1.6, 0.6, 1.1, 'soil', { cut: 0.3, bevel: 0.25 }); k.ball(2.4, 0.62, 1.8, 0.16, 'dead'); k.ball(2.9, 0.6, 1.7, 0.12, 'leaf2'); return b;
}

// --- Workshop: saw-tooth roof, a loading beam, a furnace flue. Inside, the big press ---
export function workshop(look) {
  const b = new Building('workshop', 'Workshop', look), { k, e, roof } = b, W = 8, D = 6.8, H = 2.7;
  b.walls4(W, D, H, { inn: 'innerWarm', out: 'brick', holes: { S: [{ x: -1.9, w: 2.1, from: 0, to: 2.2, color: 'plateDark' }, win(0.6, { w: 1.1 }), win(2.6, { w: 1.1, board: true })], N: [win(-2.6, { w: 1.1 }), win(1.5, { w: 1.1, lit: false, board: true })], W: [win(0, { w: 1.3 })], E: [win(-1.8, { w: 1.1 }), door(0.4), win(2.1, { w: 1.1, lit: false })] } });
  for (let i = 0; i < 3; i++) { const x = -2.67 + i * 2.67; roof.box(x + 1.28, H, 0, 0.18, 1.3, D + 0.3, 'plateDark', { cut: false }); roof.box(x + 1.26, H + 1.3, 0, 0.26, 0.05, D + 0.52, 'edge', { cut: false }); b.screen(x + 1.39, H + 0.35, 0, 0.03, 0.55, D - 1.2, 'window', 'r'); for (let j = -3; j <= 3; j++) roof.box(x + 1.42, H + 0.2, j * 0.88, 0.07, 0.9, 0.12, 'metalDark', { edge: false }); if (i !== 1) roof.box(x + 1.44, H + 0.3, i ? 1.3 : -2.2, 0.05, 0.7, 1.5, i ? 'woodDark' : 'patch'); roof.box(x, H + 0.6, 0, Math.hypot(2.55, 1.3), 0.16, D + 0.5, 'roof2', { rz: Math.atan2(1.3, 2.55), cut: false }); for (let j = -2; j <= 2; j++) roof.box(x, H + 0.66, j * 1.6, Math.hypot(2.55, 1.3), 0.18, 0.1, 'rib', { rz: Math.atan2(1.3, 2.55), cut: false }); for (const s of [-1, 1]) for (let j = 1; j < 7; j++) roof.box(x - 1.28 + j * 0.366, H, s * D / 2, 0.37, j * 0.19, 0.2, 'brick', { cut: false }); }
  roof.box(-1.9, 2.75, D / 2 + 0.7, 0.24, 0.3, 1.8, 'rib', { cut: false }); roof.box(-1.9, 1.9, D / 2 + 1.3, 0.04, 0.9, 0.04, 'black'); roof.slab(-1.9, 1.7, D / 2 + 1.3, 0.22, 0.26, 0.2, 'metalDark', { cut: 0.06 });
  e.slab(3.2, 0, -2.6, 0.9, 6.2, 0.9, 'wallDark', { cut: 0.2, top: [0.75, 0.75] }); e.slab(3.2, 6.2, -2.6, 0.85, 0.22, 0.85, 'cap', { cut: 0.18 }); for (const y of [2.9, 4.2, 5.4]) e.slab(3.2, y, -2.6, 0.9, 0.1, 0.9, 'rust', { cut: 0.2, bevel: 0 }); duct(e, [[4.35, 1.6, 2.6], [4.35, 3, 2.6], [4.35, 3, -1.2]], 0.42, 'metal'); crate(e, 0.1, 0, 4.0, 0.7, 0.2); drum(e, -3.6, 0, 3.95, 'rust'); valve(e, 4.4, 1, 0, Q, 0.8);
  k.box(0, 0, 0, W, 0.08, D, 'floorWork', { flat: true });
  k.at(-1.2, 0.08, -0.5, 0, () => { k.slab(0, 0, 0, 2, 0.6, 1.5, 'metalDark', { cut: 0.2 }); for (const s of [-1, 1]) k.box(s * 0.8, 0.6, -0.2, 0.36, 2, 0.9, 'machine2'); k.slab(0, 2.3, -0.2, 2.1, 0.6, 1.1, 'machine2', { cut: 0.22 }); k.cyl(0, 1.3, -0.2, 0.26, 1, 'metal', { seg: 6 }); k.box(0, 1.1, -0.2, 0.9, 0.26, 0.8, 'metal'); k.box(0, 0.6, -0.2, 1, 0.14, 0.9, 'metal'); k.rod(1.28, 1.75, -0.2, 0.72, 0.2, 'black', { seg: 8 }); note(k, -0.4, 2.4, 0.37); note(k, 0, 2.42, 0.37); note(k, 0.42, 2.36, 0.37); });
  k.box(-2.9, 0.08, 1.5, 1.2, 0.08, 1, 'tape', { ry: 0.3 }); // the guard of the press, lying on the floor
  k.at(0.9, 0.08, -2.7, 0, () => { k.slab(0, 0, 0, 2.6, 0.6, 0.7, 'machine', { cut: 0.12 }); k.box(-0.95, 0.6, 0, 0.7, 0.7, 0.7, 'machine'); k.rod(0.2, 0.95, 0, 0.11, 1.7, 'metal', { seg: 6 }); k.box(1.05, 0.6, 0, 0.4, 0.5, 0.5, 'machine'); note(k, -0.95, 0.85, 0.36); });
  table(k, 2.6, 0.3, 1.9, 0.9); k.box(3, 0.76, 0.2, 0.5, 0.18, 0.3, 'machine2'); k.box(2.2, 0.76, 0.3, 0.4, 0.1, 0.4, 'metal'); table(k, 2.6, 2.3, 1.9, 0.9); for (let i = 0; i < 4; i++) k.cyl(2 + i * 0.36, 0.76, 2.3, 0.1, 0.22 + (i % 2) * 0.12, 'metal', { seg: 6 });
  k.slab(3.2, 0.08, -2.4, 1.1, 1.5, 1.2, 'brick', { cut: 0.2 }); b.screen(3.2, 0.4, -1.79, 0.5, 0.3, 0.04, 'flame'); crate(k, 0.1, 0.08, 2.3, 0.75, 0.2);
  hanging(b, 1.2, 2.3, 0.8); hanging(b, -2.6, 2.3, 1.8); return b.light(2.9, 1.2, -1.2, 'lamp', 1.4, 4.5).light(-2.4, 2.2, 1.6, 'lamp', 1.3, 5.5).light(1.4, 2.3, 1.0, 'lamp', 1.4, 5.5);
}

// --- Depot: a long low bunker at the end of the rails. A stopped conveyor and empty charging bays outside, thin shelves inside ---
export function depot(look, fuel = 8) {
  const b = new Building('depot', 'Depot', look), { k, e, roof } = b, W = 10.6, D = 6, H = 2.9;
  const slit = (x, o) => win(x, { w: 1.4, from: 1.95, to: 2.3, ...o });
  b.walls4(W, D, H, { inn: 'innerGrey', out: 'wall', holes: { S: [{ x: -2.8, w: 2.5, from: 0, to: 2.3, color: 'plateDark' }, { x: 1, w: 2.5, from: 0, to: 2.3, color: 'plate' }, slit(3.8)], W: [{ x: 0, w: 2.4, from: 0, to: 2.5, color: 'plateDark' }], N: [slit(3), slit(-3, { lit: false })], E: [slit(0)] } });
  flat(roof, W, D, H, 'roof', 0, 21); roof.slab(0, H + 0.3, 0, 8.4, 0.75, 2.6, 'plateDark', { cut: 0.35 }); for (let i = 0; i < 6; i++) roof.box(-3.4 + i * 1.36, H + 0.45, 0, 0.14, 0.7, 2.8, 'rib', { cut: false }); vent(roof, 4.6, H + 0.3, 1.9, 0.9); vent(roof, -4.5, H + 0.3, -2, 0.9);
  // The hoist over the track end, west of the building.
  for (const z of [-1.5, 1.5]) e.slab(-7.3, 0, z, 0.3, 3.9, 0.3, 'rib', { cut: 0.07 }); e.box(-7.3, 3.9, 0, 0.34, 0.34, 3.6, 'rib', { cut: false }); e.box(-6.2, 3.55, 0, 2.6, 0.3, 0.26, 'rib', { cut: false }); e.slab(-6.6, 3.05, 0, 0.6, 0.5, 0.5, 'machine2', { cut: 0.1 }); e.box(-6.6, 2.1, 0, 0.04, 1, 0.04, 'black'); e.slab(-6.6, 1.85, 0, 0.26, 0.28, 0.2, 'metalDark', { cut: 0.07 });
  // The conveyor: rollers, a belt that ends in mid air, a crate still on it.
  e.at(3.3, 0, 4.15, 0, () => { for (const x of [-1.9, 0, 1.9]) for (const z of [-0.35, 0.35]) e.box(x, 0, z, 0.1, 0.75, 0.1, 'metalDark'); for (const z of [-0.45, 0.45]) e.box(0, 0.7, z, 4.4, 0.16, 0.08, 'plate', { edge: false }); for (let i = 0; i < 13; i++) e.rod(-2.05 + i * 0.34, 0.78, 0, 0.07, 0.8, i % 4 ? 'metal' : 'rust', { along: 'z', seg: 6 }); crate(e, -0.9, 0.86, 0, 0.55, 0.12); note(e, 1.2, 0.5, 0.5); });
  // Charging bays on the yard side. The carts have gone for spare parts, all but one.
  for (let i = 0; i < 4; i++) { const x = -3.9 + i * 1.7; e.slab(x, 0, -D / 2 - 0.35, 0.5, 1.15, 0.4, i === 2 ? 'plateDark' : 'plate', { cut: 0.09 }); e.box(x, 0.55, -D / 2 - 0.58, 0.2, 0.2, 0.05, 'black'); e.box(x + 0.85, 0.02, -D / 2 - 0.9, 0.06, 0.03, 1.4, 'line', { flat: true }); } e.slab(-2.2, 0.16, -D / 2 - 1.05, 1, 0.42, 0.85, 'machine2', { cut: 0.14 }); for (const [a, c] of [[-1, -1], [1, -1], [1, 1]]) e.rod(-2.2 + a * 0.4, 0.14, -D / 2 - 1.05 + c * 0.38, 0.15, 0.1, 'black', { along: 'z' }); e.box(-2.35, 0.58, -D / 2 - 1.1, 0.4, 0.1, 0.4, 'copper');
  drum(e, 5.0, 0, 3.6); drum(e, 5.0, 0, 4.5, 'rust');
  k.box(0, 0, 0, W, 0.08, D, 'floorTile', { flat: true });
  for (let s = 0; s < 3; s++) k.at(-3.2 + s * 2.9, 0.08, -2.5, 0, () => { for (const x of [-1.2, 1.2]) k.box(x, 0, 0, 0.1, 2.3, 0.6, 'metalDark'); for (const y of [0.35, 1.05, 1.75]) k.box(0, y, 0, 2.5, 0.08, 0.7, 'plateDark'); });
  crate(k, -3.9, 0.51, -2.5, 0.5); crate(k, -3.2, 0.51, -2.5, 0.5); crate(k, -0.8, 1.21, -2.5, 0.45); sack(k, 2.4, 0.5, -2.5); crate(k, 3.2, 1.91, -2.5, 0.42);
  for (let i = 0; i < 12; i++) { const x = 1.9 + (i % 4) * 0.85, z = -1 + Math.floor(i / 4) * 0.85; if (i < fuel) drum(k, x, 0.08, z); else k.ring(x, 0.1, z, 0.36, 0.03, 'line', { rx: Q }); } // rings on the floor where drums stood
  k.at(-1.2, 0.08, 0.2, 0, () => { k.slab(0, 0, 0, 1.5, 0.18, 1.3, 'machine2', { cut: 0.1 }); k.box(0, 0.18, -0.55, 0.16, 1.5, 0.16, 'metalDark'); k.rod(0, 1.85, -0.55, 0.45, 0.14, 'metal', { along: 'z', seg: 8 }); k.rod(0, 1.85, -0.46, 0.37, 0.04, 'paper', { along: 'z', seg: 8, flat: true }); k.box(0.05, 1.83, -0.42, 0.3, 0.04, 0.02, 'black', { rz: 0.7, flat: true }); note(k, 0, 1.05, -0.45); });
  k.box(4.4, 0.08, 2, 1.1, 0.95, 0.6, 'wood'); k.box(4.4, 1.03, 2, 0.5, 0.06, 0.4, 'paper', { flat: true }); hanging(b, 1, 2.3, 0.6); return b.light(1.6, 2.3, 0.8, 'lamp', 1.4, 6.5).light(-3, 2.2, 0.8, 'cool', 1.1, 6);
}

// --- Police: a battered bunker. On its roof the watch post that sees the whole square ---
export function police(look) {
  const b = new Building('police', 'Police', look), { k, e, roof } = b, W = 6.4, D = 5, H = 2.8, cell = x => win(x, { w: 0.6, from: 1.45, to: 1.85, bars: 3, color: 'windowCool' });
  b.walls4(W, D, H, { out: 'plateDark', inn: 'innerBlue', ribs: 'plate', holes: { S: [win(-2, { w: 0.8, from: 1.4, bars: 4, color: 'windowCool' }), win(0, { bars: 3, w: 0.7, from: 1.3, color: 'windowCool' }), door(1.8, { w: 1.1, to: 2.1, color: 'signalDark' })], W: [cell(1.2), cell(-1.2)], N: [cell(-1.7), cell(1)], E: [win(0.6, { bars: 3, color: 'windowCool' }), win(-1.1, { bars: 3, lit: false })] } });
  flat(roof, W, D, H, 'roof', 0, 33, 'cap'); vent(roof, 1.8, H + 0.3, 1.2, 1);
  // The watch post: a cabin on a heavy foot, windows on all sides, a railing, the searchlight.
  roof.slab(-1.2, H + 0.3, -0.4, 1.5, 1.1, 1.5, 'plate', { cut: 0.25 }); roof.slab(-1.2, H + 1.4, -0.4, 2.7, 0.18, 2.7, 'metalDark', { cut: 0.4 }); roof.slab(-1.2, H + 1.58, -0.4, 1.9, 0.75, 1.9, 'plateDark', { cut: 0.3, bevel: 0 }); roof.slab(-1.2, H + 2.33, -0.4, 1.7, 0.5, 1.7, 'black', { cut: 0.28, bevel: 0 }); for (const [x, z, ry] of [[0, 0.86, 0], [0.86, 0, Q], [-0.86, 0, -Q], [0, -0.86, Math.PI]]) roof.at(-1.2 + x, H + 2.38, -0.4 + z, ry, () => { b.rlit.at(-1.2 + x, H + 2.38, -0.4 + z, ry, () => b.rlit.box(-0.28, 0, 0.01, 0.4, 0.36, 0.02, 'windowCool', { kind: 'glow' })); for (const s of [-0.55, 0, 0.55]) roof.box(s, -0.05, 0, 0.07, 0.5, 0.06, 'metalDark'); }); roof.slab(-1.2, H + 2.83, -0.4, 2.3, 0.22, 2.3, 'cap', { cut: 0.36 }); roof.box(-1.2, H + 3, -0.4, 2.36, 0.08, 0.3, 'signal', { cut: false });
  for (const [x, z, w, d] of [[-1.2, 0.93, 2.7, 0.05], [0.13, -0.4, 0.05, 2.7], [-2.53, -0.4, 0.05, 2.7]]) roof.box(x, H + 2.1, z, w, 0.06, d, 'metal'); for (let i = 0; i < 6; i++) roof.box(-0.2, H + 0.4 + i * 0.22, 0.42, 0.4, 0.04, 0.05, 'metal');
  e.slab(1.8, 2.25, D / 2 + 0.3, 1.8, 0.3, 0.7, 'signal', { cut: 0.12 }); for (const s of [-1, 1]) { e.slab(1.8 + s * 0.85, 0, D / 2 + 0.4, 0.26, 2.25, 0.4, 'metalDark', { cut: 0.07 }); b.elit.box(1.8 + s * 0.45, 2.17, D / 2 + 0.5, 0.35, 0.07, 0.1, 'signalLight', { kind: 'glow' }); } e.box(1.8, 0, D / 2 + 0.4, 1.4, 0.1, 0.7, 'wallDark');
  e.slab(2.95, 0, -2.95, 0.3, 7.4, 0.3, 'metalDark', { cut: 0.08, top: [0.6, 0.6] }); for (const [a, y] of [[0.8, 6.4], [2.9, 6.0], [4.8, 6.4]]) e.at(2.95, y, -2.95, a, () => { e.slab(0, 0, 0.55, 0.5, 0.42, 0.5, 'plate', { cut: 0.12, rx: 0.12 }); e.box(0, 0.05, 0.81, 0.36, 0.3, 0.03, 'black'); }); b.lamp(2.95, 7.55, -2.95, 0.12, 'signalLight', 'e');
  camera(b, 3.2, 2.4, D / 2 + 0.1, 0.5, true); camera(b, -3.2, 2.4, D / 2 + 0.1, -0.4); e.slab(-0.9, 0, D / 2 + 0.25, 1.1, 1.6, 0.12, 'plateDark', { cut: 0.05 }); for (const [x, y] of [[-1.2, 0.95], [-0.85, 1.02], [-0.6, 0.6], [-1.15, 0.5]]) note(e, x, y, D / 2 + 0.33);
  const bars = (x0, z0, x1, z1) => { const n = Math.round(Math.hypot(x1 - x0, z1 - z0) / 0.24); for (let i = 0; i <= n; i++) k.box(x0 + (x1 - x0) * i / n, 0.08, z0 + (z1 - z0) * i / n, 0.05, 1.75, 0.05, 'black', { flat: true }); for (const y of [0.1, 1.8]) k.box((x0 + x1) / 2, y, (z0 + z1) / 2, Math.abs(x1 - x0) + 0.08, 0.08, Math.abs(z1 - z0) + 0.08, 'black', { flat: true }); };
  k.box(0, 0, 0, W, 0.08, D, 'floorClean', { flat: true }); k.box(-2.05, 0.09, 0, 2.1, 0.02, 4.8, 'metalDark', { flat: true }); bars(-1, -2.4, -1, 2.4); bars(-3.1, 0, -1, 0); for (const z of [-2, 0.45]) { k.box(-2.35, 0.08, z, 1.4, 0.4, 0.6, 'wallDark'); k.box(-2.35, 0.48, z, 1.3, 0.06, 0.5, 'coatGrey'); k.cyl(-2.8, 0.08, z + 1.4, 0.16, 0.3, 'metal', { seg: 6 }); }
  table(k, 1.2, -0.3, 1.7, 0.85); chair(k, 1.2, -1.1, 0); k.box(0.9, 0.76, -0.3, 0.4, 0.05, 0.5, 'paper', { flat: true }); k.box(1.8, 0.76, -0.4, 0.06, 0.4, 0.06, 'black'); b.lamp(1.8, 1.2, -0.4, 0.1);
  k.box(1.4, 0.08, -2.15, 2.6, 1.3, 0.5, 'metalDark'); for (let i = 0; i < 14; i++) k.box(0.3 + i * 0.17, 1.38, -2.15, 0.12, 0.42, 0.34, i === 4 ? 'signal' : i % 5 === 1 ? 'tape' : 'paper', { flat: true }); bench(k, 2.75, 0.6, -Q, 1.3);
  return b.light(1.4, 1.9, 0.2, 'lamp', 1.3, 4.5).light(-2, 2.1, 1.2, 'cool', 1.3, 4).light(-1, 2.2, -1.4, 'cool', 1.1, 4.5);
}

// --- Kitchen: a concrete box with a grease stack, and the hatch where the bread is handed out ---
export function kitchen(look) {
  const b = new Building('kitchen', 'Kitchen', look), { k, e, roof } = b, W = 5.6, D = 4.2, H = 2.7;
  b.walls4(W, D, H, { inn: 'innerWhite', out: 'wall', holes: { S: [win(-1.8, { lit: false, board: true }), win(0.9, { w: 2.2, from: 0.95, to: 1.75, color: 'flame', hood: false })], E: [door(0.9, { to: 2.05 }), win(-1.1)], W: [win(0, { w: 1.1 })], N: [win(-1), win(1.2, { lit: false })] } });
  flat(roof, W, D, H, 'roof2', 0, 47); e.slab(-1.8, 0, -1.6, 1.1, 5.8, 0.9, 'wallDark', { cut: 0.22, top: [0.75, 0.8] }); e.slab(-1.8, 5.8, -1.6, 1, 0.24, 0.85, 'cap', { cut: 0.2 }); duct(roof, [[1.6, H + 0.8, -1], [-1.3, H + 0.8, -1]], 0.6, 'metal'); vent(roof, 1.7, H + 0.32, 0.9, 1.1);
  // The hatch: a steel counter, a shutter that stops half way, a plate against the rain.
  e.box(0.9, 0.4, D / 2 + 0.06, 2.6, 0.55, 0.3, 'wallDark', { cut: false }); e.slab(0.9, 0.93, D / 2 + 0.14, 2.7, 0.1, 0.75, 'metal', { cut: 0.05 }); e.box(0.9, 1.72, D / 2 + 0.16, 2.43, 0.42, 0.06, 'plate', { cut: false }); for (let i = 0; i < 4; i++) e.box(0.9, 1.76 + i * 0.1, D / 2 + 0.2, 2.4, 0.03, 0.02, 'black'); e.slab(0.9, 2.3, D / 2 + 0.55, 3, 0.1, 1.2, 'plateDark', { cut: 0.12, rx: 0.16 }); for (const x of [-0.45, 2.25]) e.box(x, 1.7, D / 2 + 0.5, 0.07, 1, 0.07, 'metalDark', { rx: 0.7 });
  for (let i = 0; i < 2; i++) e.box(0.1 + i * 0.4, 1.03, D / 2 + 0.16, 0.36, 0.17, 0.2, 'bread', { cut: 0.05 }); e.slab(-1.75, 0, D / 2 + 0.42, 1.3, 1.9, 0.1, 'plateDark', { cut: 0.05 }); e.box(-1.75, 0.85, D / 2 + 0.49, 0.95, 0.85, 0.02, 'paper', { flat: true }); for (let i = 0; i < 5; i++) e.box(-1.8, 1.55 - i * 0.14, D / 2 + 0.505, 0.6 - (i % 3) * 0.12, 0.035, 0.01, 'black', { flat: true }); // the ration list
  crate(e, 3.3, 0, 1.5, 0.8, 0.1); crate(e, 3.35, 0.8, 1.45, 0.65, 0.5); crate(e, 3.35, 0, 0.55, 0.7, -0.1);
  k.box(0, 0, 0, W, 0.08, D, 'floorTile', { flat: true }); k.slab(-1.9, 0.08, -1.5, 1.4, 1.2, 0.95, 'brick', { cut: 0.16 }); b.screen(-1.9, 0.35, -1.01, 0.6, 0.35, 0.04, 'flame');
  k.box(0.7, 0.08, -1.5, 2.9, 0.55, 0.95, 'black'); for (let i = 0; i < 3; i++) { const x = -0.2 + i * 0.95; k.cyl(x, 0.63, -1.5, 0.42, 0.72, 'metal', { seg: 8 }); k.cyl(x, 1.33, -1.5, 0.37, 0.03, i === 2 ? 'metalDark' : 'copper', { seg: 8, flat: true }); b.screen(x, 0.2, -1.01, 0.36, 0.16, 0.04, 'flame'); }
  table(k, -1.6, 0.6, 1.6, 0.9); for (let i = 0; i < 5; i++) k.box(-2.15 + (i % 3) * 0.48, 0.76, 0.45 + Math.floor(i / 3) * 0.32, 0.4, 0.17, 0.2, 'bread', { cut: 0.05 });
  hanging(b, -0.4, 2.1, 0.7); return b.light(0.8, 1.9, 0.4, 'lamp', 1.7, 5.5).light(-1.6, 1, -0.6, 'lamp', 1, 3);
}

// --- Clinic: tiles gone grey, one cool lamp, too few beds ---
export function clinic(look) {
  const b = new Building('clinic', 'Clinic', look), { k, e, roof } = b, W = 6, D = 5, H = 2.7, cool = (x, o) => win(x, { w: 0.95, color: 'windowCool', ...o });
  b.walls4(W, D, H, { inn: 'innerWhite', out: 'wallPale', holes: { S: [cool(-1.9), cool(-0.3, { lit: false, board: true }), door(1.7, { w: 1.2, to: 2.05, color: 'plate' })], N: [cool(-1.7), cool(1.7, { lit: false })], W: [cool(0, { w: 1.2 })], E: [cool(-1.2), cool(1.1, { lit: false })] } });
  flat(roof, W, D, H, 'roof3', 0, 61, 'wallDark'); e.slab(1.7, 2.3, D / 2 + 0.5, 1.8, 0.14, 1, 'plateDark', { cut: 0.12 }); roof.slab(-1.2, H + 0.3, 0.2, 2.2, 0.9, 1.6, 'plate', { cut: 0.25 }); for (let i = 0; i < 5; i++) roof.box(-1.95 + i * 0.38, H + 0.48, 1.02, 0.2, 0.5, 0.04, 'black'); duct(roof, [[0, H + 0.75, 0.2], [2, H + 0.75, 0.2], [2, H + 0.3, 0.2]], 0.45); vent(roof, 1.9, H + 0.32, -1.4, 0.8);
  for (const [w, d] of [[1.5, 0.45], [0.45, 1.5]]) roof.box(1.3, H + 0.37, 1.1, w, 0.03, d, 'wallPale', { flat: true }); // a cross that can be seen from above, half worn away
  for (const [w, h] of [[0.62, 0.2], [0.2, 0.62]]) e.box(0.55, 1.95 - h / 2, D / 2 + 0.3, w, h, 0.06, 'white', { cut: false }); bench(e, -1.1, D / 2 + 0.75, 0, 1.6); valve(e, -3.25, 1, 1.6, -Q, 0.8);
  k.box(0, 0, 0, W, 0.08, D, 'floorClean', { flat: true });
  for (let i = 0; i < 3; i++) { bed(k, -2.3 + i * 1.6, -1.35, 0, i === 1 ? 'coverallBlue' : 'white'); if (i) { k.box(-3.1 + i * 1.6, 0.35, -1.4, 0.05, 1.35, 1.9, 'medic', { flat: true }); k.box(-3.1 + i * 1.6, 1.7, -1.4, 0.06, 0.05, 2, 'metal'); } }
  k.box(-1.45, 0.08, -2.05, 0.05, 1.7, 0.05, 'metal'); k.box(-1.45, 1.45, -2.05, 0.18, 0.28, 0.08, 'glass', { flat: true });
  cupboard(k, 2.4, -2.1, 0, 'innerWhite'); table(k, -1.6, 1.3, 1.5, 0.8); chair(k, -1.6, 0.55, 0); k.box(-1.9, 0.76, 1.3, 0.35, 0.03, 0.45, 'paper', { flat: true }); k.cyl(-1.2, 0.76, 1.25, 0.07, 0.24, 'copper', { seg: 6 });
  k.slab(0.3, 0.08, 1.9, 0.8, 1.35, 0.55, 'machine', { cut: 0.13 }); note(k, 0.2, 0.9, 2.19); note(k, 0.48, 0.6, 2.19); hanging(b, 0, 2.1, 0.4); return b.light(0, 2, 0.3, 'cool', 1.8, 6).light(-1.6, 1.5, 1.3, 'lamp', 0.6, 3);
}

// --- Hall: the old sorting hall. Where people meet, allowed or not ---
export function hall(look) {
  const b = new Building('hall', 'Hall', look), { k, e, roof } = b, W = 4.8, D = 5.6, H = 2.8, side = [win(-1.5, { lit: false, board: true }), win(0.1, { lit: false }), win(1.7)];
  b.walls4(W, D, H, { inn: 'innerWarm', out: 'wallDark', ribs: 'rib', holes: { S: [{ x: 0, w: 1.5, from: 0, to: 2.1, color: 'plateDark' }], E: side, W: side, N: [] } });
  roof.slab(0, H, 0, W + 0.6, 1.5, D + 0.6, 'roof3', { cut: 0.3, bevel: 0.1, top: [0.52, 0.9] }); for (const q of [-1, 1]) roof.box(q * (W + 0.6) / 2, H + 0.02, 0, 0.1, 0.07, D + 0.5, 'edge', { cut: false }); for (let i = 0; i < 4; i++) roof.slab(0, H, -2.55 + i * 1.7, W + 0.8, 1.6, 0.22, 'rib', { cut: 0.05, bevel: 0.05, top: [0.55, 1] }); roof.slab(0, H + 1.5, 0, 1.6, 0.5, 3.4, 'plateDark', { cut: 0.2 }); roof.box(1.2, H + 0.95, 1.4, 1, 0.04, 0.9, 'rust', { rz: -0.85 });
  // Over the door, the board that once showed which cart was next. Blank.
  roof.slab(0, 2.3, D / 2 + 0.25, 2.2, 0.8, 0.24, 'black', { cut: 0.08 }); for (let i = 0; i < 4; i++) roof.box(-0.72 + i * 0.48, 2.45, D / 2 + 0.38, 0.36, 0.5, 0.02, i === 2 ? 'plate' : 'plateDark', { flat: true }); e.box(0, 0, D / 2 + 0.4, 2, 0.1, 0.7, 'wallDark'); reader(e, 1.05, D / 2 + 0.2, 1); camera(b, -2.4, 2.4, D / 2 + 0.1, 0.4);
  k.box(0, 0, 0, W, 0.08, D, 'floorHome', { flat: true }); k.box(0, 0.08, -2, 3.6, 0.22, 1.2, 'woodDark', { cut: false }); k.at(0, 0.3, 0, 0, () => table(k, 0, -1.9, 1.7, 0.6)); for (const s of [-1, 1]) for (let i = 0; i < 4; i++) bench(k, s * 1.15, -0.4 + i * 0.75, Math.PI, 1.5);
  b.lamp(0.5, 1.2, -1.9, 0.1); hanging(b, 0, 2.2, 0.6); return b.light(0, 2, 0.4, 'lamp', 1.5, 5.5);
}

// --- The seal: the plug in the outer wall. It is the largest thing here ---
export function seal(look) {
  const b = new Building('gate', 'The seal', look), k = b.roof, low = b.e, y = 4.1; for (const s of [-1, 1]) low.slab(s * 4.3, 0, 0.1, 1.68, 0.6, 2.18, 'perimeter', { cut: 0.4 }); low.box(0, 0, -0.4, 7.2, 0.5, 1, 'sealDark', { cut: false });
  for (const s of [-1, 1]) { k.slab(s * 4.3, 0, 0.1, 1.7, 13, 2.2, 'perimeter', { cut: 0.4, bevel: 0 }); for (let i = 0; i < 6; i++) k.slab(s * 4.3, 0.6 + i * 2, 0.1, 1.9, 0.4, 2.4, 'rib', { cut: 0.45, bevel: 0.1 }); k.slab(s * 3.2, 0.2, 0.8, 0.5, 7.6, 0.5, 'metalDark', { cut: 0.12 }); k.slab(s * 3.2, 5, 0.85, 0.7, 1.6, 0.7, 'plate', { cut: 0.16 }); }
  k.box(0, 8.2, 0, 7.2, 5, 1.8, 'perimeter', { cut: 0.3 }); k.slab(0, 8.0, 0.6, 7, 0.9, 1, 'rib', { cut: 0.2 }); k.box(0, 0, -0.6, 7.2, 8.4, 0.8, 'sealDark', { cut: false });
  // The plug: an eight-sided stack of plates, bolted, with two bars across that no hand could lift.
  const oct = (r, z, d, c) => k.rod(0, y, z, r, d, c, { along: 'z', seg: 8 }); oct(3.75, -0.1, 0.5, 'metalDark'); oct(3.35, 0.2, 0.5, 'seal'); oct(2.5, 0.45, 0.4, 'sealDark'); oct(2.1, 0.62, 0.36, 'seal'); oct(0.95, 0.85, 0.4, 'metalDark');
  for (let i = 0; i < 16; i++) { const a = (i + 0.5) / 16 * Math.PI * 2; k.box(Math.cos(a) * 2.92, y + Math.sin(a) * 2.92 - 0.13, 0.5, 0.26, 0.26, 0.2, 'metalDark', { cut: 0.07 }); } for (const s of [-1, 1]) k.slab(0, y + s * 1.45 - 0.22, 0.95, 7.4, 0.44, 0.4, 'rib', { cut: 0.12 }); for (const s of [-1, 1]) for (const t of [-1, 1]) k.slab(s * 3.5, y + t * 1.45 - 0.4, 0.95, 0.6, 0.8, 0.7, 'metalDark', { cut: 0.15 });
  k.box(0, y - 0.13, 1.1, 1.3, 0.26, 0.08, 'signal', { cut: false }); k.box(0, 7.65, 0.85, 5.4, 0.22, 0.1, 'signal', { cut: false }); for (const s of [-1, 1]) b.lamp(s * 3.2, 8.35, 1.2, 0.16, s < 0 ? 'signalLight' : 'lampOff', 'r');
  low.slab(3.3, 0, 1.75, 0.9, 1.4, 0.6, 'machine', { cut: 0.15 }); b.screen(3.3, 1.02, 2.06, 0.4, 0.18, 0.02, 'signalLight', 'e'); note(low, 3.1, 0.5, 2.06); note(low, 3.47, 0.55, 2.06); note(low, 3.27, 0.12, 2.06); return b;
}
// The guard post: covers the seal, the rails and the depot door.
export function guardPost(look) {
  const b = new Building('post', 'Guard post', look), k = b.e; for (const a of [-1, 1]) for (const c of [-1, 1]) k.slab(a * 0.62, 0, c * 0.62, 0.24, 3, 0.24, 'rib', { cut: 0.06, bevel: 0 }); for (const s of [-1, 1]) { k.box(0, 1.35, s * 0.62, 0.09, 1.75, 0.09, 'metalDark', { rz: 0.78 * s, cut: false }); k.box(s * 0.62, 1.35, 0, 0.09, 1.75, 0.09, 'metalDark', { rx: 0.78, cut: false }); }
  k.slab(0, 2.9, 0, 2.1, 0.2, 2.1, 'metalDark', { cut: 0.35 }); k.slab(0, 3.1, 0, 1.7, 0.75, 1.7, 'plate', { cut: 0.28, bevel: 0 }); k.slab(0, 3.85, 0, 1.5, 0.6, 1.5, 'black', { cut: 0.25, bevel: 0 }); for (const ry of [0, Q, Math.PI, -Q]) k.at(0, 3.9, 0, ry, () => { for (const s of [-0.5, 0, 0.5]) k.box(s, -0.05, 0.76, 0.07, 0.6, 0.06, 'metalDark'); b.elit.at(0, 3.9, 0, ry, () => b.elit.box(-0.25, 0.03, 0.76, 0.36, 0.4, 0.02, 'windowCool', { kind: 'glow' })); });
  k.slab(0, 4.45, 0, 2.1, 0.24, 2.1, 'cap', { cut: 0.34 }); k.box(0, 4.62, 0, 2.14, 0.09, 0.28, 'signal', { cut: false }); for (let i = 0; i < 9; i++) k.box(-0.86, 0.3 + i * 0.3, 0.3, 0.05, 0.05, 0.4, 'metal'); k.slab(0.5, 4.7, 0.5, 0.5, 0.45, 0.6, 'metalDark', { cut: 0.12, rx: 0.4 }); b.elit.box(0.5, 4.78, 0.86, 0.34, 0.3, 0.04, 'lampCool', { kind: 'glow', rx: 0.4 }); return b;
}
// The grate: low in the wall behind the boiler house, unlit, half behind scrap.
export function grate(look) {
  const b = new Building('grate', 'The grate', look), k = b.e; k.slab(0, 0, -0.1, 1.7, 1.25, 0.8, 'wallDark', { cut: 0.2 }); k.rod(0, 0.55, 0.3, 0.5, 0.06, 'black', { along: 'z', seg: 8, flat: true }); k.ring(0, 0.55, 0.34, 0.52, 0.07, 'metalDark'); for (let i = -1; i <= 1; i++) k.box(i * 0.26, 0.1, 0.36, 0.06, 0.9, 0.06, 'rust'); k.box(0, 0.01, 1.2, 0.7, 0.03, 1.7, 'drain', { flat: true });
  k.box(0.66, 0, 1, 0.08, 1.2, 0.8, 'rust', { rz: 0.25 }); drum(k, -0.75, 0, 1.5, 'rust'); k.box(0.7, 0, 2.1, 0.5, 0.35, 0.4, 'machine2', { ry: 0.6 }); return b;
}

// --- Outer wall and street furniture ---
export function perimeter(look, x0, x1, z0, z1, gap) {
  const b = new Building('perimeter', 'Outer wall', look), H = 14, butt = len => q => { const n = Math.max(2, Math.round(len / 4.4)); for (let i = 0; i < n; i++) q.slab(-len / 2 + (i + 0.5) * len / n, 0, 0.62, 1, H, 0.75, 'rib', { cut: 0.25, bevel: 0, top: [0.75, 0.6] }); for (const y of [2.6, 5.4, 8.6]) q.box(0, y, 0.42, len, 0.35, 0.25, 'wallDark', { cut: false }); for (let i = 0; i < len / 2.2 - 1; i++) { const a = noise(i + len * 7); if (a > 0.6) q.box(-len / 2 + 1.1 + i * 2.2, 0.7 + a * 3, 0.4, 1.5, 1.1, 0.12, a > 0.8 ? 'rust' : 'patch', { cut: false }); } };
  const o = { h: H, low: 0.55, t: 0.7, out: 'perimeter', inn: 'perimeter', base: null, ribs: false }, cx = (x0 + x1) / 2, cz = (z0 + z1) / 2; b.open = true; // always cut on the near sides
  // Each wall is built facing in; seen from outside there is nothing to see, because the fog takes it.
  const side = (s, x, z, len, face) => { b.wall(s, { ...o, x, z, len, top: q => q.at(0, 0, 0, Math.PI, () => butt(len)(q)) }); };
  side('N', (x0 + gap[0]) / 2, z0, gap[0] - x0); side('N', (gap[1] + x1) / 2, z0, x1 - gap[1]); side('S', cx, z1, x1 - x0); side('W', x0, cz, z1 - z0); side('E', x1, cz, z1 - z0); return b;
}
// A steel post that bows its hard little lamp over the ground. dx, dz is the side it leans to.
export function streetLamp(b, x, z, dx, dz, on = true) { const k = b.e; k.slab(x, 0, z, 0.34, 0.4, 0.34, 'wallDark', { cut: 0.08 }); k.box(x, 0.4, z, 0.13, 3.1, 0.13, 'metalDark', { cut: 0.03 }); k.box(x + dx * 0.4, 3.45, z + dz * 0.4, 0.12 + Math.abs(dx) * 0.9, 0.1, 0.12 + Math.abs(dz) * 0.9, 'metalDark'); k.slab(x + dx * 0.8, 3.25, z + dz * 0.8, 0.5, 0.2, 0.5, 'metalDark', { cut: 0.12, top: [0.6, 0.6] }); b.screen(x + dx * 0.8, 3.21, z + dz * 0.8, 0.3, 0.05, 0.3, on ? 'lampOn' : 'lampOff', 'e'); }
// The letter slot: a steel locker, no paint left.
export function letterBox(k, x, z, ry) { k.at(x, 0, z, ry, () => { k.slab(0, 0, 0, 0.8, 1.65, 0.5, 'plate', { cut: 0.1 }); k.box(0, 1.25, 0.26, 0.5, 0.07, 0.02, 'black', { flat: true }); k.box(0, 1.36, 0.27, 0.6, 0.05, 0.08, 'metal'); k.box(0, 0.35, 0.26, 0.55, 0.6, 0.02, 'plateDark', { flat: true }); }); }
// A loader that stopped in the middle of the square years ago. It has become a landmark, and a place to tie a line to.
export function loader(k, x, z, ry) { k.at(x, 0, z, ry, () => { k.slab(0, 0, 0, 1.7, 0.7, 1.4, 'machine2', { cut: 0.3 }); k.slab(0, 0.7, 0, 1, 0.5, 1, 'metalDark', { cut: 0.25 }); k.box(0.45, 0.9, 0, 0.34, 2.3, 0.42, 'machine2', { rz: -0.5 }); k.slab(1.05, 2.7, 0, 0.55, 0.5, 0.6, 'metalDark', { cut: 0.14 }); k.box(1.75, 2.1, 0, 0.26, 1.7, 0.32, 'machine2', { rz: 0.95, cut: false }); k.box(2.45, 1.7, 0, 0.1, 0.8, 0.1, 'metal'); for (const s of [-1, 1]) k.box(2.45, 1.35, s * 0.22, 0.1, 0.5, 0.08, 'metal', { rx: s * 0.4 }); k.pipe([[0, 1.2, 0.35], [0.5, 2.2, 0.4], [1.1, 2.6, 0.35]], 0.04, 'black'); k.box(-0.5, 0.72, 0.45, 0.6, 0.03, 0.5, 'sack'); note(k, 0, 0.3, 0.72); }); }
