import { SITES, AREAS, BENCHES, LETTERS, PUMP, FEEDER, QUEUE } from '../art/layout.js';
import { BLOCKS } from '../src/map.js';
// Where people stand, sit and lie in each place. Positions belong to the building, so a building that moves takes them along.
// A spot is { x, y, z, ry, pose, room, via }: via are the steps from the last free ground to the spot, with their heights.
const Q = Math.PI / 2, P = Math.PI, UP = 2.72, FLOOR = 0.08;
const INSIDE = { // [x, z, turn, pose, seat height or bed height]; without a pose the person does what the hour asks for
  farm: { work: [[-4, -1.2, P], [-1.2, -1.2, P], [1.7, -1.2, P], [-2.6, -1.2, 0], [0.3, -1.2, 0], [2.9, -1.2, 0], [-3.4, 0.7, P], [-0.6, 0.7, P], [2.2, 0.7, P], [-2, 0.7, 0], [2.9, 0.75, 0], [-4.4, 0.7, 0], [4.6, -0.4, -Q], [4.7, -1.6, -Q]] },
  power: { work: [[3, 0, P], [-0.4, 3.35, P], [-2.3, -0.2, -Q], [1.5, 3.35, P], [-2.3, 1.4, -Q], [0.4, 1.3, 0], [2, 1.3, P], [3.4, 2.2, -Q]] },
  workshop: { work: [[-1.2, 0.75, P], [0.9, -1.85, P], [2.6, -0.6, 0], [2.6, 1.3, 0], [-2.7, -0.4, Q], [2.3, 1.25, P], [0.35, -0.5, -Q], [-0.2, -1.8, P], [1.1, 2.3, Q], [2.6, 3.05, P], [2, -1.8, P]] },
  depot: { work: [[-3.2, -1.6, P], [-1.2, 1.35, P], [1, -0.4, Q], [-0.3, -1.6, P], [4.4, 2.65, P], [2.6, -1.7, P], [-4.1, 0.8, Q], [0.6, 1.5, P]], guard: [[-1.9, 3.9, 0], [2.2, 3.4, 0]] },
  police: { work: [[1.2, -1.1, 0, 'sit', 0.48], [-0.5, 0.9, -Q], [0.2, -1.5, 0], [2.2, 1.6, P], [0.4, 1.9, 0]], guard: [[0.9, 3.35, 0], [2.75, 3.35, 0], [-0.5, -1, -Q]], questioned: [[1.2, 0.5, P], [2.75, 0.4, -Q, 'sit', 0.48]] },
  kitchen: { work: [[0.9, 1.4, 0], [0.3, -0.5, P], [1.5, -0.5, P], [-1.6, 1.45, P], [-0.55, 0.5, -Q], [2.2, 0.4, -Q]] },
  clinic: { work: [[-2.3, -0.05, P], [0.9, -0.05, P], [-1.6, 0.55, 0, 'sit', 0.48], [2.3, -1.3, P], [-0.7, -0.05, P]], bed: [[-2.3, -1.2, 0, 'lie', 0.46], [-0.7, -1.2, 0, 'lie', 0.46], [0.9, -1.2, 0, 'lie', 0.46]], seat: [[-1.6, 0.55, 0, 'sit', 0.48]] },
  hall: { speak: [[-1.35, -1.9, 0, null, 0.22]], seat: [0, 1, 2, 3].flatMap(r => [-1.6, -0.75, 0.75, 1.6, -1.15, 1.15].map(x => [x, -0.36 + r * 0.75, P, 'sit', 0.48])) },
};
const HOME = [ // the six flats: beds, seats and floor. Upper ones have no ground to walk on, so everything there is listed.
  { bed: [[-3.9, -1.3], [-3.5, -1.3], [-2.2, -0.75], [-2.55, -0.75]], seat: [[-3.05, 0.95, Q], [-2.3, 0.05, 0], [-2.3, 1.85, P], [-3.25, -1, Q]] },
  { bed: [[-1.05, -1.3], [0.15, -1.3], [-0.65, -1.3], [0.55, -1.3], [1.05, -0.8]], seat: [[0.1, 0.1, 0]] },
  { bed: [[3.9, -1.3], [3.5, -1.3], [2.3, -0.8], [2.65, -0.8]], seat: [[2.8, 1.6, P]] },
  { bed: [[-3.9, -1.35], [-3.5, -1.35], [-2.75, -1], [-2.4, -1]], seat: [[-1.8, -0.6, -Q]], stand: [[-3, -0.2, 0], [-2.3, -0.2, -0.6], [-3.6, -0.15, 0.6], [-1.75, -1.4, -Q]] },
  { bed: [[-1, -1.35], [-0.6, -1.35], [0.05, -0.95]], seat: [[0.6, -1.1, P]], stand: [[-0.2, -0.2, 0], [0.7, -0.3, -0.5], [1.15, -1.5, -Q], [-0.9, -0.15, 0.6]] },
  { bed: [[3.9, -1.35], [3.5, -1.35], [2.4, -1.35], [2, -1.35]], seat: [[2.2, -0.45, 0]], stand: [[3, -0.15, 0], [2.95, -1, 0], [3.7, -0.2, -0.5], [1.75, -0.2, 0.5]] },
];
const HOMES = [[-2.9], [0], [2.9], [-2.9], [0], [2.9]]; // the middle of each flat
export const HOME_DOOR = [[-3.3, 2.6], [-0.5, 2.6], [2.2, 2.6], [-3.4, 0.1], [-0.6, 0.1], [2.1, 0.1]], homeAt = h => ['block-' + BLOCKS[h % 4], Math.floor(h / 4)];
export const buildingOf = place => { const [k, v] = place.split(':'); return k === 'home' ? homeAt(+v)[0] : k === 'cells' ? 'police' : k === 'stairs' ? null : SITES[k] && INSIDE[k] ? k : null; };
export function makeSpots(ground) {
  const cache = {}, out = (id, x, z, ry = 0) => { const [sx, sz, r] = SITES[id], c = Math.cos(r), s = Math.sin(r); return [sx + x * c + z * s, sz - x * s + z * c, ry + r]; };
  const spot = (id, [x, z, ry = 0, pose = null, up = 0], room, extra) => { const [wx, wz, wr] = id ? out(id, x, z, ry) : [x, z, ry], s = { x: wx, z: wz, y: id ? FLOOR : 0.05, ry: wr, pose, up, room, via: [], ...extra }; if (pose === null && up) s.y = up; if (pose === null && !up && !extra?.exact) [s.x, s.z] = ground.settle(s.x, s.z, s.y); s.access = ground.near(wx, wz); return s; };
  // From the ground in front of the stairs to a flat upstairs. When the block is closed one sees people on the gallery.
  const climb = (id, i) => { const g = (x, z, y) => { const [a, b] = out(id, x, z); return { x: a, z: b, y }; }, dx = HOME_DOOR[i][0]; return [g(5.15, 1.05, 0.06), g(5.15, -1.75, 2.6), g(5, -2.05, 2.7), g(4.56, -2, 2.7), g(4.56, 0.7, 2.7), g(dx, 0.7, 2.7)]; };
  const foot = id => { const [x, z] = out(id, 5.02, 1.55); return ground.near(x, z, 0); };
  function make(place) {
    const [kind, v] = place.split(':'), L = { work: [], seat: [], bed: [], guard: [], stand: [] };
    if (kind === 'home') { const [id, i] = homeAt(+v), H = HOME[i], low = i < 3, room = place, rest = low ? {} : { access: foot(id) }, add = (k, a) => { const s = spot(id, a, room, low ? {} : { y: UP }); if (low) s.access = ground.near(s.x, s.z, undefined, (x, z) => { const [ox, oz, r] = SITES[id], lx = (x - ox) * Math.cos(r) - (z - oz) * Math.sin(r); return Math.abs(lx - HOMES[i][0]) < 1.4; }) ?? s.access; else { s.access = rest.access; s.via = [...climb(id, i), (() => { const [x, z] = out(id, HOME_DOOR[i][0], -0.15); return { x, z, y: UP }; })()]; } L[k].push(s); };
      for (const [x, z] of H.bed) add('bed', [x, z, 0, 'lie', 0.44]); for (const [x, z, r] of H.seat) add('seat', [x, z, r, 'sit', 0.48]);
      if (low) { const a = out(id, HOME_DOOR[i][0] - 0.1 + (i - 1) * 0 - 1.2, -1.9), b = out(id, HOME_DOOR[i][0] + 1.35, 2.2); for (const [x, z] of ground.scatter([Math.min(a[0], b[0]), Math.min(a[1], b[1]), Math.max(a[0], b[0]), Math.max(a[1], b[1])], 0.62, id, +v)) { const q = spot(null, [x, z, SITES[id][2]], room, { y: FLOOR }); if (Math.hypot(x - out(id, ...HOME_DOOR[i])[0], z - out(id, ...HOME_DOOR[i])[1]) > 0.75) L.stand.push(q); } } else for (const a of H.stand) add('stand', a);
      // A full home: every other place where a body has room, for whoever finds none of the above.
      const cx = HOMES[i][0]; for (let x = cx - 1.2; x <= cx + 1.21; x += 0.4) for (let z = -2.3; z <= (low ? 2.3 : -0.1); z += 0.4) { const [wx, wz] = out(id, x, z); if (!ground.room(wx, wz, low ? FLOOR : UP, 0.2) || Math.hypot(x - HOME_DOOR[i][0], z - HOME_DOOR[i][1]) < 0.5) continue; add('stand', [x, z, i * 2.4 + x * 3]); (L.tight ??= []).push(L.stand.pop()); }
      return L; }
    if (kind === 'cells') { const b = [[-2.75, -1.95, 0, 'sit', 0.56], [-2.75, 0.5, 0, 'sit', 0.56], [-2, -1.95, 0, 'sit', 0.56], [-2, 0.5, 0, 'sit', 0.56], [-1.4, -0.9, Q], [-1.4, 1.7, Q], [-2.3, -0.7, P], [-2.4, 1.6, 0], [-1.5, -1.7, 0], [-1.45, 0.8, Q], [-2.85, -1.1, Q], [-2.9, 2.1, Q]];
      for (const a of b) { const s = spot('police', a, null), c = out('police', -0.55, Math.sign(a[1]) * Math.max(0.5, Math.min(2, Math.abs(a[1])))); s.access = ground.near(c[0], c[1]); L.seat.push(s); } L.bed = L.work = L.stand = L.seat; L.guard.push(spot('police', [-0.45, -1, -Q]), spot('police', [-0.45, 1.2, -Q])); return L; }
    if (INSIDE[kind]) { for (const [k, list] of Object.entries(INSIDE[kind])) L[k] = list.map(a => spot(kind, a, null)); const r = ground.rects[kind], pad = 0.35; L.stand = ground.scatter([r[0] + pad, r[1] + pad, r[2] - pad, r[3] - pad], 0.72, kind, kind.length, 24).map(([x, z], i) => spot(null, [x, z, i * 2.4], null, { y: FLOOR })); const [dx, dz] = { farm: [0, 3.9], power: [2.2, 5], workshop: [1, 4.5], depot: [-0.9, 4], kitchen: [3.6, 2.6], clinic: [2.6, 3.8], hall: [1.6, 3.7], police: [0, 3.6] }[kind], c = out(kind, dx, dz); L.front = ground.scatter([c[0] - 1.8, c[1] - 0.6, c[0] + 1.8, c[1] + 1.3], 0.75, null, 5, 14).map(([x, z]) => spot(null, [x, z, SITES[kind][2] + (x - c[0]) * -0.3])); return L; }
    if (kind === 'stairs') { const [x, z, r] = out('block-' + v, 4.6, 1.7); L.stand = ground.scatter([x - 1, z - 0.9, x + 1, z + 0.9], 0.6, null, 3).map(a => spot(null, [...a, r])); return L; }
    const r = AREAS[place] || AREAS[kind]; L.stand = ground.scatter(r, kind === 'square' ? 1.5 : 0.95, null, place.length * 7).map(([x, z], i) => spot(null, [x, z, i * 2.4])); L.work = L.stand;
    if (kind === 'square') L.seat = BENCHES.flatMap(([x, z]) => [-0.5, 0.5].map(d => spot(null, [x + d, z - 0.08, P, 'sit', 0.48]))); if (kind === 'fields') L.work = [spot(null, FEEDER), ...ground.scatter(r, 0.9, null, 9, 12).map(([x, z], i) => spot(null, [x, z, i % 2 ? P : 0]))];
    if (kind.startsWith('yard')) { if (v < 'C') L.seat = [1.55, 2.25].map(x => { const [a, b, r] = out('block-' + v, x, 4.68); return spot(null, [a, b, r, 'sit', 0.48]); }); } return L;
  }
  const pump = [spot(null, PUMP), ...ground.scatter([PUMP[0] - 2.6, PUMP[1] - 0.2, PUMP[0] - 0.7, PUMP[1] + 1.8], 0.7, null, 2, 8).map(([x, z]) => spot(null, [x, z, Q]))];
  const at = (id, x, z, ry) => spot(id, [x, z, ry]);
  return { of: p => cache[p] ??= make(p), pump, letters: spot(null, LETTERS), at, free: (x, z, ry) => spot(null, [x, z, ry]), out, climb, foot,
    // In front of the door of a flat: two places for whoever knocks, one for whoever comes out.
    door(h) { const [id, i] = homeAt(h), [x, z] = HOME_DOOR[i], low = i < 3, put = (dx, dz, ry) => { const s = spot(id, [x + dx, z + dz, ry], null, low ? {} : { y: 2.7 }); if (!low) { s.access = foot(id); s.via = climb(id, i); } return s; }; return { id, index: i, knock: low ? put(0.05, 0.62, P) : put(0, 0.42, P), second: low ? put(0.85, 0.95, P - 0.4) : put(0.75, 0.55, P - 0.5), out: low ? put(-0.1, 0.75, 0) : put(-0.5, 0.5, 0), watch: low ? [put(-0.15, 0.12, 0), put(0.25, 0.2, 0)] : [put(-0.12, 0.1, 0), put(0.2, 0.14, 0)] }; } };
}
// The bread queue as a line of points.
const LEG = QUEUE.slice(1).map((p, i) => Math.hypot(p[0] - QUEUE[i][0], p[1] - QUEUE[i][1])); export const queueLength = LEG.reduce((a, b) => a + b);
export function queueAt(d) { let i = 0; d = Math.max(0, Math.min(queueLength - 0.01, d)); while (d > LEG[i]) d -= LEG[i++]; const [a, b] = [QUEUE[i], QUEUE[i + 1]], f = d / LEG[i]; return { x: a[0] + (b[0] - a[0]) * f, z: a[1] + (b[1] - a[1]) * f, ry: Math.atan2(a[0] - b[0], a[1] - b[1]) }; }
