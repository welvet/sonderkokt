// Measures what the eye complains about, without a browser: surfaces that lie in one plane and flicker, and people who stand in things or in each other.
// node play/measure.mjs faces | people [days] [seed]. test/movement.test.js holds the limits.
import * as THREE from 'three'; import { district } from '../art/district.js'; import { LOOK } from '../art/looks.js';
// Every single shape of the district with its place in the world. id: the building. part: k inside, e outside, roof, lit, wall...
export function shapes(world = district(LOOK)) {
  const out = []; for (const [id, b] of Object.entries(world.buildings)) { b.group.updateMatrixWorld(true); const add = (part, g, wall) => { for (const kind of ['solid', 'glow']) for (const p of g.userData.parts[kind]) out.push({ id, part, wall, kind, g: p.g, m: b.group.matrixWorld.clone().multiply(p.m), color: p.color, n: p.n, flat: p.flat }); };
    for (const n of ['k', 'e', 'roof', 'lit', 'elit', 'rlit']) add(n, b.g[n]); b.walls.forEach((w, i) => { for (const n of ['full', 'lower', 'lit']) add('w' + n, w[n], i); }); }
  return out;
}
const v = new THREE.Vector3(), A = new THREE.Vector3(), B = new THREE.Vector3(), C = new THREE.Vector3();
function solve(s) { // its triangles and planes in the world
  const P = s.g.attributes.position, I = s.g.index, n = I ? I.count : P.count, at = (o, i) => o.fromBufferAttribute(P, I ? I.getX(i) : i).applyMatrix4(s.m); s.tris = []; s.planes = []; s.box = new THREE.Box3();
  for (let i = 0; i < n; i += 3) { at(A, i); at(B, i + 1); at(C, i + 2); for (const x of [A, B, C]) s.box.expandByPoint(x); const N = new THREE.Vector3().crossVectors(v.subVectors(B, A), new THREE.Vector3().subVectors(C, A)), area = N.length() / 2; if (area < 1e-6) continue; N.normalize(); const d = N.dot(A); s.tris.push({ N, d, p: [A.clone(), B.clone(), C.clone()] }); if (!s.planes.some(q => q.N.dot(N) > 0.9999 && Math.abs(q.d - d) < 1e-4)) s.planes.push({ N, d }); }
  return s;
}
const inside = (s, p, eps = 0) => s.box.containsPoint(p) && s.planes.every(q => q.N.dot(p) < q.d - eps);
const flatten = (N, p) => { const a = Math.abs(N.x), b = Math.abs(N.y), c = Math.abs(N.z); return b >= a && b >= c ? [p.x, p.z] : a >= c ? [p.y, p.z] : [p.x, p.y]; };
const size = q => { let a = 0; for (let i = 0; i < q.length; i++) { const [x, y] = q[i], [u, w] = q[(i + 1) % q.length]; a += x * w - u * y; } return a / 2; };
function clip(p, q) { if (size(q) < 0) q = q.slice().reverse(); for (let i = 0; i < q.length && p.length; i++) { const [ax, ay] = q[i], [bx, by] = q[(i + 1) % q.length], side = ([x, y]) => (bx - ax) * (y - ay) - (by - ay) * (x - ax), out = []; for (let j = 0; j < p.length; j++) { const a = p[j], b = p[(j + 1) % p.length], s = side(a), t = side(b); if (s >= 0) out.push(a); if (s * t < 0) { const f = s / (s - t); out.push([a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f]); } } p = out; } return p; }
// Pairs of faces of different shapes that look the same way, lie closer than near to one plane, overlap, and can be seen by the camera.
export function flicker(all, { near = 0.003, least = 0.0004 } = {}) {
  const found = []; const group = (name, L) => { const cells = new Map(), pairs = new Map(); for (const s of L) if (!s.tris) solve(s); L.forEach((s, i) => { for (const t of s.tris) { if (t.N.y < -0.72) continue; const key = [t.N.x, t.N.y, t.N.z].map(x => Math.round(x * 20)); for (const dd of [0, 1]) { const k = key.join() + '|' + (Math.floor(t.d / 0.02) + dd); if (!cells.has(k)) cells.set(k, []); cells.get(k).push([i, t]); } } });
    const seen = new Set(); for (const list of cells.values()) for (let a = 0; a < list.length; a++) for (let b = a + 1; b < list.length; b++) { const [i, t] = list[a], [j, u] = list[b]; if (i === j || t.N.dot(u.N) < 0.9995 || !L[i].box.intersectsBox(L[j].box)) continue; const c = u.p[0], gap = Math.abs(t.N.dot(c) - t.d); if (gap >= near) continue; const q = clip(t.p.map(p => flatten(t.N, p)), u.p.map(p => flatten(t.N, p))); if (q.length < 3) continue; const area = Math.abs(size(q)) / Math.max(Math.abs(t.N.x), Math.abs(t.N.y), Math.abs(t.N.z)); if (area < least / 4) continue;
      const mid = q.reduce((s, p) => [s[0] + p[0] / q.length, s[1] + p[1] / q.length], [0, 0]), N = t.N, m = Math.abs(N.y) >= Math.abs(N.x) && Math.abs(N.y) >= Math.abs(N.z) ? [mid[0], (t.d - N.x * mid[0] - N.z * mid[1]) / N.y, mid[1]] : Math.abs(N.x) >= Math.abs(N.z) ? [(t.d - N.y * mid[0] - N.z * mid[1]) / N.x, mid[0], mid[1]] : [mid[0], mid[1], (t.d - N.x * mid[0] - N.y * mid[1]) / N.z], p = new THREE.Vector3(...m).addScaledVector(N, 0.006);
      const id = [i, j, a, b].join(); if (seen.has(id)) continue; seen.add(id); if (L.some((s, k) => k !== i && k !== j && s.box.containsPoint(p) && inside(s, p, 1e-4))) continue; const k = Math.min(i, j) + ' ' + Math.max(i, j); const old = pairs.get(k); if (old) old.area += area; else pairs.set(k, { name, a: L[Math.min(i, j)], b: L[Math.max(i, j)], area, gap, at: m, N }); }
    for (const p of pairs.values()) if (p.area >= least) found.push(p); };
  const by = {}; for (const s of all) (by[s.id] ??= []).push(s); const outer = s => ['e', 'elit', 'roof', 'rlit', 'wfull', 'wlit'].includes(s.part);
  group('closed', all.filter(outer)); for (const [id, L] of Object.entries(by)) if (L.some(s => s.part === 'k')) { group('open', L.filter(s => ['k', 'e', 'lit', 'elit', 'wfull'].includes(s.part))); group('low', L.filter(s => ['k', 'e', 'lit', 'elit', 'wlower'].includes(s.part))); }
  group('low', by.perimeter.filter(s => s.part === 'wlower').concat(by.street)); return found;
}
if (process.argv[2] === 'faces') { const t = Date.now(), F = flicker(shapes()), c = {}; for (const f of F) { const k = `${f.name} ${f.a.id}${f.b.id === f.a.id ? '' : '+' + f.b.id} ${f.a.part}/${f.b.part}`; c[k] = c[k] || [0, 0]; c[k][0]++; c[k][1] += f.area; } console.log(Object.entries(c).sort((a, b) => b[1][1] - a[1][1]).map(([k, [n, a]]) => `${k}: ${n} pairs, ${a.toFixed(3)} m2`).join('\n')); console.log(F.length, 'pairs', F.reduce((s, f) => s + f.area, 0).toFixed(2), 'm2', Date.now() - t, 'ms'); }

// --- People ---
import { newGame } from '../src/game.js'; import { makeGround } from './walk.js'; import { makeDay } from './day.js';
const HEIGHTS = [0.4, 0.6, 0.8, 1, 1.2, 1.4];
// Every solid shape as a turned box, sorted into squares of the ground.
// The dark openings of the stair towers and the numbers on the doors: people go through those.
const openings = (s, w) => { const b = w.buildings[s.id]; if (!s.id.startsWith('block') || s.part !== 'roof' && s.part !== 'k') return false; if (!s.box) solve(s); const c = s.box.getCenter(new THREE.Vector3()).applyMatrix4(b.group.matrixWorld.clone().invert()); if (c.x > 4.33 && c.z < 1.1) return true; const at = c.y > 2.6 ? [[-3.4, -0.6, 2.1], 0.2] : [[-3.3, -0.5, 2.2], 2.7]; return c.y % 2.68 > 0.3 && Math.abs(c.z - at[1]) < 0.12 && at[0].some(x => Math.abs(c.x - x) < 0.5); };
export function solids(all, world) {
  const cells = new Map(), key = (i, j) => i * 1000 + j; for (const s of all) { if (s.kind !== 'solid' || openings(s, world) || s.part === 'wlower' || s.part === 'wlit') continue; if (!s.box) solve(s); if (s.box.max.y < 0.4 || s.box.min.y > 4.6) continue;
    const e = s.m.elements, len = [0, 1, 2].map(i => Math.hypot(e[i * 4], e[i * 4 + 1], e[i * 4 + 2])), g = s.g.boundingBox ?? (s.g.computeBoundingBox(), s.g.boundingBox); s.len = len; s.inv = s.m.clone().invert(); s.lo = g.min; s.hi = g.max;
    for (let i = Math.floor(s.box.min.x - 0.3); i <= s.box.max.x + 0.3; i++) for (let j = Math.floor(s.box.min.z - 0.3); j <= s.box.max.z + 0.3; j++) { const k = key(i, j); if (!cells.has(k)) cells.set(k, []); cells.get(k).push(s); } }
  // How deep a body of radius r at x, y, z stands in each of them. outdoors: with what is taken away when a building is opened.
  return (x, y, z, r, outdoors, height = 1.7) => { const out = []; for (const s of cells.get(key(Math.floor(x), Math.floor(z))) || []) { if (outdoors ? s.part === 'k' : s.part === 'roof') continue; if (s.box.max.x < x - r || s.box.min.x > x + r || s.box.max.z < z - r || s.box.min.z > z + r) continue; let best = 1e9; for (const h of HEIGHTS) { if (h > height - 0.15) break; v.set(x, y + h, z).applyMatrix4(s.inv); const d = Math.hypot(...['x', 'y', 'z'].map((a, i) => Math.max(s.lo[a] - v[a], 0, v[a] - s.hi[a]) * s.len[i])); if (d < best) best = d; } if (best < r) out.push([s, r - best]); } return out; };
}
export function stand(world) { const S = { lamps: 1, open: null }; return { buildings: world.buildings, scene: new THREE.Scene(), S, setWindow() {}, dim() {} }; }
// Plays days without a picture. each(day, dt, seconds) is called after every step.
export function watch(seed, days, each, { step = 0.05, world = district(LOOK), order, from = 1 } = {}) {
  const g = newGame(seed, { voices: null }), stage = stand(world), ground = makeGround(world.buildings), day = makeDay({ stage, ground, crowd: { update() {} }, people: g.told().people }); let first = true;
  for (let i = 0; i < days * 5; i++) { order?.(g, i); const part = g.play(); if (!part) break; if (i < (from - 1) * 5) continue; part.crowd = part.part === 'evening' && part.signs.some(s => s.kind === 'crowd'); day.begin(part, first); first = false; for (let k = 0; k < 4000; k++) { const end = day.update(step); each(day, step, g); if (end) break; } if (part.over) break; }
  return day;
}
export function people({ seeds = ['m1', 'm2'], days = 3, from = 1, order } = {}) {
  const world = district(LOOK), hit = solids(shapes(world), world), R = { seconds: 0, walked: 0, inThings: 0, deep: 0, through: 0, close: 0, closeQueue: 0, things: {}, spots: {}, late: 0, where: {} };
  for (const seed of seeds) { const seat = new Map(), before = new Map(); let prior = null; watch(seed, days, (day, dt) => {
    const L = day.people.filter(p => p.stay && !(p.doing === 'lie' && p.busy)); for (const p of L) { R.seconds += dt; if (p.moving) R.walked += dt; const outdoors = !p.in, height = p.info.age < 12 ? 1.2 : 1.7;
      if (p.spot?.pose) seat.set(p.id, { s: p.spot, parts: new Set(hit(p.spot.x, p.spot.y, p.spot.z, 0.45, false).map(h => h[0])) }); const end = p.path.at(-1)?.end; let own = seat.get(p.id); if (end?.pose && own?.s !== end) { own = { s: end, parts: new Set(hit(end.x, end.y, end.z, 0.45, false).map(h => h[0])) }; const old = seat.get(p.id); if (old && Math.hypot(old.s.x - p.x, old.s.z - p.z) < 1) own.parts = new Set([...own.parts, ...old.parts]); }
      const free = own && Math.hypot(own.s.x - p.x, own.s.z - p.z) < 1.3 ? own.parts : null, H = hit(p.x, p.y, p.z, 0.18, outdoors, height).filter(([s]) => !free?.has(s)); if (!H.length) continue; const [s, d] = H.sort((a, b) => b[1] - a[1])[0]; if (d < 0.04) continue; R.inThings += dt; if (d > 0.1) R.deep += dt; if (d > 0.179) R.through += dt;
      const k = `${s.id} ${s.part} #${s.n} ${p.moving ? 'walking' : 'standing'} ${d > 0.179 ? 'IN' : ''}`; const t = R.things[k] ??= { t: 0, at: [p.x, p.y, p.z].map(q => +q.toFixed(2)).join(), color: s.color, who: p.stay.place + ' ' + p.stay.doing }; t.t += dt; }
    L.sort((a, b) => a.x - b.x); for (let i = 0; i < L.length; i++) for (let j = i + 1; j < L.length && L[j].x - L[i].x < 0.32; j++) { const a = L[i], b = L[j]; if (Math.abs(a.z - b.z) > 0.32 || Math.abs(a.y - b.y) > 0.5) continue; const d = Math.hypot(a.x - b.x, a.z - b.z); if (d > 0.32) continue; const q = Number.isFinite(a.inLine) || Number.isFinite(b.inLine); R.close += dt; if (q) R.closeQueue += dt; const w = (a.in || b.in || 'out') + (q ? ' queue' : '') + (a.moving && b.moving ? ' both walk' : a.moving || b.moving ? ' one walks' : ' both stand'); R.where[w] = (R.where[w] || 0) + dt; }
  }, { world, from, order }); }
  return R;
}
if (process.argv[2] === 'people') { const t = Date.now(), R = people({ days: +(process.argv[3] || 3), seeds: process.argv[4] ? process.argv[4].split(',') : undefined }), top = (o, n, f) => Object.entries(o).sort((a, b) => f(b[1]) - f(a[1])).slice(0, n); const { things, where, ...rest } = R; console.log(rest); for (const [k, x] of top(things, +(process.argv[5] || 40), x => x.t)) console.log(x.t.toFixed(1), k, x.color, x.at, x.who); console.log(top(where, 30, x => x).map(([k, x]) => `${k}: ${x.toFixed(1)}`).join('\n')); console.log(Date.now() - t, 'ms'); }
