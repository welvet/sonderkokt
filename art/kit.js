import * as THREE from 'three';
import { patch } from './light.js';
// The box of bricks. A Kit collects simple shapes and turns them into very few meshes, so that a whole building costs a handful of draw calls.
const cache = {}, geo = (k, make) => cache[k] ??= make();
const mats = {};
export const material = (look, kind) => mats[look.id + kind] ??= kind === 'glow' ? new THREE.MeshBasicMaterial({ vertexColors: true, toneMapped: false })
  : kind === 'glass' ? new THREE.MeshLambertMaterial({ vertexColors: true, transparent: true, opacity: 0.32, depthWrite: false, side: THREE.DoubleSide })
  : patch(new THREE.MeshLambertMaterial({ vertexColors: true, flatShading: true }));
// A block with cut corners: eight-sided from above, narrower at the top if tw or td are below 1, its upper edge cut by b. Nothing in this place is round.
function block(w, h, d, c, b, tw, td) {
  const rings = [[-h / 2, 1, 1, 0], ...(b ? [[h / 2 - b, 1 + (tw - 1) * (1 - b / h), 1 + (td - 1) * (1 - b / h), 0]] : []), [h / 2, tw, td, b]], pos = [], idx = [];
  for (const [y, fx, fz, inset] of rings) { const x = w / 2 * fx - inset, z = d / 2 * fz - inset, k = Math.min(c, x * 0.9, z * 0.9); for (const [a, e] of [[x - k, z], [x, z - k], [x, -z + k], [x - k, -z], [-x + k, -z], [-x, -z + k], [-x, z - k], [-x + k, z]]) pos.push(a, y, e); }
  for (let r = 0; r < rings.length - 1; r++) for (let i = 0; i < 8; i++) { const a = r * 8 + i, n = r * 8 + (i + 1) % 8; idx.push(a, n, n + 8, a, n + 8, a + 8); }
  const t = (rings.length - 1) * 8; for (let i = 1; i < 7; i++) idx.push(t, t + i, t + i + 1, 0, i + 1, i); const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals(); return g;
}

// Two faces in one plane flicker. Of two shapes that end in the same plane and overlap there, the later one grows by a hair, so that what
// was put on top stays on top. Only upright shapes: whoever tilts one has to keep the distance by hand (node play/measure.mjs faces).
export const HAIR = 0.004;
function apart(parts) {
  const cells = new Map(), box = new THREE.Box3(), size = new THREE.Vector3(), pivot = new THREE.Matrix4(), out = parts.filter(p => p.g.type !== 'IcosahedronGeometry' && p.g.type !== 'TorusGeometry').sort((a, b) => a.n - b.n);
  for (const p of out) {
    const E = p.m.elements, along = i => [0, 1, 2].filter(j => Math.abs(E[i * 4 + j]) > 1e-6), up = along(1).join() === '1' && !along(0).includes(1) && !along(2).includes(1), square = [0, 1, 2].every(i => along(i).length === 1); if (!up && !square) continue;
    if (!p.g.boundingBox) p.g.computeBoundingBox(); box.copy(p.g.boundingBox).applyMatrix4(p.m); const lo = box.min.toArray(), hi = box.max.toArray();
    for (const [axis, side] of square ? [[1, 1], [0, 1], [0, -1], [2, 1], [2, -1]] : [[1, 1]]) {
      const [a, b] = [0, 1, 2].filter(i => i !== axis), key = v => `${axis}${side}${Math.floor(v / 0.05)}`; let v = side > 0 ? hi[axis] : lo[axis]; const was = v;
      const near = () => [-0.05, 0, 0.05].flatMap(d => cells.get(key(v + d)) || []).find(q => (Math.abs(q.v - v) < HAIR * 0.95 || (side * (was - q.was) > (p.flat && axis === 1 ? -1e-6 : 1e-4) && side * (v - q.v) < HAIR * 0.95)) && q.lo[a] < hi[a] - 1e-3 && q.hi[a] > lo[a] + 1e-3 && q.lo[b] < hi[b] - 1e-3 && q.hi[b] > lo[b] + 1e-3);
      for (let q = near(), i = 0; q && i < 60; q = near(), i++) v = q.v + side * HAIR;
      if (v !== was) { const fix = side > 0 ? lo[axis] : hi[axis], k = (v - fix) / (was - fix), t = [0, 0, 0], sc = [1, 1, 1]; t[axis] = fix * (1 - k); sc[axis] = k; p.m = pivot.makeScale(...sc).setPosition(...t).clone().multiply(p.m); if (side > 0) hi[axis] = v; else lo[axis] = v; }
      const c = key(v); if (!cells.has(c)) cells.set(c, []); cells.get(c).push({ v, was, lo, hi });
    }
  }
}

export class Kit {
  constructor(look) { this.look = look; this.parts = { solid: [], glow: [], glass: [] }; this.m = new THREE.Matrix4(); this.n = 0; }
  // Everything added inside fn is moved to x,y,z and turned by ry.
  at(x, y, z, ry, fn) { const old = this.m; this.m = old.clone().multiply(new THREE.Matrix4().compose(new THREE.Vector3(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(0, ry, 0)), new THREE.Vector3(1, 1, 1))); fn(this); this.m = old; return this; }
  add(g, color, x, y, z, o = {}) {
    const m = new THREE.Matrix4().compose(new THREE.Vector3(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(o.rx || 0, o.ry || 0, o.rz || 0)), new THREE.Vector3(...(o.s || [1, 1, 1])));
    this.parts[o.kind || 'solid'].push({ g, m: this.m.clone().multiply(m), color: this.look.c[color] || color, flat: o.flat, edge: o.edge !== false, n: this.n++ }); return this;
  }
  // y is the underside of the shape for box, cyl and cone, and the centre for ball and ring.
  box(x, y, z, w, h, d, color, o = {}) { const s = Math.min(w, h, d); if (o.cut !== false && !o.flat && !o.kind && (o.cut || s >= 0.28)) return this.slab(x, y, z, w, h, d, color, { ...o, cut: o.cut || Math.min(0.13, s * 0.17) }); return this.add(geo('box', () => new THREE.BoxGeometry(1, 1, 1)), color, x, y + h / 2, z, { ...o, s: [w, h, d] }); }
  // cut: how much of each upright edge goes, bevel: of the upper edge, top: [w, d] size of the top as a share of the foot.
  slab(x, y, z, w, h, d, color, o = {}) { const c = o.cut ?? 0.12, b = o.bevel ?? Math.min(c, h * 0.4), [tw, td] = o.top || [1, 1], f = v => v.toFixed(2); return this.add(geo(`block${[w, h, d, c, b, tw, td].map(f)}`, () => block(w, h, d, c, b, tw, td)), color, x, y + h / 2, z, { ...o, s: undefined }); }
  cyl(x, y, z, r, h, color, o = {}) { const seg = Math.min(8, o.seg || 8), top = o.top ?? 1; return this.add(geo(`cyl${seg},${top},${o.open || 0}`, () => new THREE.CylinderGeometry(top, 1, 1, seg, 1, !!o.open)), color, x, y + (o.mid ? 0 : h / 2), z, { ...o, s: [r, h, r * (o.squash || 1)] }); }
  rod(x, y, z, r, len, color, o = {}) { return this.cyl(x, y, z, r, len, color, { mid: true, ...o, rz: o.along === 'z' ? 0 : Math.PI / 2, rx: o.along === 'z' ? Math.PI / 2 : 0 }); }
  ball(x, y, z, r, color, o = {}) { return this.add(geo('lump', () => new THREE.IcosahedronGeometry(1, 0)), color, x, y, z, { ...o, s: o.s ? o.s.map(v => v * r) : [r, r, r], edge: false }); }
  ring(x, y, z, r, tube, color, o = {}) { return this.add(geo(`ring${(tube / r).toFixed(3)},${o.seg || 8}`, () => new THREE.TorusGeometry(1, tube / r, 4, o.seg || 8)), color, x, y, z, { ...o, s: [r, r, r], edge: false }); }
  lathe(x, y, z, key, points, color, o = {}) { return this.add(geo(key, () => new THREE.LatheGeometry(points.map(p => new THREE.Vector2(...p)), o.seg || 16)), color, x, y, z, { ...o, edge: false }); }
  // A pipe through corner points, with a joint at each one.
  pipe(points, r, color) { for (let i = 1; i < points.length; i++) { const [a, b] = [points[i - 1], points[i]].map(p => new THREE.Vector3(...p)), d = b.clone().sub(a), q = new THREE.Euler().setFromQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.clone().normalize())), c = a.clone().add(b).multiplyScalar(0.5);
    this.add(geo('cyl6,1,0', () => new THREE.CylinderGeometry(1, 1, 1, 6)), color, c.x, c.y, c.z, { rx: q.x, ry: q.y, rz: q.z, s: [r, d.length(), r], edge: false }); if (i < points.length - 1) this.ball(b.x, b.y, b.z, r * 1.35, color); } return this; }
  // Letters built from small blocks, facing +z.
  letters(text, x, y, z, size, color) { [...text].forEach((ch, i) => (FONT[ch] || []).forEach((row, j) => [...row].forEach((on, k) => { if (on !== ' ') this.box(x + (i - (text.length - 1) / 2) * size * 4.2 + (k - 1) * size, y + (4 - j) * size, z, size * 1.02, size * 1.02, size * 0.5, color, { edge: false }); }))); return this; }
  build() {
    apart([...this.parts.solid, ...this.parts.glow]);
    const group = new THREE.Group(); group.userData.parts = this.parts; const shade = this.look.shade, v = new THREE.Vector3(), nm = new THREE.Vector3(), col = new THREE.Color();
    for (const [kind, parts] of Object.entries(this.parts)) { if (!parts.length) continue;
      const pos = [], nor = [], color = [], index = [];
      for (const { g, m, color: c, flat, n } of parts) {
        const base = pos.length / 3, P = g.attributes.position, N = g.attributes.normal; col.set(c);
        if (kind === 'solid' && !flat) col.multiplyScalar(1 + this.look.vary * (((n * 0.618) % 1) * 2 - 1));
        const nmat = m.clone().invert().transpose();
        for (let i = 0; i < P.count; i++) { v.fromBufferAttribute(P, i).applyMatrix4(m); pos.push(v.x, v.y, v.z); nm.fromBufferAttribute(N, i).transformDirection(nmat); nor.push(nm.x, nm.y, nm.z);
          const k = kind !== 'solid' || flat ? 1 : shade + (1 - shade) * Math.min(1, Math.max(0, v.y / 2.2)); color.push(col.r * k, col.g * k, col.b * k); } // darker near the floor: cheap contact shadow
        if (g.index) for (let i = 0; i < g.index.count; i++) index.push(base + g.index.getX(i)); else for (let i = 0; i < P.count; i++) index.push(base + i);
      }
      const b = new THREE.BufferGeometry(); b.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); b.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)); b.setAttribute('color', new THREE.Float32BufferAttribute(color, 3)); b.setIndex(index);
      const mesh = new THREE.Mesh(b, material(this.look, kind)); mesh.castShadow = kind === 'solid'; mesh.receiveShadow = kind === 'solid'; group.add(mesh);
    }
    return group;
  }
}
// Joins the meshes of several groups into one mesh per material, so that a closed building costs two or three draw calls.
export function fuse(look, groups, matrix) {
  const by = {}; for (const g of groups) g.traverse(o => { if (o.isMesh) (by[o.material.uuid] ??= { mat: o.material, list: [] }).list.push(o.geometry); });
  const out = {}; for (const { mat, list } of Object.values(by)) { const kind = mat === material(look, 'glow') ? 'glow' : mat === material(look, 'glass') ? 'glass' : 'solid', b = new THREE.BufferGeometry(), index = []; let base = 0;
    for (const n of ['position', 'normal', 'color']) { const all = new Float32Array(list.reduce((s, g) => s + g.attributes[n].array.length, 0)); let i = 0; for (const g of list) { all.set(g.attributes[n].array, i); i += g.attributes[n].array.length; } b.setAttribute(n, new THREE.BufferAttribute(all, 3)); }
    for (const g of list) { for (const i of g.index.array) index.push(base + i); base += g.attributes.position.count; } b.setIndex(index); if (matrix) b.applyMatrix4(matrix); const m = out[kind] = new THREE.Mesh(b, mat); m.castShadow = m.receiveShadow = kind === 'solid'; }
  return out;
}
const FONT = { A: ['###', '# #', '###', '# #', '# #'], B: ['## ', '# #', '## ', '# #', '## '], C: ['###', '#  ', '#  ', '#  ', '###'], D: ['## ', '# #', '# #', '# #', '## '], 0: ['###', '# #', '# #', '# #', '###'], 1: [' # ', '## ', ' # ', ' # ', '###'], 2: ['###', '  #', '###', '#  ', '###'], 3: ['###', '  #', '###', '  #', '###'], 4: ['# #', '# #', '###', '  #', '  #'], 5: ['###', '#  ', '###', '  #', '###'], 6: ['###', '#  ', '###', '# #', '###'], 7: ['###', '  #', '  #', '  #', '  #'], 8: ['###', '# #', '###', '# #', '###'], 9: ['###', '# #', '###', '  #', '###'] };

// A building. It stands closed, roof on. Opened, the roof goes and the walls between the camera and the rooms drop to a low edge.
//   k   the inside, seen only when open        roof  seen only when closed
//   e   the outside that always stays          sky   what stays on top of a far wall is given to wall() as top
export class Building {
  constructor(id, name, look) { this.id = id; this.name = name; this.look = look; for (const x of ['k', 'e', 'roof', 'lit', 'dark', 'elit', 'edark', 'rlit', 'rdark']) this[x] = new Kit(look); this.walls = []; this.blocks = []; this.doors = []; this.lights = []; this.group = new THREE.Group(); this.open = false; this.on = true; }
  // A lamp: bright when the power is on, a dull bulb when it is off. where is '' inside, 'e' outside, 'r' on the roof.
  lamp(x, y, z, r, color = 'lampOn', where = '') { this[where + 'lit'].ball(x, y, z, r, color, { kind: 'glow' }); this[where + 'dark'].ball(x, y, z, r, 'lampOff'); return this; }
  screen(x, y, z, w, h, d, color, where = '') { this[where + 'lit'].box(x, y, z, w, h, d, color, { kind: 'glow' }); this[where + 'dark'].box(x, y, z, w, h, d, 'lampOff'); return this; }
  // Light inside, used only while the building is open.
  light(x, y, z, kind = 'lamp', power = 1, reach = 8) { const l = this.look[kind]; if (l) this.lights.push([x, y, z, l[0], l[1] * power, reach]); return this; }
  // One wall. side is N, E, S or W; holes are { x, w, from, to } along the wall, seen from outside. A hole from the floor is a door
  // (ajar: true leaves it standing open); any other is a window (lit: false for a dark one, bars, frame).
  // Walls to the sides stand a hair higher, so that nothing flickers where two meet at a corner.
  wall(side, { x = 0, z = 0, y = 0, len, h, out = 'wall', inn = 'innerGrey', holes = [], low = 0.4, t = 0.22, top, ribs = true, base = 'wallDark', door = 'woodDark', trim = 'trim' }) {
    const ry = { S: 0, E: Math.PI / 2, N: Math.PI, W: -Math.PI / 2 }[side], kit = fn => { const k = new Kit(this.look); k.at(x, y + ('EW'.includes(side) ? 0.014 : 0), z, ry, () => fn(k)); return k.build(); }, make = H => kit(k => {
      const cuts = [...holes].sort((a, b) => a.x - b.x); let at = -len / 2;
      const run = (a, b, y0, y1) => { if (b - a < 0.01 || y1 - y0 < 0.01) return; const w = b - a, c = (a + b) / 2; k.box(c, y0, t * 0.2, w, y1 - y0, t * 0.6, out); k.box(c, y0, -t * 0.3, w, y1 - y0, t * 0.4, inn); if (y0 === 0 && base) k.box(c, 0, t * 0.5, w, Math.min(y1, 0.32), 0.07, base, { edge: false }); if (y1 >= H - 0.01) k.box(c, y1, 0, w, 0.05, t + 0.02, 'cap', { flat: true, edge: false }); };
      for (const o of cuts) { const f = o.from || 0; run(at, o.x - o.w / 2, 0, H); run(o.x - o.w / 2, o.x + o.w / 2, 0, Math.min(H, f)); if (H > o.to) { run(o.x - o.w / 2, o.x + o.w / 2, o.to, H); k.box(o.x, o.to, t * 0.5, o.w + 0.2, 0.1, 0.12, trim, { edge: false }); if (f) k.box(o.x, f - 0.1, t * 0.5, o.w + 0.24, 0.1, 0.18, trim, { edge: false }); else for (const s of [-1, 1]) k.box(o.x + s * (o.w / 2 + 0.05), 0, t * 0.5, 0.1, o.to, 0.12, trim, { edge: false }); } at = o.x + o.w / 2; }
      run(at, len / 2, 0, H); if (H !== h) return; if (top) top(k); if (!ribs) return;
      // Ribs between the openings, a beam along the top with bolts, and hoods over the windows. They drop away with the wall.
      const free = [-len / 2 - 0.2, ...cuts.flatMap(o => [o.x - o.w / 2, o.x + o.w / 2]), len / 2 + 0.2]; for (let i = 0; i < free.length; i += 2) { const gap = free[i + 1] - free[i], n = gap > 3.4 ? 2 : gap > 0.55 ? 1 : 0; for (let j = 0; j < n; j++) { const c = i === 0 && n === 1 ? -len / 2 + 0.16 : i === free.length - 2 && n === 1 ? len / 2 - 0.16 : free[i] + gap * (j + 1) / (n + 1); k.slab(c, 0, t * 0.5 + 0.09, 0.3, H, 0.32, ribs === true ? 'rib' : ribs, { cut: 0.09, bevel: 0, top: [0.8, 0.7] }); } }
      k.slab(0, H - 0.34, t * 0.5 + 0.06, len, 0.34, 0.2, 'wallDark', { cut: 0.05 }); for (let i = 0; i < len / 0.8 - 1; i++) k.box(-len / 2 + 0.5 + i * 0.8, H - 0.22, t * 0.5 + 0.17, 0.09, 0.09, 0.05, 'metal', { cut: false });
      for (const o of cuts) if (o.from && o.hood !== false) k.box(o.x, o.to + 0.06, t * 0.5 + 0.14, o.w + 0.24, 0.07, 0.3, 'plateDark', { rx: 0.35 }); });
    const pane = (k, glass, glow) => { for (const o of holes) { const f = o.from || 0, hh = o.to - f; if (!f) { if (glass || o.gap) continue; const a = o.ajar ? 0.95 : 0; if (o.ajar) k.box(o.x, 0, -0.02, o.w, o.to, 0.04, glow ? 'flame' : 'cap', glow ? { kind: 'glow' } : { flat: true }); const n = o.w > 1.3 ? 2 : 1, w = o.w / n; for (let i = 0; i < n; i++) { const s = i ? 1 : -1; k.at(o.x + s * o.w / 2, 0, 0.03, -s * a * (n > 1 || !i ? 1 : 0), () => { k.box(-s * w / 2, 0, 0, w - 0.04, o.to, 0.08, o.color || door); k.box(-s * w * 0.85, o.to * 0.48, 0.07, 0.06, 0.12, 0.06, 'tape', { edge: false }); }); } continue; }
        if (glass) k.box(o.x, f, 0, o.w, hh, 0.04, 'glass', { kind: 'glass' }); else k.box(o.x, f, 0, o.w, hh, 0.05, glow && o.lit !== false ? o.color || 'window' : 'windowOff', glow && o.lit !== false ? { kind: 'glow' } : { flat: true });
        if (o.board && !glass) { k.box(o.x, f + hh * 0.12, 0.13, o.w * 1.25, 0.2, 0.05, 'wood', { rz: 0.16 }); k.box(o.x, f + hh * 0.58, 0.14, o.w * 1.2, 0.2, 0.05, 'woodDark', { rz: -0.1 }); }
        const n = o.bars || Math.max(1, Math.round(o.w / 0.5)) - 1; for (let i = 1; i <= n; i++) k.box(o.x - o.w / 2 + i * o.w / (n + 1), f, 0.05, 0.05, hh, 0.05, o.bars ? 'black' : trim, { edge: false }); if (!o.bars) k.box(o.x, f + hh * 0.52, 0.05, o.w, 0.05, 0.05, trim, { edge: false }); if (o.curtain && !glass) k.box(o.x - o.w * 0.3, f, 0.035, o.w * 0.34, hh, 0.02, o.curtain, { flat: true, edge: false }); } };
    // What stands in the way of walking, and where the doors are, in the building's own directions.
    const turned = (px, pz) => [x + px * Math.cos(ry) + pz * Math.sin(ry), z - px * Math.sin(ry) + pz * Math.cos(ry)], doors = holes.filter(o => !o.from).sort((a, b) => a.x - b.x);
    if (!y) { let at = -len / 2; for (const [a, b] of [...doors.map(o => [o.x - o.w / 2, o.x + o.w / 2]), [len / 2, len / 2]]) { if (a - at > 0.05) { const p = turned(at, -t / 2), q = turned(a, t / 2); this.blocks.push([Math.min(p[0], q[0]), Math.min(p[1], q[1]), Math.max(p[0], q[0]), Math.max(p[1], q[1])]); } at = b; } }
    for (const o of doors) if (!o.gap) this.doors.push({ at: turned(o.x, t * 0.65), y, ry, w: o.w, h: o.to });
    const w = { n: new THREE.Vector3(Math.sin(ry), 0, Math.cos(ry)), full: make(h), lower: make(low), glass: kit(k => pane(k, true)), lit: kit(k => pane(k, false, true)), dark: kit(k => pane(k, false, false)) };
    this.group.add(w.full, w.lower, w.glass, w.lit, w.dark); this.walls.push(w); return this;
  }
  // Four walls round a room of w by d centred on x,z.
  walls4(w, d, h, o = {}) { const { x = 0, z = 0, holes = {}, tops = {}, ...rest } = o; for (const [s, len, dx, dz] of [['S', w, 0, d / 2], ['N', w, 0, -d / 2], ['E', d, w / 2, 0], ['W', d, -w / 2, 0]]) this.wall(s, { ...rest, len: len + 0.2, h, x: x + dx, z: z + dz, holes: holes[s], top: tops[s] }); return this; }
  done(x = 0, z = 0, ry = 0) { this.site = [x, z, ry]; this.solids = [this.k, this.e, this.roof, ...this.walls.map(w => ({ parts: w.full.userData.parts }))].flatMap(k => k.parts.solid.map(({ g, m }) => { if (!g.boundingBox) g.computeBoundingBox(); return g.boundingBox.clone().applyMatrix4(m); })); this.g = {}; for (const n of ['k', 'e', 'roof', 'lit', 'dark', 'elit', 'edark', 'rlit', 'rdark']) this.group.add(this.g[n] = this[n].build());
    this.group.position.set(x, 0, z); this.group.rotation.y = ry; this.group.updateMatrixWorld(true); for (const w of this.walls) w.n.applyAxisAngle(new THREE.Vector3(0, 1, 0), ry); this.show(new THREE.Vector3(1, 0, 1)); return this; }
  // toCamera is the flat direction from the district to the camera.
  show(toCamera = this.to) { this.to = toCamera; const { open, on, g } = this; for (const w of this.walls) { const near = open && w.n.dot(toCamera) > 0.1; w.full.visible = !near; w.lower.visible = near; w.glass.visible = open && !near; w.lit.visible = !open && on; w.dark.visible = !open && !on; }
    g.k.visible = open; g.roof.visible = !open; g.lit.visible = open && on; g.dark.visible = open && !on; g.elit.visible = on; g.edark.visible = !on; g.rlit.visible = !open && on; g.rdark.visible = !open && !on; }
}
