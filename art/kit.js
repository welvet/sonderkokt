import * as THREE from 'three';
// The box of bricks. A Kit collects simple shapes and turns them into very few meshes, so that a whole building costs a handful of draw calls.
const cache = {}, geo = (k, make) => cache[k] ??= make();
const mats = {};
const material = (look, kind) => mats[look.id + kind] ??= kind === 'glow' ? new THREE.MeshBasicMaterial({ vertexColors: true, toneMapped: false })
  : kind === 'glass' ? new THREE.MeshLambertMaterial({ vertexColors: true, transparent: true, opacity: 0.32, depthWrite: false, side: THREE.DoubleSide })
  : look.surface === 'tin' ? new THREE.MeshStandardMaterial({ vertexColors: true, flatShading: true, roughness: 0.5, metalness: 0.06 })
  : new THREE.MeshLambertMaterial({ vertexColors: true, flatShading: true });
const ink = {}, inkOf = look => ink[look.id] ??= new THREE.LineBasicMaterial({ color: look.edges });

export class Kit {
  constructor(look) { this.look = look; this.parts = { solid: [], glow: [], glass: [] }; this.m = new THREE.Matrix4(); this.n = 0; }
  // Everything added inside fn is moved to x,y,z and turned by ry.
  at(x, y, z, ry, fn) { const old = this.m; this.m = old.clone().multiply(new THREE.Matrix4().compose(new THREE.Vector3(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(0, ry, 0)), new THREE.Vector3(1, 1, 1))); fn(this); this.m = old; return this; }
  add(g, color, x, y, z, o = {}) {
    const m = new THREE.Matrix4().compose(new THREE.Vector3(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(o.rx || 0, o.ry || 0, o.rz || 0)), new THREE.Vector3(...(o.s || [1, 1, 1])));
    this.parts[o.kind || 'solid'].push({ g, m: this.m.clone().multiply(m), color: this.look.c[color] || color, flat: o.flat, edge: o.edge !== false, n: this.n++ }); return this;
  }
  // y is the underside of the shape for box, cyl and cone, and the centre for ball and ring.
  box(x, y, z, w, h, d, color, o = {}) { return this.add(geo('box', () => new THREE.BoxGeometry(1, 1, 1)), color, x, y + h / 2, z, { ...o, s: [w, h, d] }); }
  cyl(x, y, z, r, h, color, o = {}) { const seg = o.seg || 10, top = o.top ?? 1; return this.add(geo(`cyl${seg},${top},${o.open || 0}`, () => new THREE.CylinderGeometry(top, 1, 1, seg, 1, !!o.open)), color, x, y + (o.mid ? 0 : h / 2), z, { ...o, s: [r, h, r * (o.squash || 1)] }); }
  rod(x, y, z, r, len, color, o = {}) { return this.cyl(x, y, z, r, len, color, { mid: true, ...o, rz: o.along === 'z' ? 0 : Math.PI / 2, rx: o.along === 'z' ? Math.PI / 2 : 0 }); }
  ball(x, y, z, r, color, o = {}) { return this.add(geo('ball' + (o.d ?? 1), () => new THREE.IcosahedronGeometry(1, o.d ?? 1)), color, x, y, z, { ...o, s: o.s ? o.s.map(v => v * r) : [r, r, r], edge: o.edge ?? false }); }
  ring(x, y, z, r, tube, color, o = {}) { return this.add(geo(`ring${(tube / r).toFixed(3)},${o.seg || 24}`, () => new THREE.TorusGeometry(1, tube / r, 6, o.seg || 24)), color, x, y, z, { ...o, s: [r, r, r], edge: false }); }
  lathe(x, y, z, key, points, color, o = {}) { return this.add(geo(key, () => new THREE.LatheGeometry(points.map(p => new THREE.Vector2(...p)), o.seg || 16)), color, x, y, z, { ...o, edge: false }); }
  // A pipe through corner points, with a joint at each one.
  pipe(points, r, color) { for (let i = 1; i < points.length; i++) { const [a, b] = [points[i - 1], points[i]].map(p => new THREE.Vector3(...p)), d = b.clone().sub(a), q = new THREE.Euler().setFromQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.clone().normalize())), c = a.clone().add(b).multiplyScalar(0.5);
    this.add(geo('cyl8,1,0', () => new THREE.CylinderGeometry(1, 1, 1, 8)), color, c.x, c.y, c.z, { rx: q.x, ry: q.y, rz: q.z, s: [r, d.length(), r], edge: false }); if (i < points.length - 1) this.ball(b.x, b.y, b.z, r * 1.25, color); } return this; }
  // Letters built from small blocks, facing +z.
  letters(text, x, y, z, size, color) { [...text].forEach((ch, i) => (FONT[ch] || []).forEach((row, j) => [...row].forEach((on, k) => { if (on !== ' ') this.box(x + (i - (text.length - 1) / 2) * size * 4.2 + (k - 1) * size, y + (4 - j) * size, z, size * 1.02, size * 1.02, size * 0.5, color, { edge: false }); }))); return this; }
  build() {
    const group = new THREE.Group(), shade = this.look.shade, v = new THREE.Vector3(), nm = new THREE.Vector3(), col = new THREE.Color();
    for (const [kind, parts] of Object.entries(this.parts)) { if (!parts.length) continue;
      const pos = [], nor = [], color = [], index = [], lines = [];
      for (const { g, m, color: c, flat, edge, n } of parts) {
        const base = pos.length / 3, P = g.attributes.position, N = g.attributes.normal; col.set(c);
        if (kind === 'solid' && !flat) col.multiplyScalar(1 + this.look.vary * (((n * 0.618) % 1) * 2 - 1));
        const nmat = m.clone().invert().transpose();
        for (let i = 0; i < P.count; i++) { v.fromBufferAttribute(P, i).applyMatrix4(m); pos.push(v.x, v.y, v.z); nm.fromBufferAttribute(N, i).transformDirection(nmat); nor.push(nm.x, nm.y, nm.z);
          const k = kind !== 'solid' || flat ? 1 : shade + (1 - shade) * Math.min(1, Math.max(0, v.y / 2.2)); color.push(col.r * k, col.g * k, col.b * k); } // darker near the floor: cheap contact shadow
        if (g.index) for (let i = 0; i < g.index.count; i++) index.push(base + g.index.getX(i)); else for (let i = 0; i < P.count; i++) index.push(base + i);
        if (this.look.edges && kind === 'solid' && edge) { const E = (g.userData.edges ??= new THREE.EdgesGeometry(g, 40)).attributes.position; for (let i = 0; i < E.count; i++) { v.fromBufferAttribute(E, i).applyMatrix4(m); lines.push(v.x, v.y, v.z); } }
      }
      const b = new THREE.BufferGeometry(); b.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); b.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)); b.setAttribute('color', new THREE.Float32BufferAttribute(color, 3)); b.setIndex(index);
      const mesh = new THREE.Mesh(b, material(this.look, kind)); mesh.castShadow = kind === 'solid'; mesh.receiveShadow = kind === 'solid'; group.add(mesh);
      if (lines.length) { const l = new THREE.BufferGeometry(); l.setAttribute('position', new THREE.Float32BufferAttribute(lines, 3)); group.add(new THREE.LineSegments(l, inkOf(this.look))); }
    }
    return group;
  }
}
const FONT = { A: ['###', '# #', '###', '# #', '# #'], B: ['## ', '# #', '## ', '# #', '## '], C: ['###', '#  ', '#  ', '#  ', '###'], D: ['## ', '# #', '# #', '# #', '## '] };

// A building. It stands closed, roof on. Opened, the roof goes and the walls between the camera and the rooms drop to a low edge.
//   k   the inside, seen only when open        roof  seen only when closed
//   e   the outside that always stays          sky   what stays on top of a far wall is given to wall() as top
export class Building {
  constructor(id, name, look) { this.id = id; this.name = name; this.look = look; for (const x of ['k', 'e', 'roof', 'lit', 'dark', 'elit', 'edark', 'rlit', 'rdark']) this[x] = new Kit(look); this.walls = []; this.lights = []; this.group = new THREE.Group(); this.open = false; this.on = true; }
  // A lamp: bright when the power is on, a dull bulb when it is off. where is '' inside, 'e' outside, 'r' on the roof.
  lamp(x, y, z, r, color = 'lampOn', where = '') { this[where + 'lit'].ball(x, y, z, r, color, { kind: 'glow' }); this[where + 'dark'].ball(x, y, z, r, 'lampOff'); return this; }
  screen(x, y, z, w, h, d, color, where = '') { this[where + 'lit'].box(x, y, z, w, h, d, color, { kind: 'glow' }); this[where + 'dark'].box(x, y, z, w, h, d, 'lampOff'); return this; }
  // Light inside, used only while the building is open.
  light(x, y, z, kind = 'lamp', power = 1, reach = 8) { const l = this.look[kind]; if (l) this.lights.push([x, y, z, l[0], l[1] * power, reach]); return this; }
  // One wall. side is N, E, S or W; holes are { x, w, from, to } along the wall, seen from outside. A hole from the floor is a door
  // (ajar: true leaves it standing open); any other is a window (lit: false for a dark one, bars, frame).
  wall(side, { x = 0, z = 0, y = 0, len, h, out = 'wall', inn = 'innerGrey', holes = [], low = 0.4, t = 0.22, top, base = 'wallDark', door = 'woodDark', trim = 'trim' }) {
    const ry = { S: 0, E: Math.PI / 2, N: Math.PI, W: -Math.PI / 2 }[side], kit = fn => { const k = new Kit(this.look); k.at(x, y, z, ry, () => fn(k)); return k.build(); }, make = H => kit(k => {
      const cuts = [...holes].sort((a, b) => a.x - b.x); let at = -len / 2;
      const run = (a, b, y0, y1) => { if (b - a < 0.01 || y1 - y0 < 0.01) return; const w = b - a, c = (a + b) / 2; k.box(c, y0, t * 0.2, w, y1 - y0, t * 0.6, out); k.box(c, y0, -t * 0.3, w, y1 - y0, t * 0.4, inn); if (y0 === 0 && base) k.box(c, 0, t * 0.5, w, Math.min(y1, 0.32), 0.07, base, { edge: false }); if (y1 >= H - 0.01) k.box(c, y1, 0, w, 0.05, t + 0.02, 'cap', { flat: true, edge: false }); };
      for (const o of cuts) { const f = o.from || 0; run(at, o.x - o.w / 2, 0, H); run(o.x - o.w / 2, o.x + o.w / 2, 0, Math.min(H, f)); if (H > o.to) { run(o.x - o.w / 2, o.x + o.w / 2, o.to, H); k.box(o.x, o.to, t * 0.5, o.w + 0.2, 0.1, 0.12, trim, { edge: false }); if (f) k.box(o.x, f - 0.1, t * 0.5, o.w + 0.24, 0.1, 0.18, trim, { edge: false }); else for (const s of [-1, 1]) k.box(o.x + s * (o.w / 2 + 0.05), 0, t * 0.5, 0.1, o.to, 0.12, trim, { edge: false }); } at = o.x + o.w / 2; }
      run(at, len / 2, 0, H); if (H === h && top) top(k); });
    const pane = (k, glass, glow) => { for (const o of holes) { const f = o.from || 0, hh = o.to - f; if (!f) { if (glass) continue; const a = o.ajar ? 0.95 : 0; if (o.ajar) k.box(o.x, 0, -0.02, o.w, o.to, 0.04, glow ? 'flame' : 'cap', glow ? { kind: 'glow' } : { flat: true }); const n = o.w > 1.3 ? 2 : 1, w = o.w / n; for (let i = 0; i < n; i++) { const s = i ? 1 : -1; k.at(o.x + s * o.w / 2, 0, 0.03, -s * a * (n > 1 || !i ? 1 : 0), () => { k.box(-s * w / 2, 0, 0, w - 0.04, o.to, 0.08, o.color || door); k.box(-s * w * 0.85, o.to * 0.48, 0.07, 0.06, 0.12, 0.06, 'tape', { edge: false }); }); } continue; }
        if (glass) k.box(o.x, f, 0, o.w, hh, 0.04, 'glass', { kind: 'glass' }); else k.box(o.x, f, 0, o.w, hh, 0.05, glow && o.lit !== false ? o.color || 'window' : 'windowOff', glow && o.lit !== false ? { kind: 'glow' } : { flat: true });
        const n = o.bars || Math.max(1, Math.round(o.w / 0.5)) - 1; for (let i = 1; i <= n; i++) k.box(o.x - o.w / 2 + i * o.w / (n + 1), f, 0.05, 0.05, hh, 0.05, o.bars ? 'black' : trim, { edge: false }); if (!o.bars) k.box(o.x, f + hh * 0.52, 0.05, o.w, 0.05, 0.05, trim, { edge: false }); if (o.curtain && !glass) k.box(o.x - o.w * 0.3, f, 0.035, o.w * 0.34, hh, 0.02, o.curtain, { flat: true, edge: false }); } };
    const w = { n: new THREE.Vector3(Math.sin(ry), 0, Math.cos(ry)), full: make(h), lower: make(low), glass: kit(k => pane(k, true)), lit: kit(k => pane(k, false, true)), dark: kit(k => pane(k, false, false)) };
    this.group.add(w.full, w.lower, w.glass, w.lit, w.dark); this.walls.push(w); return this;
  }
  // Four walls round a room of w by d centred on x,z.
  walls4(w, d, h, o = {}) { const { x = 0, z = 0, holes = {}, tops = {}, ...rest } = o; for (const [s, len, dx, dz] of [['S', w, 0, d / 2], ['N', w, 0, -d / 2], ['E', d, w / 2, 0], ['W', d, -w / 2, 0]]) this.wall(s, { ...rest, len: len + 0.2, h, x: x + dx, z: z + dz, holes: holes[s], top: tops[s] }); return this; }
  done(x = 0, z = 0, ry = 0) { this.g = {}; for (const n of ['k', 'e', 'roof', 'lit', 'dark', 'elit', 'edark', 'rlit', 'rdark']) this.group.add(this.g[n] = this[n].build());
    this.group.position.set(x, 0, z); this.group.rotation.y = ry; this.group.updateMatrixWorld(true); for (const w of this.walls) w.n.applyAxisAngle(new THREE.Vector3(0, 1, 0), ry); this.show(new THREE.Vector3(1, 0, 1)); return this; }
  // toCamera is the flat direction from the district to the camera.
  show(toCamera = this.to) { this.to = toCamera; const { open, on, g } = this; for (const w of this.walls) { const near = open && w.n.dot(toCamera) > 0.1; w.full.visible = !near; w.lower.visible = near; w.glass.visible = open && !near; w.lit.visible = !open && on; w.dark.visible = !open && !on; }
    g.k.visible = open; g.roof.visible = !open; g.lit.visible = open && on; g.dark.visible = open && !on; g.elit.visible = on; g.edark.visible = !on; g.rlit.visible = !open && on; g.rdark.visible = !open && !on; }
}
