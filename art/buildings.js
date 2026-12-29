import { Building } from './kit.js';
// One function per building. Each stands on its own, centred on 0,0, with its front to +z. district.js puts them in place.
// b.e is the outside, b.roof goes when the building is opened, b.k is the inside.

// --- Small things used in several places ---
export function note(k, x, y, z, ry = 0) { k.at(x, y, z, ry, () => { k.box(0, 0, 0, 0.3, 0.36, 0.02, 'paper', { flat: true }); k.box(0, 0.32, 0.012, 0.16, 0.08, 0.01, 'tape', { flat: true, edge: false }); }); }
function bed(k, x, z, ry, cover = 'coatNavy') { k.at(x, 0, z, ry, () => { k.box(0, 0.22, 0, 0.95, 0.16, 1.9, 'woodDark'); k.box(0, 0.38, 0, 0.88, 0.16, 1.82, 'white'); k.box(0, 0.42, 0.28, 0.93, 0.16, 1.28, cover); k.box(0, 0.52, -0.68, 0.6, 0.12, 0.34, 'white'); k.box(0, 0, -0.95, 0.95, 0.85, 0.08, 'woodDark'); }); }
function table(k, x, z, w, d, places = 0) { k.box(x, 0.68, z, w, 0.08, d, 'wood'); for (const [a, b] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) k.box(x + a * (w / 2 - 0.08), 0, z + b * (d / 2 - 0.08), 0.08, 0.68, 0.08, 'woodDark'); for (let i = 0; i < places; i++) { const px = x + (i % 2 ? 1 : -1) * w * 0.27, pz = z + (i < 2 ? -1 : 1) * d * 0.28; k.cyl(px, 0.76, pz, 0.15, 0.03, 'white', { seg: 12, flat: true }); k.cyl(px, 0.78, pz, 0.09, 0.04, 'yellow', { seg: 8, flat: true, edge: false }); } }
function chair(k, x, z, ry) { k.at(x, 0, z, ry, () => { k.box(0, 0.42, 0, 0.42, 0.07, 0.42, 'wood'); k.box(0, 0.49, -0.19, 0.42, 0.5, 0.06, 'wood'); for (const [a, b] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) k.box(a * 0.17, 0, b * 0.17, 0.06, 0.42, 0.06, 'woodDark', { edge: false }); }); }
function bench(k, x, z, ry, len = 1.7) { k.at(x, 0, z, ry, () => { k.box(0, 0.4, 0, len, 0.08, 0.42, 'wood'); k.box(0, 0.62, -0.2, len, 0.3, 0.06, 'wood'); for (const s of [-1, 1]) k.box(s * len * 0.38, 0, 0, 0.1, 0.4, 0.38, 'metalDark', { edge: false }); }); }
function stove(b, x, z) { b.k.box(x, 0, z, 0.7, 0.85, 0.6, 'black'); b.k.cyl(x - 0.12, 0.85, z - 0.1, 0.09, 1.65, 'metalDark', { seg: 8, edge: false }); b.k.cyl(x + 0.16, 0.85, z + 0.06, 0.16, 0.2, 'copper', { seg: 8 }); b.screen(x, 0.3, z + 0.31, 0.36, 0.26, 0.02, 'flame'); }
function cupboard(k, x, z, ry, color = 'wood') { k.at(x, 0, z, ry, () => { k.box(0, 0, 0, 1, 1.7, 0.45, color); k.box(0, 0.12, 0.23, 0.03, 1.45, 0.02, 'woodDark'); for (const s of [-1, 1]) k.ball(s * 0.09, 0.85, 0.25, 0.04, 'yellow', { d: 0 }); }); }
export function crate(k, x, y, z, s = 0.8, ry = 0, color = 'crate') { k.at(x, y, z, ry, () => { k.box(0, 0, 0, s, s, s, color); for (const f of [0.08, 0.84]) k.box(0, s * f, 0, s * 1.05, s * 0.12, s * 1.05, 'wood', { edge: false }); k.box(0, s * 0.36, s * 0.51, s * 0.42, s * 0.3, 0.02, 'paper', { flat: true, edge: false }); }); }
export function drum(k, x, y, z, color = 'drum') { k.cyl(x, y, z, 0.36, 1, color, { seg: 12 }); for (const f of [0.28, 0.66]) k.cyl(x, y + f, z, 0.385, 0.06, 'metalDark', { seg: 12, edge: false }); k.cyl(x, y + 1, z, 0.3, 0.02, 'metalDark', { seg: 12, edge: false }); }
export function sack(k, x, y, z, ry = 0) { k.at(x, y, z, ry, () => { k.ball(0, 0.26, 0, 0.4, 'sack', { s: [1, 0.68, 0.72] }); k.ball(0.36, 0.38, 0, 0.12, 'sack', { d: 0 }); }); }
function gear(k, x, y, z, r, t, color) { k.rod(x, y, z, r, t, color, { along: 'z', seg: 16 }); for (let i = 0; i < 10; i++) { const a = i / 10 * Math.PI * 2, s = r * 0.26; k.box(x + Math.cos(a) * r * 1.08, y + Math.sin(a) * r * 1.08 - s / 2, z, s, s, t, color, { edge: false, rz: a }); } k.rod(x, y, z, r * 0.32, t * 1.3, 'cap', { along: 'z', seg: 10, flat: true }); }
function hanging(b, x, y, z) { b.k.box(x, y + 0.12, z, 0.03, 0.4, 0.03, 'black', { edge: false }); b.k.cyl(x, y + 0.02, z, 0.34, 0.18, 'metalDark', { top: 0.35, seg: 10 }); b.lamp(x, y, z, 0.13); }
function vent(k, x, y, z, s = 1) { k.box(x, y, z, 0.7 * s, 0.4 * s, 0.7 * s, 'metal'); k.box(x, y + 0.4 * s, z, 0.85 * s, 0.08, 0.85 * s, 'metalDark', { edge: false }); }
function smoke(k, x, y, z, s = 1) { [[0, 0, 0, 0.42], [0.35, 0.65, -0.1, 0.36], [0.55, 1.25, -0.3, 0.26]].forEach(([a, b, c, r]) => k.ball(x + a * s, y + b * s, z + c * s, r * s, 'smoke', { flat: true, kind: 'glass' })); }
// A pitched roof with its ridge along x, and the gable ends.
function pitched(k, w, d, y, rise, color, gable, z = 0) { const over = 0.35, half = d / 2 + over, len = Math.hypot(half, rise), a = Math.atan2(rise, half); for (const s of [-1, 1]) { k.box(0, y + rise / 2 - 0.02, z + s * half / 2, w + over * 2, 0.16, len + 0.05, color, { rx: s * a }); for (let i = 1; i < 4; i++) k.box(0, y + rise * (1 - i / 4) + 0.02, z + s * half * i / 4, w + over * 2 + 0.02, 0.16, 0.05, 'snow', { rx: s * a, edge: false }); } k.box(0, y + rise + 0.02, z, w + over * 2 + 0.05, 0.14, 0.26, 'cap', { flat: true });
  for (const s of [-1, 1]) for (let i = 0; i < 6; i++) k.box(s * w / 2, y + i * rise / 6, z, 0.2, rise / 6 + 0.01, d * (1 - (i + 0.5) / 6), gable, { edge: false }); }
function flat(k, w, d, y, color, edge = 'wallDark') { k.box(0, y, 0, w + 0.1, 0.12, d + 0.1, color, { flat: true }); for (const s of [-1, 1]) { k.box(0, y, s * (d / 2 + 0.06), w + 0.44, 0.34, 0.2, edge); k.box(s * (w / 2 + 0.06), y, 0, 0.2, 0.34, d + 0.3, edge); } }
const noise = i => Math.abs((Math.sin(i * 91.7) * 43758.5) % 1);
const win = (x, o = {}) => ({ x, w: 0.9, from: 1, to: 1.95, ...o }), door = (x, o = {}) => ({ x, w: 0.95, from: 0, to: 2, ...o });

// --- Housing: two floors, the upper one set back behind a gallery. Six homes and a stair tower ---
export const HOMES = [[-2.9, 0], [0, 0], [2.9, 0], [-2.9, 2.72], [0, 2.72], [2.9, 2.72]]; // middle of each home, height of its floor
export function housing(look, letter = 'A') {
  const b = new Building('block-' + letter, 'Block ' + letter, look), { k, e, roof } = b, W = 8.6, D = 5.2, H = 2.5, U = 2.7, uz = -D / 2 + U / 2, seed = letter.charCodeAt(0), covers = ['coatNavy', 'shawl', 'coatOlive', 'scarf', 'coverallBlue', 'coatBrown'], cov = i => covers[(seed + i) % 6];
  const inn = { A: 'innerWarm', B: 'innerGreen', C: 'innerBlue', D: 'innerGrey' }[letter], dark = i => (seed * 3 + i * 5) % 7 < 2 ? { lit: false } : {}, w2 = (x, i) => win(x, { ...dark(i), curtain: i % 2 ? cov(i) : null });
  b.wall('S', { z: D / 2, len: W + 0.2, h: H, inn, holes: [door(-3.3, { ajar: letter === 'A' }), w2(-1.95, 0), door(-0.5), w2(0.75, 1), door(2.2), w2(3.45, 2)] });
  b.wall('N', { z: -D / 2, len: W + 0.2, h: H, inn, holes: [w2(-2.9, 3), w2(0, 4), w2(2.9, 5)] });
  for (const s of ['E', 'W']) { const x = s === 'E' ? W / 2 : -W / 2; b.wall(s, { x, len: D, h: H, inn, holes: s === 'W' ? [w2(1.2, 6)] : [] }); b.wall(s, { x, z: uz, y: H + 0.18, len: U, h: H, inn, holes: s === 'W' ? [win(0, { w: 0.8 })] : [], low: 0.3, base: null }); }
  b.wall('N', { z: -D / 2, y: H + 0.18, len: W + 0.2, h: H, inn, holes: [w2(-2.9, 7), w2(0, 8), w2(2.9, 9)], low: 0.3, base: null });
  b.wall('S', { z: uz + U / 2, y: H + 0.18, len: W + 0.2, h: H, inn, holes: [door(-3.4), w2(-2.2, 10), door(-0.6), w2(0.6, 11), door(2.1), w2(3.3, 12)], low: 0.2, base: null });
  // Closed: gallery floor, flat roof with chimneys, and the letter standing on the roof.
  roof.box(0, H, D / 2 - 1.2, W + 0.3, 0.18, 2.6, 'wallDark'); for (let i = 0; i <= 10; i++) roof.box(-W / 2 + i * W / 10, H + 0.18, D / 2, 0.05, 0.62, 0.05, 'metalDark', { edge: false }); for (const y of [0.5, 0.8]) roof.box(0, H + y, D / 2, W + 0.2, 0.05, 0.06, 'metalDark', { edge: false });
  for (let i = 0; i < 4; i++) roof.box(-3.4 + i * 0.62 + (seed % 3) * 1.7, H + 0.36, D / 2 + 0.05, 0.48, 0.56, 0.04, [cov(i), 'white', cov(i + 2), 'coatGrey'][i], { flat: true });
  const top = 2 * H + 0.18; roof.box(0, top, uz, W + 0.6, 0.2, U + 0.7, 'roof'); roof.box(0, top + 0.2, uz, W + 0.2, 0.03, U + 0.3, 'snow', { flat: true, edge: false }); for (const x of [-3.2, 2.6]) { roof.box(x, top + 0.2, uz - 0.5, 0.6, 0.9, 0.5, 'brick'); roof.box(x, top + 1.1, uz - 0.5, 0.7, 0.1, 0.6, 'cap', { flat: true }); } if (letter !== 'D') smoke(roof, -3.2, top + 1.5, uz - 0.5, 0.6);
  for (const s of [0, Math.PI]) roof.at(-0.3, 0, uz + 0.3, s, () => { roof.box(0, top + 0.35, 0.03, 1.5, 1.7, 0.12, 'cap', { flat: true }); roof.letters(letter, 0, top + 0.5, 0.12, 0.28, 'white'); }); for (const s of [-0.5, 0.5]) roof.box(-0.3 + s, top + 0.1, uz + 0.3, 0.08, 0.4, 0.08, 'metalDark', { edge: false });
  // Stair tower at the end: closed it is a slim tower, open it shows the steps.
  const sx = W / 2 + 0.72; roof.box(sx, 0, -0.75, 1.3, 5.7, 3.5, 'wallDark'); roof.box(sx, 5.7, -0.75, 1.5, 0.16, 3.7, 'roof'); roof.box(sx, 0, 1.03, 0.8, 1.95, 0.06, 'woodDark'); roof.box(sx, 1.95, 1.05, 1.0, 0.1, 0.5, 'trim'); b.screen(sx, 2.7, 1.01, 0.34, 2.2, 0.04, 'window', 'r'); b.screen(sx + 0.66, 2.4, -0.75, 0.04, 2.4, 0.4, 'window', 'r');
  for (let i = 0; i < 9; i++) k.box(sx, i * 0.29, 0.8 - i * 0.3, 0.95, 0.1, 0.34, 'metal'); k.box(sx, H + 0.08, -2.05, 1.1, 0.12, 0.9, 'metal'); k.box(sx, 0, -0.75, 1.3, 0.06, 3.5, 'floorWork', { flat: true });
  // Inside. The walls between homes stay under full height so that they do not hide the next room.
  k.box(0, 0, 0, W, 0.08, D, 'floorHome', { flat: true }); k.box(0, H, uz, W + 0.2, 0.18, U + 0.1, 'wallDark'); k.box(0, H + 0.18, uz, W, 0.04, U, 'floorHome', { flat: true });
  for (const x of [-1.45, 1.45]) { k.box(x, 0, uz, 0.12, H, U, inn); k.box(x, 0, uz + U / 2 + 0.55, 0.12, 1.15, 1.1, inn); k.box(x, 1.15, uz + U / 2 + 0.55, 0.14, 0.04, 1.1, 'cap', { flat: true, edge: false }); k.box(x, H + 0.22, uz, 0.12, 1.5, U, inn); k.box(x, H + 1.72, uz, 0.14, 0.04, U, 'cap', { flat: true, edge: false }); }
  bed(k, -3.7, -1.45, 0, cov(0)); table(k, -2.6, 0.95, 1.4, 1.1, letter === 'A' ? 4 : 2); chair(k, -3.6, 0.95, Math.PI / 2); chair(k, -2.6, 0.05, 0); chair(k, -1.65, 0.95, -Math.PI / 2); if (letter !== 'A') chair(k, -2.6, 1.85, Math.PI); stove(b, -2.2, -2.2);
  bed(k, -0.85, -1.45, 0, cov(1)); if (letter !== 'D') bed(k, 0.35, -1.45, 0, cov(2)); table(k, 0.1, 0.9, 1, 0.8, 1); chair(k, 0.1, 0.1, 0); stove(b, 1.05, -2.2); k.box(0, 0.08, 1.4, 1.8, 0.02, 1.3, cov(3), { flat: true, edge: false });
  bed(k, 3.7, -1.45, 0, cov(3)); cupboard(k, 2.3, -2.25, 0); table(k, 2.8, 0.8, 1.1, 0.8, 1); chair(k, 2.8, 1.6, Math.PI); if (letter > 'B') crate(k, 2, 0.08, 1.9, 0.5);
  k.at(0, H + 0.2, 0, 0, () => { bed(k, -3.7, -1.5, 0, cov(4)); cupboard(k, -2.2, -2.25, 0, 'metalDark'); chair(k, -2.3, -0.7, 2.4); bed(k, -0.8, -1.5, 0, cov(5)); table(k, 0.6, -1.9, 1, 0.7, 1); chair(k, 0.6, -1.1, Math.PI); bed(k, 3.7, -1.5, 0, cov(1)); bed(k, 2.2, -1.5, 0, cov(2)); });
  for (const x of [-2.6, 0.1, 2.9]) { hanging(b, x, 2, 1.1); hanging(b, x, 4.5, -1); }
  return b.light(-2.2, 1.9, 1.5, 'lamp', 1.2, 8.5).light(2.2, 2, 1.4, 'lamp', 0.9, 7).light(0.4, 4.4, -0.2, 'lamp', 1, 8);
}

// --- Power plant: cooling tower, striped chimney, and the turbine hall in front of them ---
export function plant(look) {
  const b = new Building('power', 'Power plant', look), { k, e, roof } = b;
  e.box(0, 0, -2.6, 9, 0.06, 3.2, 'road', { flat: true });
  e.lathe(-2.4, 0, -2.6, 'tower', [[1.95, 0], [1.65, 1], [1.36, 2.3], [1.25, 3.7], [1.3, 4.7], [1.46, 5.5], [1.34, 5.5], [1.15, 4.7]], 'wall', { seg: 20 }); e.ring(-2.4, 5.5, -2.6, 1.4, 0.07, 'cap', { rx: Math.PI / 2 }); e.ring(-2.4, 0.5, -2.6, 1.85, 0.08, 'metalDark', { rx: Math.PI / 2 }); smoke(e, -2.4, 5.9, -2.6, 2);
  e.box(1.1, 0, -3, 1.3, 0.9, 1.3, 'brick'); for (let i = 0; i < 6; i++) e.cyl(1.1, 0.9 + i * 1.12, -3, 0.48 - i * 0.025, 1.12, i % 2 ? 'white' : 'red', { seg: 12, top: 0.95 }); e.cyl(1.1, 7.62, -3, 0.42, 0.12, 'cap', { seg: 12, flat: true }); b.lamp(1.1, 7.87, -3, 0.12, 'alarm', 'e');
  e.pipe([[4.1, 0.4, -1.2], [4.1, 0.4, -2.8], [1.8, 0.4, -3]], 0.17, 'copper'); e.pipe([[4.75, 0, 1.2], [4.75, 3.2, 1.2], [3.6, 3.2, 1.2]], 0.14, 'copper'); e.pipe([[4.75, 0, 1.7], [4.75, 2.4, 1.7], [4.4, 2.4, 1.7]], 0.1, 'metal'); e.ring(4.92, 1.3, 1.2, 0.26, 0.05, 'red', { ry: Math.PI / 2 });
  const tall = (x, o) => win(x, { w: 1, from: 0.9, to: 2.4, ...o });
  b.walls4(9, 5.2, 3, { z: 1.6, inn: 'innerGreen', holes: { S: [{ x: -2.9, w: 1.8, from: 0, to: 2.3, ajar: true, color: 'machine' }, tall(-0.6), tall(1), tall(2.6), tall(3.8, { w: 0.7, lit: false })], N: [tall(-2.6), tall(2.8)], E: [tall(-0.9, { lit: false })], W: [tall(-1), tall(1)] } });
  flat(roof, 9, 5.2, 3, 'roof3'); roof.at(0, 0, 1.6, 0, () => {}); roof.parts.solid.forEach(p => { p.m.elements[14] += 1.6; }); roof.box(-0.4, 3.1, 1.6, 6.6, 0.75, 1.7, 'wall'); roof.box(-0.4, 3.85, 1.6, 7, 0.14, 2.1, 'roof3'); for (let i = 0; i < 6; i++) { b.screen(-3.2 + i * 1.12, 3.25, 2.46, 0.86, 0.42, 0.03, 'window', 'r'); b.screen(-3.2 + i * 1.12, 3.25, 0.74, 0.86, 0.42, 0.03, 'window', 'r'); } vent(roof, 3.8, 3.1, 0); vent(roof, 3.8, 3.1, 3.2);
  // A lightning mark over the door: the one sign the owner of a dark flat looks for.
  e.box(-1.75, 2.2, 4.4, 0.02, 0.02, 0.02, 'yellow', { edge: false }); roof.at(-2.9, 2.5, 4.42, 0, () => { roof.box(0, 0, 0, 0.9, 0.9, 0.08, 'black'); roof.box(0.08, 0.42, 0.06, 0.16, 0.42, 0.05, 'yellow', { rz: -0.45, flat: true, edge: false }); roof.box(-0.06, 0.08, 0.06, 0.16, 0.42, 0.05, 'yellow', { rz: -0.45, flat: true, edge: false }); });
  k.box(0, 0, 1.6, 9, 0.1, 5.2, 'floorWork', { flat: true });
  const turbine = (x, z, runs) => k.at(x, 0.1, z, 0, () => { k.box(0, 0, 0, 3.5, 0.35, 1.4, 'metalDark'); for (let i = 0; i < 5; i++) if (runs || i !== 2) k.rod(-1.3 + i * 0.42, 0.95, 0, 0.45 + i * 0.07, 0.36, i % 2 ? 'machine' : 'metal', { seg: 14 }); else k.rod(-0.46, 0.95, 0, 0.2, 0.42, 'copper', { seg: 10 });
    k.box(1.2, 0.35, 0, 1, 1.25, 1.15, runs ? 'machine' : 'machine2'); k.rod(0.1, 0.95, 0, 0.12, 3.6, 'black', { seg: 8 }); note(k, 1.05, 0.95, 0.6); note(k, 1.42, 0.8, 0.6); if (!runs) { k.rod(-0.4, 0.55, 1.05, 0.62, 0.3, 'metal', { along: 'z', seg: 14 }); note(k, 0.8, 1, 0.6); } });
  turbine(0.8, 0.5, true); turbine(1, 2.5, false); // the nearer one stands still, with a cover off
  for (const z of [0, 1.5]) { k.cyl(-3.5, 0.1, z, 0.55, 2, 'copper', { seg: 12 }); k.ball(-3.5, 2.1, z, 0.55, 'copper', { s: [1, 0.45, 1] }); k.ring(-3.5, 1.2, z + 0.58, 0.2, 0.045, 'red'); } k.pipe([[-3.5, 2.3, 0], [-3.5, 2.6, -0.6], [-1.5, 2.6, -0.6], [-1.5, 1.05, -0.6], [-1.5, 1.05, 0.5]], 0.12, 'copper');
  k.box(3.2, 0.1, -0.65, 1.7, 0.9, 0.5, 'metalDark'); k.box(3.2, 1, -0.8, 1.7, 0.8, 0.2, 'metalDark'); for (let i = 0; i < 4; i++) b.lamp(2.6 + i * 0.38, 1.45, -0.66, 0.08, i === 3 ? 'alarm' : 'lampOn'); note(k, 2.8, 1.02, -0.66); note(k, 3.6, 0.9, -0.66); for (const x of [-2, 2.2]) hanging(b, x, 2.35, 1.6);
  return b.light(1.4, 2.6, 2.4, 'lamp', 1.4, 9).light(-2.6, 2.2, 2.6, 'lamp', 1, 8).light(1.5, 2.2, -0.2, 'lamp', 0.6, 6);
}

// --- Farm: the glasshouse. The fields lie open in front of it ---
function crops(k, z, x0, n, kind, seed) { const w = n * 0.58; k.box(x0 + w / 2 - 0.29, 0.04, z, w + 0.2, 0.36, 0.95, 'woodDark'); k.box(x0 + w / 2 - 0.29, 0.38, z, w, 0.06, 0.8, 'soil', { flat: true, edge: false });
  for (let i = 0; i < n; i++) { const x = x0 + i * 0.58, a = noise(i * 7 + seed), g = kind === 'grey'; if (g && a < 0.3) continue;
    if (kind === 'tall') { k.cyl(x, 0.42, z, 0.05, 0.5 + a * 0.5, 'leaf', { seg: 5, edge: false }); k.ball(x, 0.92 + a * 0.45, z, 0.3, seed % 2 ? 'leaf' : 'leaf2', { d: 0, s: [1, 1.15, 1], edge: true }); if (a > 0.55) k.ball(x + 0.16, 0.85, z + 0.24, 0.09, 'red', { d: 0 }); }
    else k.ball(x, 0.53, z + (a - 0.5) * 0.15, (g ? 0.15 : 0.24) + a * 0.1, g ? 'dead' : i % 3 ? 'leaf2' : 'leaf', { d: 0, s: [1, 0.75, 1], edge: true }); } }
export function farm(look) {
  const b = new Building('farm', 'Farm', look), { k, e, roof } = b, W = 10.6, D = 5.8, R = D / 2, rise = 1.3, L = Math.hypot(R, rise), A = Math.atan2(rise, R);
  for (const [s, len, x, z] of [['S', W, 0, R], ['N', W, 0, -R], ['E', D, W / 2, 0], ['W', D, -W / 2, 0]]) b.wall(s, { x, z, len: len + 0.2, h: 0.75, low: 0.35, inn: 'innerGreen', out: 'brick' });
  e.box(0, 0, 0, W, 0.08, D, 'floorTile', { flat: true }); crops(e, -2, -4.4, 15, 'tall', 0); crops(e, -0.5, -4.4, 15, 'low', 31); crops(e, 1.5, -4.4, 5, 'tall', 33); crops(e, 1.5, 1.5, 6, 'low', 60); // glass hides nothing, so the beds are always drawn
  for (let i = 0; i <= 8; i++) { const x = -5.3 + i * 1.325, q = i % 2 ? roof : e; for (const s of [-1, 1]) { q.box(x, 0.75, s * R, 0.09, 1.55, 0.09, 'white', { edge: false }); q.box(x, 2.95 - L / 2, s * R / 2, 0.09, L, 0.09, 'white', { rx: -s * Math.atan2(R, rise), edge: false }); } }
  for (const [y, z] of [[2.3, -R], [2.3, R], [3.6, 0]]) e.box(0, y - 0.05, z, W + 0.1, 0.1, 0.1, 'white', { edge: false });
  for (const s of [-1, 1]) { roof.box(0, 2.93, s * R / 2, W, 0.02, L, 'glass', { kind: 'glass', rx: s * A }); roof.box(0, 0.75, s * R, W, 1.5, 0.02, 'glass', { kind: 'glass' }); roof.box(s * W / 2, 0.75, 0, 0.02, 1.5, D, 'glass', { kind: 'glass' }); roof.box(0, 2.96, s * R / 2, W, 0.05, 0.05, 'white', { edge: false, rx: s * A }); for (const z of [-1, 1]) roof.box(s * W / 2, 0.75, z, 0.07, 2.1, 0.07, 'white', { edge: false }); }
  roof.box(0, 0.05, R + 0.05, 1.3, 2.2, 0.08, 'white'); roof.box(0, 0.25, R + 0.1, 0.95, 1.8, 0.03, 'glass', { flat: true });
  for (const z of [-1.3, 1.1]) { e.box(0, 2.32, z, 8.6, 0.08, 0.3, 'metalDark', { edge: false }); b.screen(0, 2.27, z, 8.4, 0.05, 0.2, 'grow', 'e'); }
  return b.light(-2.4, 2, 0, 'cool', 1.4, 9).light(2.6, 2, 0, 'cool', 1.2, 9);
}
// The fields: two open rows, one of them grey, a water tower, and the feeder, which decides what each row gets. Its cover is off.
export function fields(look) {
  const b = new Building('fields', 'Fields', look), k = b.e; k.box(0, 0, 0, 10.6, 0.05, 5.4, 'soil', { flat: true, edge: false });
  crops(k, -1.9, -4.4, 11, 'low', 8); crops(k, -0.5, -4.4, 11, 'grey', 99);
  for (const x of [-5.2, -1.75, 1.75, 5.2]) k.box(x, 0, 2.7, 0.1, 0.9, 0.1, 'woodDark', { edge: false }); for (const y of [0.4, 0.75]) k.box(0, y, 2.7, 10.4, 0.07, 0.05, 'wood', { edge: false });
  for (const [a, c] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) k.box(3.8 + a * 0.6, 0, -0.9 + c * 0.6, 0.12, 1.9, 0.12, 'woodDark'); k.cyl(3.8, 1.9, -0.9, 1.05, 1.5, 'wood', { seg: 14 }); for (const y of [2.15, 3]) k.cyl(3.8, y, -0.9, 1.08, 0.07, 'metalDark', { seg: 14, edge: false }); k.cyl(3.8, 3.4, -0.9, 1.15, 0.5, 'machine2', { seg: 14, top: 0.05 }); k.pipe([[3.8, 1.9, -0.9], [3.8, 0.3, -0.9], [2.2, 0.3, -0.9]], 0.09, 'metal');
  k.at(-1.4, 0, 1.1, 0.2, () => { k.box(0, 0.05, 0, 1.7, 1.5, 0.9, 'machine'); k.cyl(-0.45, 1.55, 0, 0.42, 0.6, 'metal', { seg: 10, top: 1.35 }); k.box(0.42, 0.5, 0.46, 0.7, 0.8, 0.04, 'black', { flat: true }); gear(k, 0.3, 0.95, 0.5, 0.17, 0.08, 'copper'); gear(k, 0.58, 0.74, 0.5, 0.11, 0.08, 'metal'); note(k, -0.35, 1.0, 0.47); note(k, -0.6, 0.55, 0.47); }); b.lamp(-0.75, 1.68, 1.25, 0.1, 'alarm', 'e');
  for (const [x, z, c] of [[-0.9, 2.2, 'copper'], [-0.5, 2.35, 'metal'], [-0.1, 2.1, 'copper']]) k.cyl(x, 0.05, z, 0.13, 0.05, c, { seg: 8 }); k.box(0.7, 0.05, 1.7, 0.9, 0.05, 0.7, 'machine', { ry: 0.4 });
  for (const [x, z, a] of [[-4.5, 1.6, 0.3], [-4.4, 0.9, 1.2], [-3.7, 1.8, 2]]) sack(k, x, 0.05, z, a); sack(k, -4.35, 0.45, 1.35, 0.8); k.box(2.6, 0.05, 1.7, 0.8, 0.5, 0.55, 'wood'); k.ball(2.6, 0.55, 1.7, 0.32, 'leaf2', { d: 0, s: [1, 0.6, 0.7] }); return b;
}

// --- Workshop: saw-tooth roof, a great cog on the front, a furnace chimney. Inside, the big press ---
export function workshop(look) {
  const b = new Building('workshop', 'Workshop', look), { k, e, roof } = b, W = 8, D = 6.8, H = 2.7;
  b.walls4(W, D, H, { inn: 'innerWarm', out: 'brick', holes: { S: [{ x: -1.9, w: 2.1, from: 0, to: 2.2, color: 'machine' }, win(0.6, { w: 1.3 }), win(2.6, { w: 1.3 })], N: [win(-2.6, { w: 1.3 }), win(1.5, { w: 1.3 })], W: [win(0, { w: 1.6 })], E: [win(-1.8, { w: 1.3 }), door(0.4), win(2.1, { w: 1.3, lit: false })] } });
  for (let i = 0; i < 3; i++) { const x = -2.67 + i * 2.67; roof.box(x + 1.28, H, 0, 0.14, 1.3, D + 0.3, 'wall'); b.screen(x + 1.37, H + 0.25, 0, 0.03, 0.75, D - 0.6, 'window', 'r'); for (let j = -3; j <= 3; j++) roof.box(x + 1.4, H + 0.2, j * 0.88, 0.05, 0.85, 0.06, 'trim', { edge: false }); roof.box(x, H + 0.6, 0, Math.hypot(2.55, 1.3), 0.14, D + 0.5, 'roof2', { rz: Math.atan2(1.3, 2.55) }); for (const s of [-1, 1]) for (let j = 1; j < 7; j++) roof.box(x - 1.28 + j * 0.366, H, s * D / 2, 0.37, j * 0.19, 0.2, 'brick', { edge: false }); }
  gear(roof, 2.6, 3.25, D / 2 + 0.24, 0.72, 0.22, 'copper'); e.cyl(3.3, 0, -2.7, 0.34, 5.6, 'brick', { seg: 10, top: 0.8 }); e.cyl(3.3, 5.6, -2.7, 0.34, 0.15, 'cap', { seg: 10, flat: true }); smoke(e, 3.3, 6.1, -2.7, 0.8); crate(e, 0.1, 0, 4.0, 0.7, 0.2); e.cyl(-3.6, 0, 3.95, 0.34, 0.9, 'rust', { seg: 10 });
  k.box(0, 0, 0, W, 0.08, D, 'floorWork', { flat: true });
  k.at(-1.2, 0.08, -0.5, 0, () => { k.box(0, 0, 0, 2, 0.6, 1.5, 'metalDark'); for (const s of [-1, 1]) k.box(s * 0.8, 0.6, -0.2, 0.36, 2, 0.9, 'machine2'); k.box(0, 2.3, -0.2, 2, 0.6, 1, 'machine2'); k.cyl(0, 1.3, -0.2, 0.26, 1, 'metal', { seg: 10 }); k.box(0, 1.1, -0.2, 0.9, 0.26, 0.8, 'metal'); k.box(0, 0.6, -0.2, 1, 0.14, 0.9, 'metal'); k.rod(1.28, 1.75, -0.2, 0.72, 0.2, 'black', { seg: 16 }); k.rod(1.4, 1.75, -0.2, 0.2, 0.12, 'copper', { seg: 8 }); note(k, -0.4, 2.4, 0.32); note(k, 0, 2.42, 0.32); note(k, 0.42, 2.36, 0.32); });
  k.box(-2.9, 0.08, 1.5, 1.2, 0.08, 1, 'tape', { ry: 0.3 }); // the guard of the press, lying on the floor
  k.at(0.9, 0.08, -2.7, 0, () => { k.box(0, 0, 0, 2.6, 0.6, 0.7, 'machine'); k.box(-0.95, 0.6, 0, 0.7, 0.7, 0.7, 'machine'); k.rod(0.2, 0.95, 0, 0.11, 1.7, 'metal', { seg: 8 }); k.box(1.05, 0.6, 0, 0.4, 0.5, 0.5, 'machine'); note(k, -0.95, 0.85, 0.36); });
  table(k, 2.6, 0.3, 1.9, 0.9); gear(k, 2.2, 0.98, 0.3, 0.2, 0.1, 'copper'); k.box(3, 0.76, 0.2, 0.5, 0.18, 0.3, 'red'); table(k, 2.6, 2.3, 1.9, 0.9); for (let i = 0; i < 4; i++) k.cyl(2 + i * 0.36, 0.76, 2.3, 0.1, 0.22 + (i % 2) * 0.12, 'metal', { seg: 8 });
  k.box(3.3, 0.08, -2.6, 1.1, 1.5, 1.2, 'brick'); b.screen(3.3, 0.4, -1.99, 0.6, 0.5, 0.04, 'flame'); crate(k, 0.1, 0.08, 2.3, 0.75, 0.2);
  hanging(b, 1.2, 2.3, 0.8); hanging(b, -2.6, 2.3, 1.8); return b.light(2.9, 1.4, -1.2, 'lamp', 0.8, 6).light(-2.4, 2.2, 1.4, 'lamp', 1.1, 7).light(1.4, 2.3, 1.2, 'lamp', 1.2, 8);
}

// --- Depot: long low roof, two broad doors, a hoist. Inside, thin shelves, the scale, and drums that can be counted ---
export function depot(look, fuel = 8) {
  const b = new Building('depot', 'Depot', look), { k, e, roof } = b, W = 10.6, D = 6, H = 2.7;
  const slit = x => win(x, { w: 1.6, from: 1.75, to: 2.25 });
  b.walls4(W, D, H, { inn: 'innerGrey', out: 'wall', holes: { S: [{ x: -2.8, w: 2.5, from: 0, to: 2.3, color: 'drum' }, { x: 1, w: 2.5, from: 0, to: 2.3, color: 'drum' }, slit(3.8)], W: [{ x: 0, w: 2.2, from: 0, to: 2.3, color: 'drum' }], N: [slit(3), slit(-3)], E: [slit(0)] } });
  pitched(roof, W, D, H, 1.35, 'roof', 'wallDark'); for (const x of [-3, 0, 3]) { vent(roof, x, H + 1.35, 0, 0.8); }
  e.box(-2.8, 3.02, 4, 0.22, 0.24, 2.8, 'yellow'); for (const s of [-1, 1]) e.box(-2.8 + s * 0.75, 0, 5.1, 0.16, 3.3, 0.16, 'yellow'); e.box(-2.8, 3.26, 5.1, 1.7, 0.16, 0.2, 'yellow'); e.box(-2.8, 1.9, 4.4, 0.03, 1.2, 0.03, 'black', { edge: false }); e.ring(-2.8, 1.8, 4.4, 0.12, 0.04, 'black');
  drum(e, 5.0, 0, 3.6); drum(e, 4.2, 0, 3.55, 'rust'); crate(e, 2.9, 0, 3.6, 0.7, 0.2);
  k.box(0, 0, 0, W, 0.08, D, 'floorTile', { flat: true });
  for (let s = 0; s < 3; s++) k.at(-3.2 + s * 2.9, 0.08, -2.5, 0, () => { for (const x of [-1.2, 1.2]) k.box(x, 0, 0, 0.1, 2.3, 0.6, 'metalDark'); for (const y of [0.35, 1.05, 1.75]) k.box(0, y, 0, 2.5, 0.08, 0.7, 'wood'); });
  crate(k, -3.9, 0.51, -2.5, 0.5); crate(k, -3.2, 0.51, -2.5, 0.5); crate(k, -0.8, 1.21, -2.5, 0.45); sack(k, 2.4, 0.5, -2.5); crate(k, 3.2, 1.91, -2.5, 0.42);
  for (let i = 0; i < 12; i++) { const x = 1.9 + (i % 4) * 0.85, z = -1 + Math.floor(i / 4) * 0.85; if (i < fuel) drum(k, x, 0.08, z); else k.ring(x, 0.1, z, 0.36, 0.03, 'line', { rx: Math.PI / 2 }); } // rings on the floor where drums stood
  k.at(-1.2, 0.08, 0.2, 0, () => { k.box(0, 0, 0, 1.5, 0.18, 1.3, 'machine2'); k.box(0, 0.18, -0.55, 0.16, 1.5, 0.16, 'metalDark'); k.rod(0, 1.85, -0.55, 0.45, 0.14, 'metal', { along: 'z', seg: 16 }); k.rod(0, 1.85, -0.46, 0.37, 0.04, 'paper', { along: 'z', seg: 16, flat: true }); k.box(0.05, 1.83, -0.42, 0.3, 0.04, 0.02, 'red', { rz: 0.7, flat: true, edge: false }); note(k, 0, 1.05, -0.45); });
  k.box(4.4, 0.08, 2, 1.1, 0.95, 0.6, 'wood'); k.box(4.4, 1.03, 2, 0.5, 0.06, 0.4, 'paper', { flat: true }); hanging(b, 1, 2.3, 0.6); return b.light(1.4, 2.3, 0.8, 'lamp', 1.3, 9).light(-3, 2.2, 0.8, 'lamp', 1, 8);
}

// --- Police: barred windows, blue lamps, a mast with loudspeakers. The cells are along the west side ---
export function police(look) {
  const b = new Building('police', 'Police', look), { k, e, roof } = b, W = 6.4, D = 5, H = 2.7, cell = x => win(x, { w: 0.8, from: 1.4, to: 1.95, bars: 3, color: 'lampCool' });
  b.walls4(W, D, H, { out: 'blue', inn: 'innerBlue', holes: { S: [win(-2, { w: 1, from: 1.3, bars: 4, color: 'lampCool' }), win(0, { bars: 3, w: 0.9, from: 1.2, color: 'lampCool' }), door(1.8, { w: 1.1, to: 2.1, color: 'black' })], W: [cell(1.2), cell(-1.2)], N: [cell(-1.7), cell(1)], E: [win(0.6, { bars: 3, color: 'lampCool' }), win(-1.1, { bars: 3, lit: false })] } });
  flat(roof, W, D, H, 'roof', 'blue'); vent(roof, -1.6, H + 0.1, -1, 0.9); roof.box(0.6, H + 0.1, -0.6, 1.7, 0.9, 1.5, 'blue'); roof.box(0.6, H + 1, -0.6, 1.9, 0.12, 1.7, 'cap', { flat: true });
  for (const s of [-1, 1]) { e.box(1.8 + s * 0.8, 0, D / 2 + 0.35, 0.1, 2.1, 0.1, 'black'); b.lamp(1.8 + s * 0.8, 2.25, D / 2 + 0.35, 0.2, 'police', 'e'); } e.box(1.8, 0, D / 2 + 0.4, 1.5, 0.12, 0.7, 'wallDark');
  e.cyl(2.95, 0, -2.95, 0.1, 6.4, 'metalDark', { seg: 8 }); for (const [a, y] of [[0.8, 6.1], [2.9, 5.8], [4.8, 6.1]]) e.at(2.95, y, -2.95, a, () => e.cyl(0, 0, 0.45, 0.12, 0.65, 'metal', { seg: 10, top: 3.2, rx: Math.PI / 2, mid: true })); b.lamp(2.95, 6.55, -2.95, 0.13, 'alarm', 'e');
  e.box(-0.9, 0, D / 2 + 0.25, 1.1, 1.5, 0.08, 'woodDark'); for (const [x, y] of [[-1.2, 0.95], [-0.85, 1.02], [-0.6, 0.6], [-1.15, 0.5]]) note(e, x, y, D / 2 + 0.31);
  const bars = (x0, z0, x1, z1) => { const n = Math.round(Math.hypot(x1 - x0, z1 - z0) / 0.24); for (let i = 0; i <= n; i++) k.box(x0 + (x1 - x0) * i / n, 0.08, z0 + (z1 - z0) * i / n, 0.05, 1.75, 0.05, 'black', { edge: false, flat: true }); for (const y of [0.1, 1.8]) k.box((x0 + x1) / 2, y, (z0 + z1) / 2, Math.abs(x1 - x0) + 0.08, 0.08, Math.abs(z1 - z0) + 0.08, 'black', { edge: false, flat: true }); };
  k.box(0, 0, 0, W, 0.08, D, 'floorClean', { flat: true }); k.box(-2.05, 0.09, 0, 2.1, 0.02, 4.8, 'metalDark', { flat: true, edge: false }); bars(-1, -2.4, -1, 2.4); bars(-3.1, 0, -1, 0); for (const z of [-2, 0.45]) { k.box(-2.35, 0.08, z, 1.4, 0.4, 0.6, 'wood'); k.box(-2.35, 0.48, z, 1.3, 0.06, 0.5, 'coatGrey'); k.cyl(-2.8, 0.08, z + 1.4, 0.16, 0.3, 'metal', { seg: 8 }); }
  table(k, 1.2, -0.3, 1.7, 0.85); chair(k, 1.2, -1.1, 0); k.box(0.9, 0.76, -0.3, 0.4, 0.05, 0.5, 'paper', { flat: true }); k.cyl(1.8, 0.76, -0.4, 0.05, 0.4, 'black', { seg: 6 }); b.lamp(1.8, 1.2, -0.4, 0.12);
  k.box(1.4, 0.08, -2.15, 2.6, 1.3, 0.5, 'metalDark'); for (let i = 0; i < 14; i++) k.box(0.3 + i * 0.17, 1.38, -2.15, 0.12, 0.42, 0.34, i === 4 ? 'red' : i % 5 === 1 ? 'yellow' : 'paper', { flat: true, edge: false }); bench(k, 2.75, 0.6, -Math.PI / 2, 1.3);
  return b.light(1.2, 2.1, 0.6, 'lamp', 0.9, 7).light(-2, 2.1, 0.9, 'cool', 0.8, 5).light(0, 2.2, -1.4, 'cool', 0.6, 6);
}

// --- Kitchen: steep roof, brick chimney, and the hatch where the bread is handed out ---
export function kitchen(look) {
  const b = new Building('kitchen', 'Kitchen', look), { k, e, roof } = b, W = 5.6, D = 4.2, H = 2.5;
  b.walls4(W, D, H, { inn: 'innerWhite', out: 'wall', holes: { S: [win(-1.8, { w: 0.9 }), win(0.9, { w: 2.4, from: 0.95, to: 2.1, color: 'flame' })], E: [door(-0.6, { to: 2.05, ajar: true }), win(1.1, { w: 0.8 })], W: [win(0, { w: 1.2, from: 1.1 })], N: [win(-1), win(1.2)] } });
  pitched(roof, W, D, H, 1.7, 'roof2', 'wall'); e.box(-1.9, 1.28, -1.65, 0.85, 4.4, 0.6, 'brick'); e.box(-1.9, 5.68, -1.65, 1.05, 0.2, 0.8, 'cap', { flat: true }); smoke(e, -1.9, 6.4, -1.65, 1);
  e.box(0.9, 0.4, D / 2 + 0.05, 2.6, 0.55, 0.3, 'wallDark'); e.box(0.9, 0.95, D / 2 + 0.1, 2.7, 0.1, 0.7, 'wood'); for (const x of [-0.45, 2.25]) { e.box(x, 0, D / 2 + 1, 0.09, 2.2, 0.09, 'woodDark'); e.box(x, 0.4, D / 2 + 0.12, 0.09, 2.1, 0.09, 'woodDark'); } for (let i = 0; i < 9; i++) e.box(-0.42 + i * 0.33, 2.3, D / 2 + 0.6, 0.33, 0.06, 1.15, i % 2 ? 'white' : 'red', { rx: 0.22, edge: false, flat: true });
  for (let i = 0; i < 3; i++) e.ball(0.2 + i * 0.42, 1.13, D / 2 + 0.12, 0.16, 'bread', { s: [1.3, 0.75, 0.8] });
  roof.box(-1.9, 2.15, D / 2 + 0.35, 0.06, 0.5, 0.5, 'black', { edge: false }); roof.ball(-1.9, 2.02, D / 2 + 0.55, 0.36, 'bread', { s: [0.55, 0.62, 1.15] }); // the hanging loaf
  k.box(0, 0, 0, W, 0.08, D, 'floorTile', { flat: true }); k.box(-1.9, 0.08, -1.5, 1.4, 1.2, 0.95, 'brick'); b.screen(-1.9, 0.35, -1.01, 0.7, 0.45, 0.04, 'flame');
  k.box(0.7, 0.08, -1.5, 2.9, 0.55, 0.95, 'black'); for (let i = 0; i < 3; i++) { const x = -0.2 + i * 0.95; k.cyl(x, 0.63, -1.5, 0.42, 0.72, 'metal', { seg: 14 }); k.cyl(x, 1.33, -1.5, 0.37, 0.03, i === 2 ? 'metalDark' : 'copper', { seg: 14, flat: true }); b.screen(x, 0.2, -1.01, 0.42, 0.24, 0.04, 'flame'); }
  table(k, -1.6, 0.6, 1.6, 0.9); for (let i = 0; i < 5; i++) k.ball(-2.15 + (i % 3) * 0.48, 0.86, 0.45 + Math.floor(i / 3) * 0.32, 0.18, 'bread', { s: [1.3, 0.75, 0.8] });
  hanging(b, -0.4, 2.1, 0.7); return b.light(0.8, 1.9, 0.6, 'lamp', 1.5, 8);
}

// --- Clinic: white, low, a green cross on the roof ---
export function clinic(look) {
  const b = new Building('clinic', 'Clinic', look), { k, e, roof } = b, W = 6, D = 5, H = 2.6, cool = (x, o) => win(x, { w: 1.1, color: 'lampCool', ...o });
  b.walls4(W, D, H, { inn: 'innerWhite', out: 'white', trim: 'cross', holes: { S: [cool(-1.9), cool(-0.3), door(1.7, { w: 1.2, to: 2.05, color: 'cross' })], N: [cool(-1.7), cool(1.7)], W: [cool(0, { w: 1.4 })], E: [cool(-1.2), cool(1.1, { lit: false })] } });
  flat(roof, W, D, H, 'white', 'white'); roof.box(1.7, 2.3, D / 2 + 0.45, 1.7, 0.1, 0.9, 'cross'); for (const s of [0, Math.PI]) roof.at(-0.9, 0, 0, s, () => { roof.box(0, H + 0.3, 0.05, 1.7, 1.7, 0.14, 'white'); roof.box(0, H + 0.94, 0.15, 1.25, 0.42, 0.08, 'cross', { flat: true, edge: false }); roof.box(0, H + 0.52, 0.15, 0.42, 1.25, 0.08, 'cross', { flat: true, edge: false }); }); vent(roof, 1.9, H + 0.1, -1.2, 0.9);
  bench(e, -0.6, D / 2 + 0.55, 0, 1.6);
  k.box(0, 0, 0, W, 0.08, D, 'floorClean', { flat: true });
  for (let i = 0; i < 3; i++) { bed(k, -2.3 + i * 1.6, -1.35, 0, i === 1 ? 'coverallBlue' : 'white'); if (i) { k.box(-3.1 + i * 1.6, 0.35, -1.4, 0.05, 1.35, 1.9, 'cross', { flat: true }); k.box(-3.1 + i * 1.6, 1.7, -1.4, 0.06, 0.05, 2, 'metal', { edge: false }); } }
  k.cyl(-1.45, 0.08, -2.05, 0.03, 1.7, 'metal', { seg: 6 }); k.box(-1.45, 1.45, -2.05, 0.18, 0.28, 0.08, 'glass', { flat: true });
  cupboard(k, 2.4, -2.1, 0, 'white'); k.box(2.4, 1.78, -2.1, 0.5, 0.05, 0.3, 'red'); table(k, -1.6, 1.3, 1.5, 0.8); chair(k, -1.6, 0.55, 0); k.box(-1.9, 0.76, 1.3, 0.35, 0.03, 0.45, 'paper', { flat: true }); k.cyl(-1.2, 0.76, 1.25, 0.07, 0.24, 'copper', { seg: 8 });
  k.box(0.3, 0.08, 1.9, 0.8, 1.35, 0.55, 'machine'); note(k, 0.2, 0.9, 2.19); note(k, 0.48, 0.6, 2.19); hanging(b, 0, 2.1, 0.4); return b.light(0, 2, 0.3, 'cool', 1.4, 8);
}

// --- Hall: gable front, a bell, banners by the door. Where people meet, allowed or not ---
export function hall(look) {
  const b = new Building('hall', 'Hall', look), { k, e, roof } = b, W = 4.8, D = 5.6, H = 2.5, side = [win(-1.5, { lit: false }), win(0.1, { lit: false }), win(1.7)];
  b.walls4(W, D, H, { inn: 'innerWarm', out: 'wood', holes: { S: [{ x: 0, w: 1.5, from: 0, to: 2.1 }], E: side, W: side, N: [] } });
  roof.at(0, 0, 0, Math.PI / 2, () => pitched(roof, D, W, H, 2, 'roof3', 'wood')); roof.box(0, H + 1.9, 1.6, 0.9, 1.3, 0.9, 'white'); roof.box(0, H + 2.4, 1.6, 0.6, 0.6, 0.95, 'black', { flat: true, edge: false }); roof.ball(0, H + 2.65, 2.08, 0.17, 'yellow'); roof.cyl(0, H + 3.2, 1.6, 0.8, 0.8, 'roof3', { seg: 4, top: 0.03, ry: Math.PI / 4 });
  for (const [x, c] of [[-1.55, 'shawl'], [1.55, 'coatNavy']]) roof.box(x, 0.7, D / 2 + 0.16, 0.6, 1.6, 0.05, c, { flat: true }); e.box(0, 0, D / 2 + 0.4, 2, 0.12, 0.7, 'wallDark');
  k.box(0, 0, 0, W, 0.08, D, 'floorHome', { flat: true }); k.box(0, 0.08, -2, 3.6, 0.22, 1.2, 'woodDark'); k.at(0, 0.3, 0, 0, () => table(k, 0, -1.9, 1.7, 0.6)); for (const s of [-1, 1]) for (let i = 0; i < 4; i++) bench(k, s * 1.15, -0.4 + i * 0.75, Math.PI, 1.5);
  b.lamp(0.5, 1.2, -1.9, 0.12); hanging(b, 0, 2.2, 0.6); return b.light(0, 2, 0.2, 'lamp', 1.1, 7);
}

// --- The seal: the round door in the outer wall, and the drain beside it ---
export function seal(look) {
  const b = new Building('gate', 'The seal', look), k = b.e, y = 3.1;
  for (const s of [-1, 1]) { k.box(s * 3.9, 0, 0, 1.3, 7, 1.7, 'perimeter'); k.box(s * 3.9, 7, 0, 1.4, 0.12, 1.8, 'cap', { flat: true }); for (let i = 0; i < 5; i++) k.box(s * 3.9, 0.35 + i * 0.5, 0.87, 1.3, 0.24, 0.03, i % 2 ? 'black' : 'tape', { flat: true, edge: false }); } b.lamp(-3.9, 6.2, 0.98, 0.24, 'alarm', 'e'); k.ball(3.9, 6.2, 0.98, 0.24, 'lampOff');
  k.box(0, 6.3, 0, 6.6, 0.7, 1.5, 'perimeter'); k.box(0, 7, 0, 6.7, 0.1, 1.6, 'cap', { flat: true }); k.box(0, 0, -0.35, 6.6, 6.3, 0.8, 'sealDark');
  k.ring(0, y, 0.25, 2.75, 0.34, 'sealDark', { seg: 32 }); k.rod(0, y, 0.22, 2.55, 0.5, 'seal', { along: 'z', seg: 32 }); k.ring(0, y, 0.5, 1.75, 0.12, 'sealDark', { seg: 32 });
  for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2; k.rod(Math.cos(a) * 2.2, y + Math.sin(a) * 2.2, 0.5, 0.15, 0.2, 'metalDark', { along: 'z', seg: 8 }); }
  for (let i = 0; i < 4; i++) k.box(0, y - 0.13, 0.66, 3.4, 0.26, 0.2, 'sealDark', { rz: i * Math.PI / 4 }); k.rod(0, y, 0.78, 0.55, 0.3, 'metalDark', { along: 'z', seg: 14 }); k.ring(0, y, 1.02, 1.05, 0.08, 'red', { seg: 20 }); for (let i = 0; i < 3; i++) k.box(0, y - 0.04, 1, 2.05, 0.08, 0.06, 'red', { rz: i * Math.PI / 3, edge: false });
  k.box(2.95, 0, 1.2, 0.9, 1.4, 0.6, 'machine'); b.screen(2.95, 1, 1.51, 0.5, 0.25, 0.02, 'lampOn', 'e'); note(k, 2.75, 0.5, 1.51); note(k, 3.12, 0.55, 1.51); note(k, 2.92, 0.12, 1.51); return b;
}
export function grate(look) {
  const b = new Building('grate', 'The grate', look), k = b.e; k.box(0, 0, -0.5, 1.9, 1.7, 1, 'perimeter'); k.box(0, 1.7, -0.5, 2, 0.08, 1.1, 'cap', { flat: true }); k.rod(0, 0.78, 0.02, 0.68, 0.06, 'black', { along: 'z', seg: 16, flat: true }); k.ring(0, 0.78, 0.05, 0.7, 0.08, 'metalDark'); for (let i = -2; i <= 2; i++) { const h = Math.sqrt(0.46 - (i * 0.26) ** 2); k.box(i * 0.26, 0.78 - h, 0.1, 0.06, 2 * h, 0.06, 'rust', { edge: false }); }
  k.box(0, 0.01, 0.9, 0.9, 0.03, 1.7, 'wallDark', { flat: true }); return b;
}

// --- Outer wall and street furniture ---
export function perimeter(look, x0, x1, z0, z1, gap) {
  const b = new Building('perimeter', 'Outer wall', look), H = 5.6, butt = n => q => { for (let i = 0; i < n; i++) q.box((i - (n - 1) / 2) * 4.4, 0, -0.35, 0.6, H + 0.02, 0.5, 'perimeter'); }, o = { h: H, low: 0.55, t: 0.7, out: 'perimeter', inn: 'perimeter', base: null }, cx = (x0 + x1) / 2, cz = (z0 + z1) / 2; b.open = true; // always cut on the near sides
  b.wall('N', { ...o, x: (x0 + gap[0]) / 2, z: z0, len: gap[0] - x0, top: butt(5) }).wall('N', { ...o, x: (gap[1] + x1) / 2, z: z0, len: x1 - gap[1], top: butt(3) }).wall('S', { ...o, x: cx, z: z1, len: x1 - x0, top: butt(9) });
  return b.wall('W', { ...o, x: x0, z: cz, len: z1 - z0, top: butt(7) }).wall('E', { ...o, x: x1, z: cz, len: z1 - z0, top: butt(7) });
}
export function streetLamp(b, x, z, on = true) { const k = b.e; k.cyl(x, 0, z, 0.16, 0.25, 'metalDark', { seg: 8 }); k.cyl(x, 0.2, z, 0.06, 3.2, 'metalDark', { seg: 6, edge: false }); k.box(x, 3.35, z, 0.5, 0.1, 0.5, 'metalDark'); if (on) { b.lamp(x, 3.22, z, 0.19, 'lampOn', 'e'); (b.pools ??= []).push([x, z]); } else k.ball(x, 3.22, z, 0.19, 'lampOff'); }
export function letterBox(k, x, z, ry) { k.at(x, 0, z, ry, () => { k.box(0, 0, 0, 0.16, 0.9, 0.16, 'black'); k.box(0, 0.85, 0, 0.8, 0.85, 0.5, 'red'); k.box(0, 1.7, 0, 0.9, 0.1, 0.6, 'red'); k.box(0, 1.45, 0.26, 0.46, 0.07, 0.02, 'black', { flat: true, edge: false }); k.box(0, 1.05, 0.26, 0.4, 0.22, 0.02, 'paper', { flat: true, edge: false }); }); }
export { bench };
