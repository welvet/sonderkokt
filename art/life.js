// What shows that people live here and what keeps them alive: fuel, water, the wash house, the dead, and small things at the doors.
import { SITES } from './layout.js';
import { crate, drum, sack, valve, bench, note } from './buildings.js';
const Q = Math.PI / 2;
export function life(k, tile, line) {
  // Fuel: a bunker against the west wall, and the track the hand carts have worn from the rails to it.
  k.at(-28.3, 0, -3.1, 0, () => {
    for (const [x, z, w, d] of [[-2.5, 0, 0.35, 3.2], [2.5, 0, 0.35, 3.2], [0, 1.6, 5.3, 0.35]]) k.slab(x, 0, z, w, 1.25, d, 'wallDark', { cut: 0.1 });
    for (const x of [-1.2, 1.2]) k.slab(x, 0, 1.85, 0.3, 1.35, 0.3, 'rib', { cut: 0.07 });
    k.slab(-1.1, 0, 0.35, 2.5, 1.3, 2.2, 'coal', { cut: 0.6, bevel: 0.6 }); k.slab(0.8, 0, 0.6, 2.2, 0.8, 1.8, 'coal', { cut: 0.6, bevel: 0.5 });
    for (const [x, z, s] of [[1.9, -1.1, 0.3], [0.2, -1.3, 0.24], [-0.7, -1.5, 0.34], [1.1, -1.9, 0.2]]) k.ball(x, s * 0.5, z, s, 'coal');
  });
  const cart = (x, z, ry, load) => k.at(x, 0, z, ry, () => {
    k.slab(0, 0.42, 0, 1, 0.45, 1.5, 'plateDark', { cut: 0.1, top: [1.15, 1.1] }); if (load) k.slab(0, 0.72, 0, 0.9, 0.35, 1.3, 'coal', { cut: 0.3, bevel: 0.25 });
    for (const s of [-1, 1]) { k.rod(s * 0.58, 0.32, 0.2, 0.32, 0.08, 'black', { seg: 8 }); k.box(s * 0.36, 0.55, 1.15, 0.05, 0.05, 1, 'metal', { cut: false }); } k.box(0, 0.55, 1.64, 0.8, 0.05, 0.05, 'metal', { cut: false });
  });
  cart(-24.7, -3.6, 0.5, true); cart(-24.3, -1.6, 1.2, false);
  const way = [[8.2, -9.6], [-19.5, -9.6], [-23.6, -7.6], [-25.6, -5.2]]; line(way, 1.7, 'path', 0.0055); for (const s of [-0.5, 0.5]) line(way.map(([x, z]) => [x + s * 0.3, z + s]), 0.13, 'coal', 0.0075, 3.1);
  // Water: a wellhead with its pump house by the east wall. The pipe runs on low feet to the tank in the fields.
  const [fx, fz] = SITES.fields;
  k.at(30.4, 0, 13.5, 0, () => {
    k.slab(0, 0, 0, 2.2, 1.9, 2, 'wall', { cut: 0.25 }); k.slab(0, 1.9, 0, 2.5, 0.16, 2.3, 'edge', { cut: 0.3 }); k.slab(0, 2.03, 0, 2.2, 0.06, 2, 'roof', { cut: 0.25, bevel: 0 }); k.box(-1.12, 0, 0.2, 0.05, 1.6, 0.8, 'woodDark');
    k.slab(-0.2, 0, 1.75, 1.1, 0.45, 1.1, 'wallDark', { cut: 0.28 }); k.box(-0.2, 0.46, 1.75, 0.6, 0.03, 0.6, 'black', { flat: true }); valve(k, -1.2, 1, -0.65, -Q, 0.7); drum(k, -1.6, 0, -1.3);
  });
  k.pipe([[30.4, 0.35, 14.6], [30.4, 0.35, 15.95], [fx + 3.8, 0.35, 15.95], [fx + 3.8, 0.35, fz - 1.9], [fx + 3.8, 2.3, fz - 1.9]], 0.12, 'lag'); for (const x of [29.2, 27.9]) k.box(x, 0, 15.95, 0.2, 0.3, 0.3, 'wallDark');
  // The wash house in the corner below block B, with its row of latrine doors, and a second row beside block C.
  const latrines = (x, z, ry, n) => k.at(x, 0, z, ry, () => {
    k.slab(0, 0, 0, n * 0.95 + 0.2, 1.95, 1.3, 'wallDark', { cut: 0.1 }); k.box(0, 1.95, 0.08, n * 0.95 + 0.5, 0.08, 1.7, 'rust', { rx: 0.08, cut: false });
    for (let i = 0; i < n; i++) { const X = (i - (n - 1) / 2) * 0.95; k.box(X, 0.08, 0.68, 0.72, 1.65, 0.05, i % 3 === 1 ? 'plate' : 'woodDark', { ry: i === 1 ? 0.12 : 0 }); k.box(X, 1.4, 0.72, 0.3, 0.08, 0.02, 'black', { flat: true }); }
  });
  k.at(-28.6, 0, 24.9, 0, () => {
    k.slab(0, 0, 0, 4.6, 2.3, 2.8, 'wall', { cut: 0.3 }); k.slab(0, 2.3, 0, 4.9, 0.18, 3.1, 'edge', { cut: 0.34 }); k.slab(0, 2.45, 0, 4.6, 0.06, 2.8, 'roof2', { cut: 0.3, bevel: 0 });
    k.box(2.32, 0, 0.3, 0.05, 1.85, 0.9, 'woodDark'); k.box(2.32, 1.3, -0.8, 0.05, 0.45, 0.6, 'black'); k.slab(-1.2, 2.4, -0.5, 0.6, 1.3, 0.6, 'brick', { cut: 0.12 }); k.cyl(0.9, 2.4, 0.2, 0.42, 0.9, 'drum'); for (const x of [-1.3, 0, 1.3]) k.box(x, 1.55, -1.42, 0.7, 0.35, 0.04, 'black');
  });
  latrines(-23.9, 24.6, 0, 4); latrines(1.7, -22.6, 0, 3); k.slab(-26, 0, 26.6, 0.6, 0.75, 1.3, 'wallPale', { cut: 0.12 }); k.box(-26, 0.76, 26.6, 0.36, 0.03, 1, 'black', { flat: true });
  // The place for the dead: a tin roof beside the plant, nothing written on it. Whoever lies there is covered.
  k.at(-21.1, 0, -19.2, Q, () => {
    for (const x of [-1.5, 1.5]) for (const z of [-0.8, 0.8]) k.box(x, 0, z, 0.14, z < 0 ? 1.9 : 1.6, 0.14, 'rib', { cut: false }); k.box(0, 1.72, 0, 3.4, 0.07, 2, 'patch', { rx: 0.17, cut: false }); k.box(0, 0, -0.85, 3.1, 1.75, 0.06, 'plateDark', { cut: false });
    for (const [x, c] of [[-0.9, 'white'], [0.05, 'sack'], [1, null]]) { k.box(x, 0.32, 0, 0.72, 0.07, 1.6, 'woodDark', { cut: false }); for (const z of [-0.6, 0.6]) k.box(x, 0, z, 0.6, 0.32, 0.07, 'metalDark', { cut: false }); if (c) { k.slab(x, 0.39, 0.02, 0.5, 0.26, 1.3, c, { cut: 0.12, bevel: 0.12 }); k.slab(x, 0.39, -0.62, 0.3, 0.24, 0.3, c, { cut: 0.09, bevel: 0.09 }); } }
  });
  // The channel that drains the square runs past the police to the corner of the grate. There the slabs are stained, and a rag has caught.
  const run = [[-9.5, 9.2], [-9.5, 7.6], [-17, 7.6], [-17, -21.6]], [gx, gz] = SITES.grate; line(run, 0.34, 'drain', 0.014); line(run, 0.3, 'metalDark', 0.02, 1.5);
  for (const [x, z, w, d, a] of [[0.1, 2.4, 1.8, 2.6, 0.1], [-0.3, 3.6, 1.1, 1.5, 0.6], [0.35, 5.2, 0.7, 1.3, -0.3]]) tile(gx + x, gz + z, w, d, 'road', 0.011, a);
  k.box(gx - 0.22, 0.42, gz + 0.42, 0.2, 0.5, 0.05, 'shawl', { rz: 0.25, cut: false }); k.box(gx + 0.42, 0.02, gz + 2, 0.24, 0.1, 0.12, 'coatBrown', { ry: 0.7 });
  // Where the heat pipes pass the gate, under plates that rattle when a wagon crosses them.
  for (const [x, z, w, d] of [[4.1, -22, 0.9, 2.6], [9.5, -20.8, 11.7, 0.9], [14.9, -22, 0.9, 2.6]]) tile(x, z, w, d, 'plateDark', 0.012); for (let i = 0; i < 9; i++) if (i !== 4 && i !== 3) tile(4.6 + i * 1.22, -20.8, 0.06, 0.9, 'black', 0.014); valve(k, 4.1, 0.9, -22.7, 0, 0.8); valve(k, 14.9, 0.9, -22.7, 0, 0.8);
  // Beside the depot: what came in, counted and covered. Food comes from outside, and there is less of it each time.
  const [dx, dz] = SITES.depot; for (const [x, n] of [[-6.5, 2], [-7.5, 3], [-8.5, 1]]) for (let i = 0; i < n; i++) crate(k, dx + x, 0.03 + i * 0.86, dz + 3, 0.86, (i % 2) * 0.12);
  k.box(dx - 7.5, 2.62, dz + 3, 1.1, 0.04, 1.1, 'coatOlive', { cut: false, ry: 0.1 }); for (let i = 0; i < 4; i++) sack(k, dx - 6.6 - (i % 2) * 0.8, 0.02 + Math.floor(i / 2) * 0.3, dz + 4, 0.1 * i);
  // One of the machines, lying where it was taken apart, and the hand tools of whoever is still at it.
  k.at(-14.9, 0, 21.9, 0.3, () => {
    k.slab(0, 0, 0, 1.3, 0.6, 1.8, 'machine', { cut: 0.28 }); k.box(0.1, 0.6, 0.2, 0.7, 0.03, 0.9, 'black', { flat: true }); k.slab(-0.95, 0, 0.5, 0.5, 0.3, 0.8, 'machine2', { cut: 0.14, ry: 0.5 });
    k.rod(0.9, 0.18, -0.5, 0.22, 0.14, 'black', { seg: 8 }); k.pipe([[0.2, 0.6, 0], [0.5, 0.85, 0.2], [0.9, 0.05, 0.5]], 0.035, 'copper'); note(k, -0.2, 0.3, 0.92);
  });
  bench(k, -15, 24, 0, 1.3); k.box(-15.3, 0.49, 24, 0.4, 0.05, 0.08, 'metal', { cut: false, ry: 0.5 }); k.box(-14.8, 0.49, 24, 0.3, 0.06, 0.06, 'rust', { cut: false, ry: -0.3 });
}
// The front of a block, seen while it is closed. Every home has mended its own, so no two blocks look the same.
export function doorsteps(roof, letter, H, D, uz, U) {
  const n = letter.charCodeAt(0) - 65, up = uz + U / 2, f = D / 2 + 0.16, cloth = ['coatBrown', 'shawl', 'coatOlive', 'sack', 'coverallBlue', 'coatGrey', 'white'];
  for (let i = 0; i < 6; i++) {
    const low = i < 3, x = (low ? [-3.3, -0.5, 2.2] : [-3.4, -0.6, 2.1])[i % 3], y = low ? 0 : H + 0.18, z = (low ? D / 2 : up) + 0.13, s = (n * 5 + i * 3) % 7;
    roof.letters(String(n * 6 + i + 1), x, y + 1.52, z, 0.075, 'white');
    if (s !== 4) for (const q of [0, 1]) roof.box(x + 0.72 + q * 0.2, y + 0.05, z + 0.18, 0.12, 0.13, 0.3, s % 2 ? 'black' : 'woodDark', { ry: 0.15 * q, cut: false }); if (s === 1 || s === 5) roof.box(x + 1.12, y + 0.05, z + 0.2, 0.09, 0.09, 0.2, 'coatBrown', { cut: false });
    if (s % 3 === 0) { const X = x + 1.02; roof.pipe([[X, y + 1.95, z - 0.1], [X, y + 1.95, z + 0.24], [X, y + 2.75, z + 0.24]], 0.08, 'rust'); roof.cyl(X, y + 2.75, z + 0.24, 0.13, 0.08, 'metalDark', { seg: 6 }); roof.box(X, y + 1.75, z, 0.4, 0.4, 0.04, 'patch', { cut: false }); }
    if (s === 2) roof.box(x, y + 0.02, z + 0.02, 1.02, 1.95, 0.05, cloth[(n + i) % 7], { cut: false }); if (s === 4) roof.box(x + 0.02, y + 0.3, z, 0.8, 0.7, 0.05, 'patch', { rz: 0.06, cut: false });
    if (s === 6) { roof.cyl(x - 0.72, y, z + 0.25, 0.16, 0.24, 'rust', { seg: 6 }); roof.ball(x - 0.72, y + 0.36, z + 0.25, 0.15, n % 2 ? 'dead' : 'leaf'); }
  }
  if (letter === 'A') { roof.box(0.8, 2.05, f + 0.45, 2.6, 0.06, 1.1, 'rust', { rx: 0.22, cut: false }); for (const x of [-0.4, 2]) roof.box(x, 0, f + 0.9, 0.09, 1.95, 0.09, 'rib', { cut: false }); } // a lean-to
  if (letter === 'B') for (const [x, c] of [[-2.1, 'coatBrown'], [0.8, 'shawl'], [3.2, 'sack']]) roof.box(x, H + 0.12, f, 1, 0.78, 0.05, c, { cut: false }); // blankets over the railing
  if (letter === 'C') { roof.box(-2.1, H + 1, f - 0.1, 2.2, 1.75, 0.05, 'patch', { cut: false }); roof.box(-1.5, H + 1.2, f - 0.05, 0.7, 0.6, 0.05, 'black', { cut: false }); for (let i = 0; i < 4; i++) roof.box(-3.1 + i * 0.68, H + 1, f - 0.06, 0.06, 1.75, 0.05, 'rust', { cut: false }); } // half the gallery closed in with sheet metal: another room
  if (letter === 'D') for (const x of [-1.95, 0.75, 3.45]) for (let i = 0; i < 4; i++) roof.box(x - 0.27 + i * 0.18, 1, f - 0.03, 0.04, 0.85, 0.04, 'metal', { cut: false }); // bars, under the watch post
}
