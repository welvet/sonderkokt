import * as THREE from 'three';
import { Building, Kit } from './kit.js';
import { housing, HOMES, plant, farm, fields, workshop, depot, police, kitchen, clinic, hall, seal, grate, perimeter, streetLamp, letterBox, crate, drum, bench, note } from './buildings.js';
// The whole place. SITES says where each building stands; PLACES says where people can stand, using the place names of the movement page.
// Nothing here decides anything: it is told who is where, and draws it.
const Q = Math.PI / 2, X0 = -21, X1 = 21, Z0 = -16.5, Z1 = 16;
export const SITES = {
  power: [-15.7, -11.4, 0, plant], 'block-C': [-6.3, -12.8, 0, housing, 'C'], gate: [4.1, -16.2, 0, seal], grate: [0.7, -14.3, 0, grate], 'block-D': [14.6, -12.8, 0, housing, 'D'],
  'block-A': [-17.8, -0.6, Q, housing, 'A'], 'block-B': [-17.8, 10.6, Q, housing, 'B'], police: [-9.2, -4.6, 0, police], kitchen: [-0.9, -5, 0, kitchen], depot: [14.6, -4.4, 0, depot],
  workshop: [-8.7, 10.8, 0, workshop], clinic: [-0.8, 10.6, 0, clinic], hall: [5.7, 11.2, 0, hall], farm: [14.6, 4.9, 0, farm], fields: [14.6, 11.9, 0, fields],
};
// Standing spots are [x, z, facing]; facing 0 looks to +z, a quarter turn to +x. door is where a person goes in, links are the neighbours on the way.
const outside = {
  square: { name: 'Square', links: ['queue', 'yard:A', 'yard:B', 'yard:C', 'gate', 'police', 'kitchen', 'workshop', 'clinic', 'hall', 'depot', 'farm', 'fields'], spots: { letterbox: [3.35, 4.3, Q], lamp: [-4.5, 4.6, 0.6], bench: [-1.2, 5.2, 0], cellWindow: [-11.4, -1.0, Math.PI], policeDoor: [-7.4, -0.9, 0.3], pump: [6.6, 1.2, -Q] } },
  queue: { name: 'Bread queue', links: ['square', 'kitchen', 'yard:C'], spots: { first: [-0.8, -1.2, 2.5], second: [-2.1, -0.75, Q], third: [-3.4, -0.55, Q], fourth: [-4.7, -0.45, Q], aside: [-1.9, 1.3, 2.6] } },
  gate: { name: 'The gate', links: ['square', 'grate', 'yard:C', 'yard:D', 'depot'], spots: { crates: [6, -11.6, 0.5], rails: [4.1, -10, Math.PI], box: [7, -13.9, Math.PI] } }, grate: { name: 'The grate', links: ['gate', 'yard:C'], spots: { before: [0.7, -12.4, Math.PI], beside: [-0.2, -12.9, 0.4] } },
  fields: { name: 'Fields', links: ['farm', 'square'], spots: { feeder: [13.35, 13.75, 2.9], rowEnd: [16.7, 11.2, -Q], tank: [18.4, 12.9, Math.PI] } }, plantyard: { name: 'Plant yard', links: ['power', 'yard:C', 'yard:A'], spots: { door: [-17.6, -6.2, 0], valve: [-10.6, -9.6, -Q], corner: [-11.4, -6.4, 0.6] } },
  'yard:A': { name: 'Yard A', links: ['stairs:A', 'square', 'plantyard', 'yard:B', 'police'], spots: { door: [-14.2, 2.6, Q], line: [-13.9, -1.6, Q], bench: [-13.8, 0.6, Q] } }, 'yard:B': { name: 'Yard B', links: ['stairs:B', 'square', 'yard:A', 'workshop'], spots: { door: [-14.4, 13.6, Q], line: [-14.2, 9.5, Q], wall: [-14.3, 6.8, 0.8] } },
  'yard:C': { name: 'Yard C', links: ['stairs:C', 'square', 'plantyard', 'gate', 'grate', 'queue', 'police'], spots: { door: [-9.6, -9.2, 0], line: [-6.3, -9.0, 0.3], corner: [-2.8, -9.1, 0.5] } }, 'yard:D': { name: 'Yard D', links: ['stairs:D', 'gate', 'depot'], spots: { door: [11.3, -9.2, 0], line: [14.6, -9, 0], corner: [18.4, -9.2, -0.5] } },
};
// Inside spots are given in the building's own directions, as [x, z, facing, height].
const inside = {
  farm: ['farm', 'Farm', [0, 3.2], { row: [-1.2, 0.5, 0], lamps: [2.5, 0.5, 0], bench: [0, 2.3, Math.PI] }], workshop: ['workshop', 'Workshop', [-1.9, 3.9], { press: [-1.2, 0.95, Math.PI], lathe: [0.9, -1.8, Math.PI], bench: [1.2, 1.3, Q] }], power: ['power', 'Power plant', [-2.9, 4.8], { turbine: [-1.7, 3.1, Q], panel: [3.2, -0.05, Math.PI], valve: [-2.5, 1.6, -Q] }],
  depot: ['depot', 'Depot', [-2.8, 3.6], { scale: [-1.2, 1.6, Math.PI], desk: [4.4, 1.2, 0], shelves: [-3, -1.7, Math.PI] }], police: ['police', 'Police', [1.8, 3.2], { desk: [1.2, 0.75, 0], door: [1.8, 1.8, 0], shelf: [0.4, -1.4, Math.PI] }], cells: ['police', 'Cells', [-1, 1.2], { front: [-2.3, 0.62, 0.35], back: [-2.3, -1.85, 0.3] }],
  kitchen: ['kitchen', 'Kitchen', [2.9, 0.6], { hatch: [0.9, 1.25, 0], pots: [0.7, -0.5, Math.PI], table: [-1.6, 1.4, Math.PI] }], clinic: ['clinic', 'Clinic', [1.7, 3], { bed: [-0.7, 0.2, Math.PI], cabinet: [2.4, -1.2, Math.PI], desk: [-1.6, 0.6, 0] }], hall: ['hall', 'Hall', [0, 3.2], { table: [0, -2.35, 0], aisle: [0, 0.6, Math.PI], bench: [1.2, 1.1, Math.PI] }],
};
export const PLACES = {};
for (const [id, p] of Object.entries(outside)) PLACES[id] = { ...p, inside: false, building: null };
const local = (site, [x, z, f = 0, y = 0]) => { const [sx, sz, ry] = SITES[site], c = Math.cos(ry), s = Math.sin(ry); return [sx + x * c + z * s, sz - x * s + z * c, f + ry, y]; };
const room = (id, site, name, door, spots, links) => { PLACES[id] = { name, inside: true, building: site, door: local(site, door).slice(0, 2), links, spots: Object.fromEntries(Object.entries(spots).map(([k, v]) => [k, local(site, v)])) }; };
for (const [id, [site, name, door, spots]] of Object.entries(inside)) room(id, site, name, door, spots, id === 'cells' ? ['police'] : Object.keys(outside).filter(o => outside[o].links.includes(id)).concat(id === 'police' ? ['cells'] : []));
['A', 'B', 'C', 'D'].forEach((L, b) => { const homes = HOMES.map((_, i) => 'home:' + (b + 4 * i)); room('stairs:' + L, 'block-' + L, 'Stairs, block ' + L, [5, 1.4], { foot: [5, 1.2, 0], top: [5, -2, Math.PI, 2.7] }, ['yard:' + L, ...homes]);
  HOMES.forEach(([x, y], i) => room(homes[i], 'block-' + L, 'A home in block ' + L, y ? [x - 0.5, -0.1] : [x - 0.4, 2.8], y ? { table: [x + 0.6, -0.8, Math.PI, y], bed: [x, -0.6, 0, y], door: [x - 0.4, -0.2, 0, y] } : { table: [x + 0.25, 0.1, 0, 0], stove: [x + 0.7, -1.5, Math.PI, 0], door: [x - 0.4, 2.1, 0, 0] }, ['stairs:' + L])); });

export function district(look, { fuel = 8, dark = [] } = {}) {
  const group = new THREE.Group(), buildings = {}; for (const [id, [x, z, ry, make, arg]] of Object.entries(SITES)) { const b = make(look, arg ?? (id === 'depot' ? fuel : undefined)).done(x, z, ry); buildings[id] = b; b.on = !dark.includes(id); b.show(); group.add(b.group); }
  const wall = buildings.perimeter = perimeter(look, X0, X1, Z0, Z1, [-0.5, 8.7]).done(); group.add(wall.group);
  // Ground: the slab the district stands on, yards, street, rails.
  const b = buildings.street = new Building('street', 'Street', look), k = b.e, W = X1 - X0 + 1.2, D = Z1 - Z0 + 1.2, cz = (Z0 + Z1) / 2, tile = (x, z, w, d, c, y = 0) => k.box(x, y + (layer += 0.0004), z, w, 0.04, d, c, { flat: true, edge: false }); let layer = 0; // each a hair higher, so that overlapping ones do not flicker
  k.box(0, -0.7, cz, W, 0.7, D, 'ground', { flat: true }); k.box(0, -2.1, cz, W - 0.5, 1.4, D - 0.5, 'earth', { flat: true }); k.box(0, -2.5, cz, W - 1.4, 0.4, D - 1.4, 'earth2', { flat: true });
  for (const [x, z] of [[-12, 1], [2, 1], [14, 1]]) { k.rod(x, -1.3, Z1 + 0.45, 0.45, 0.5, 'metalDark', { along: 'z', seg: 12 }); k.rod(X1 + 0.45, -1.3, x * 0.7, 0.45, 0.5, 'metalDark', { seg: 12 }); }
  tile(4.1, -2.6, 4.4, 25.6, 'road'); tile(-3.2, 2.6, 21, 5.6, 'paving'); tile(-13.1, 4.6, 2.6, 22, 'road'); tile(-3, 14.9, 23, 1.2, 'road'); tile(-6, -8.7, 11.5, 2.2, 'paving'); tile(14, -8.8, 12.6, 1.8, 'paving'); tile(-13.6, -0.6, 2.2, 9.4, 'paving', 0.01); tile(-13.8, 10.6, 2, 9.4, 'paving', 0.01); tile(8.2, 1, 5, 1.8, 'road');
  for (const [x0, x1, z0, z1, s] of [[-13.4, 7, 0, 5, 1.6]]) { for (let x = x0; x <= x1; x += s) tile(x, (z0 + z1) / 2, 0.04, z1 - z0, 'line2', 0.012); for (let z = z0; z <= z1; z += s) tile((x0 + x1) / 2, z, x1 - x0, 0.04, 'line2', 0.012); }
  for (const x of [3.3, 4.9]) k.box(x, 0.04, -8.2, 0.12, 0.1, 13.6, 'metal', { edge: false }); for (let z = -14.6; z < -1.6; z += 0.9) tile(4.1, z, 2.3, 0.3, 'woodDark', 0.02); k.box(4.1, 0.04, -1.35, 2.2, 0.55, 0.25, 'red'); // rails from the seal, and where they end
  // The levy that did not leave: a flat wagon, half loaded.
  k.box(4.1, 0.5, -11.6, 1.9, 0.18, 3, 'wood'); for (const [x, z] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) k.rod(4.1 + x * 0.8, 0.34, -11.6 + z * 0.95, 0.28, 0.12, 'black', { seg: 12 }); crate(k, 3.7, 0.68, -12.4, 0.8); crate(k, 4.5, 0.68, -12.3, 0.7, 0.1); crate(k, 3.8, 1.48, -12.4, 0.6, 0.3); crate(k, 7.3, 0.04, -12.6, 0.8, 0.2); crate(k, 7.4, 0.04, -11.7, 0.7, -0.15);
  // The queue: a painted line, and bowls and stones that hold a place for someone.
  for (let i = 0; i < 9; i++) tile(-1.4 - i * 0.62, -0.1, 0.4, 0.07, 'line', 0.02); for (let i = 0; i < 4; i++) { const x = -4.7 - i * 0.55, z = -0.62 + (i % 2) * 0.12; if (i % 2) k.cyl(x, 0.04, z, 0.13, 0.12, 'metal', { seg: 10, top: 1.4 }); else k.ball(x, 0.12, z, 0.15, 'wallDark', { d: 0, edge: true }); }
  // The square.
  letterBox(k, 4.35, 4.3, -Q); bench(k, -1.2, 4.6, 0, 2); bench(k, -5.6, 4.6, 0, 2); k.cyl(7.4, 0, 1.2, 0.5, 0.35, 'wallDark', { seg: 10 }); k.cyl(7.4, 0.35, 1.2, 0.13, 1.1, 'drum', { seg: 8 }); k.box(7.15, 1.25, 1.2, 0.5, 0.08, 0.08, 'drum'); k.box(7.75, 1.0, 1.2, 0.08, 0.6, 0.08, 'metal', { rz: -0.5, edge: false });
  k.cyl(-9.2, 0, 2.9, 1, 0.35, 'wallDark', { seg: 8 }); k.cyl(-9.2, 0.35, 2.9, 0.85, 0.05, 'soil', { seg: 8, flat: true }); k.cyl(-9.2, 0.3, 2.9, 0.16, 1.6, 'woodDark', { seg: 6, top: 0.7 }); for (const [a, l, t] of [[0.3, 1.3, 0.55], [2.4, 1.2, 0.65], [4.4, 1.4, 0.5], [5.6, 0.9, 0.85]]) k.pipe([[-9.2, 1.75, 2.9], [-9.2 + Math.cos(a) * l * 0.5, 1.75 + l * t, 2.9 + Math.sin(a) * l * 0.5], [-9.2 + Math.cos(a) * l, 2 + l, 2.9 + Math.sin(a) * l]], 0.055, 'woodDark'); // a bare tree
  k.box(-4.3, 0, 6.3, 0.1, 2, 0.1, 'woodDark'); k.box(-2.7, 0, 6.3, 0.1, 2, 0.1, 'woodDark'); // notice board, seen from the square on the other side
  // Yards: washing lines, a bench, a sledge, coal, a chalked game.
  const washing = (x, z, ry, n, cs) => k.at(x, 0, z, ry, () => { for (const s of [-1, 1]) k.box(s * 1.7, 0, 0, 0.09, 1.9, 0.09, 'woodDark', { edge: false }); k.box(0, 1.8, 0, 3.4, 0.03, 0.03, 'black', { edge: false }); for (let i = 0; i < n; i++) k.box(-1.3 + i * 0.62, 1.8 - (i % 2 ? 0.55 : 0.75), 0, 0.46, i % 2 ? 0.55 : 0.75, 0.04, cs[i % cs.length], { flat: true }); });
  washing(-14, -2.6, Q, 4, ['white', 'coatOlive', 'shawl']); washing(-7.8, -8.6, 0, 5, ['white', 'coverallBlue', 'coatGrey']); washing(16.4, -8.6, 0, 3, ['coatBrown', 'white']); bench(k, -14.2, 0.6, Q, 1.5); bench(k, -14.3, 7.2, Q, 1.5); k.box(-3.4, 0.04, -9.1, 1.4, 0.45, 0.9, 'wood'); k.ball(-3.4, 0.45, -9.1, 0.5, 'black', { d: 0, s: [1.2, 0.5, 0.8] });
  for (let i = 0; i < 4; i++) tile(-13.6 + (i % 2) * 0.1, 11.6 + i * 0.55, 0.5, 0.45, 'line', 0.022); k.box(12, 0.1, -9.4, 0.6, 0.12, 1.2, 'red', { ry: 0.5 }); for (const s of [-0.2, 0.2]) k.box(12 + s, 0.04, -9.4, 0.06, 0.08, 1.4, 'woodDark', { ry: 0.5, edge: false });
  drum(k, -11.2, 0, -7.7); drum(k, -10.4, 0, -7.9, 'rust'); for (let i = 0; i < 3; i++) k.rod(-19 + i * 0.3, 0.2 + (i % 2) * 0.3, -5.9, 0.16, 2, 'copper', { seg: 8 });
  // Frost where nobody walks.
  for (const [x, z, r] of [[-19.6, -6, 1], [-11.8, 15.2, 1.3], [1.6, 14.9, 0.9], [8.6, 14.4, 1.4], [19.9, 0.2, 1.1], [8.4, -6.2, 1.2], [-3.9, -14.9, 0.8], [10, -10.6, 0.9], [-14.8, 5.1, 0.8], [7.8, 7.2, 1]]) k.cyl(x, 0.03, z, r, 0.03, 'frost', { seg: 7, flat: true, edge: false, squash: 0.7 });
  for (const [x, z, on] of [[-5.6, 1.9, 1], [2.2, -8.9, 1], [2.1, 6.6, 1], [-12.2, 6, 1], [8.7, -13, 1], [9.3, -9.6, 0], [8, 9.4, 1], [-12.6, -8, 1]]) streetLamp(b, x, z, !!on); b.done(); group.add(b.group);
  return { group, buildings, pools: b.pools, size: { x0: X0, x1: X1, z0: Z0, z1: Z1 } };
}
