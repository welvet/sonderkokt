import * as THREE from 'three';
import { person } from '../art/people.js';
import { dressAll } from '../art/dress.js';
import { material } from '../art/kit.js';
import { LOOK } from '../art/looks.js';
// All bodies in one mesh. Each frame every person gets a pose: sixteen angles, mixed from what they do and how they walk.
//  0 height of the hip  1 whole body (lying)  2 torso forward  3 torso sideways  4 head down  5 head turned
//  6 7 thighs  8 9 shins  10 11 arms forward  12 13 arms outward  14 15 elbows        (first the right side, then the left)
const S = Math.sin, clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), beat = (t, n) => ((t / n) % 1 + 1) % 1;
const STAND = [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0.03, 0.03, 0.07, 0.07, -0.12, -0.12], on = o => { const a = STAND.slice(); for (const k in o) a[k] = o[k]; return a; };
const sit = (p, o) => on({ 0: -(p.leg - (p.up + 0.09) / p.size), 6: -1.5, 7: -1.46, 8: 1.45, 9: 1.38, 10: -0.5, 11: -0.45, 14: -0.75, 15: -0.8, ...o });
export const POSES = {
  stand: (t, p) => on({ 3: S(t * 0.55) * 0.025, 5: S(t * 0.23) * 0.45, 4: 0.05 }), idle: (t, p) => POSES.stand(t, p),
  wait: (t, p) => on({ 3: S(t * 0.4) * 0.045, 4: 0.2, 5: S(t * 0.31) * 0.2, 10: -0.35, 11: -0.35, 14: -1.25, 15: -1.25, 12: -0.08, 13: -0.08 }), // hands in the sleeves
  wake: (t, p) => on({ 2: 0.12 + S(t * 0.5) * 0.1, 4: 0.25, 10: -0.4 + S(t * 0.9) * 0.3, 11: -0.4 - S(t * 0.7) * 0.3, 14: -0.9, 15: -0.9 }),
  sit: (t, p) => sit(p, { 2: 0.12, 4: 0.22 + S(t * 0.3) * 0.08, 5: S(t * 0.2) * 0.3 }), learn: (t, p) => sit(p, { 2: 0.06, 5: S(t * 0.5) * 0.15 }), eat: (t, p) => { const b = clamp(S(beat(t, 3.4) * 6.28) * 1.6); return sit(p, { 2: 0.2, 4: 0.25 - b * 0.12, 10: -0.75 - b * 0.35, 14: -1 - b * 1.1, 11: -0.8, 15: -0.9 }); },
  held: (t, p) => p.up > 0.3 ? sit(p, { 2: 0.45, 4: 0.5, 10: -0.75, 11: -0.75, 14: -0.7, 15: -0.7 }) : on({ 4: 0.35, 2: 0.08, 3: S(t * 0.35) * 0.04 }), floor: (t, p) => on({ 0: -(p.leg - 0.2), 2: 0.18, 4: 0.2, 5: S(t * 0.27) * 0.35, 6: -2.0, 7: -1.9, 8: 2.15, 9: 2.05, 10: -0.95, 11: -0.95, 14: -0.5, 15: -0.5 }),
  lie: (t, p) => on({ 0: -(p.leg - (p.up + 0.1) / p.size), 1: -1.5, 2: S(t * 0.9) * 0.012, 10: 0.1, 11: 0.1, 14: -0.3, 15: -0.5, 6: -0.05, 7: -0.1 }),
  work: (t, p) => on({ 2: 0.2 + S(t * 1.9) * 0.04, 4: 0.25, 10: -0.95 + S(t * 1.9) * 0.22, 11: -0.95 - S(t * 1.9 + 0.6) * 0.22, 14: -0.75, 15: -0.75 }), field: (t, p) => { const b = 0.5 + 0.5 * S(t * 0.8); return on({ 0: -0.06, 2: 0.55 + b * 0.35, 4: -0.05, 6: -0.25, 8: 0.4, 7: 0.05, 9: 0.12, 10: -0.75 - b * 0.4, 11: -0.65 - S(t * 0.8 + 0.7) * 0.25, 14: -0.3, 15: -0.3 }); },
  talk: (t, p) => { const w = beat(t, 11) < 0.45 ? 1 : 0.12; return on({ 2: 0.05, 5: S(t * 0.6) * 0.18, 4: 0.03 + w * S(t * 2.7) * 0.05, 10: -0.35 - w * 0.35 * (0.5 + 0.5 * S(t * 2.1)), 14: -0.5 - w * 0.5, 11: -0.2, 15: -0.6 }); },
  guard: (t, p) => on({ 5: S(t * 0.33) * 0.75, 10: 0.32, 11: 0.32, 12: -0.12, 13: -0.12, 14: -0.55, 15: -0.55, 2: -0.03 }), mourn: (t, p) => on({ 2: 0.14, 4: 0.55, 10: -0.35, 11: -0.35, 14: -0.85, 15: -0.85, 12: -0.14, 13: -0.14 }),
  speak: (t, p) => on({ 2: 0.02, 4: -0.1, 5: S(t * 0.8) * 0.4, 10: -2.2 + S(t * 3.1) * 0.35, 14: -0.4, 11: -0.3, 15: -0.7 }), search: (t, p) => POSES.field(t * 1.7, p), post: (t, p) => on({ 10: -1.45, 14: -0.2, 2: 0.1 }), play: (t, p) => on({ 0: Math.abs(S(t * 4.2)) * 0.05, 5: S(t) * 0.6, 10: -0.6 + S(t * 4.2) * 0.7, 11: -0.6 - S(t * 4.2) * 0.7, 14: -0.7, 15: -0.7 }),
  led: (t, p) => on({ 2: 0.16, 4: 0.5, 10: 0.42, 11: 0.42, 12: -0.2, 13: -0.2, 14: -0.35, 15: -0.35 }), hold: (t, p) => on({ 10: -1.15, 14: -0.15 }), knock: (t, p) => { const b = beat(t, 1.7), r = b < 0.62 ? Math.abs(S(b / 0.62 * 9.42)) : 0; return on({ 10: -1.75, 14: -0.95 + r * 0.55, 2: 0.03 }); },
  fight: (t, p) => on({ 2: 0.2 + S(t * 5) * 0.15, 10: -1.3 + S(t * 6) * 0.4, 11: -1.3 - S(t * 6) * 0.4, 14: -0.7, 15: -0.7, 7: -0.3, 9: 0.3 }), carry: (t, p) => on({ 2: 0.12, 4: 0.2 }),
};
export function makeCrowd(stage, people) {
  const root = new THREE.Group(), bones = [], pos = [], nor = [], col = [], si = [], index = [], figs = [];
  const worn = dressAll(people); for (const [i, p] of people.entries()) { const g = person(LOOK, worn[i]), J = g.userData.joints; root.add(g); g.rotation.order = 'YXZ'; g.updateMatrixWorld(true);
    const old = clamp((p.age - 45) / 30), h = (p.id * 0.618) % 1; figs.push({ id: p.id, g, J, size: g.userData.size, leg: g.userData.leg, height: g.userData.height, stoop: 0.03 + old * 0.27 + h * 0.05, pose: STAND.slice(), walk: 0, phase: h, swing: 1 - old * 0.55, wide: p.post === 'police' ? 1.1 : 1 });
    for (const part of [J.torso, J.head, ...J.thigh, ...J.shin, ...J.up, ...J.low, J.loaf, J.bucket, J.hold].filter(Boolean)) { const b = bones.push(part) - 1; part.children.filter(c => c.isGroup && c.children.some(m => m.isMesh)).slice(0, 1).forEach(kit => kit.children.forEach(m => { const G = m.geometry, base = pos.length / 3; for (const [a, n] of [[pos, 'position'], [nor, 'normal'], [col, 'color']]) for (const v of G.attributes[n].array) a.push(v); for (let i = 0; i < G.attributes.position.count; i++) si.push(b, 0, 0, 0); for (const i of G.index.array) index.push(base + i); })); } }
  const G = new THREE.BufferGeometry(); G.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); G.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)); G.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); G.setAttribute('skinIndex', new THREE.Uint16BufferAttribute(si, 4)); const sw = new Float32Array(si.length); for (let i = 0; i < sw.length; i += 4) sw[i] = 1; G.setAttribute('skinWeight', new THREE.BufferAttribute(sw, 4)); G.setIndex(index);
  const mesh = new THREE.SkinnedMesh(G, material(LOOK, 'solid')); mesh.bind(new THREE.Skeleton(bones, bones.map(() => new THREE.Matrix4())), new THREE.Matrix4()); mesh.frustumCulled = false; mesh.castShadow = false; mesh.receiveShadow = true; stage.scene.add(mesh);
  // A soft dark patch under each pair of feet instead of a true shadow.
  const n = people.length, blob = new THREE.InstancedMesh(new THREE.PlaneGeometry(1, 1).rotateX(-Math.PI / 2), new THREE.ShaderMaterial({ transparent: true, depthWrite: false, vertexShader: 'varying vec2 u; void main() { u = uv - 0.5; gl_Position = projectionMatrix * viewMatrix * instanceMatrix * vec4(position, 1.0); }', fragmentShader: 'varying vec2 u; void main() { gl_FragColor = vec4(0.0, 0.0, 0.0, 0.62 * (1.0 - smoothstep(0.1, 0.5, length(u)))); }' }), n), m = new THREE.Matrix4(), q = new THREE.Quaternion(), sc = new THREE.Vector3(), at = new THREE.Vector3(); blob.frustumCulled = false; blob.renderOrder = 1; stage.scene.add(blob);
  // list: { x, y, z, ry, doing, t, up, moved, slope, hidden, loaf, bucket, slow } in the order of people. dt: seconds of the district, 0 while the clock stands.
  function update(list, dt) {
    figs.forEach((f, i) => { const p = list[i], g = f.g; if (p.hidden) { if (g.scale.x) { g.scale.setScalar(0); g.updateMatrixWorld(true); } m.makeScale(0, 0, 0); blob.setMatrixAt(i, m); f.snap = true; return; }
      f.up = p.up || 0; const want = (POSES[p.doing] || POSES.stand)(p.t, f), k = f.snap ? 1 : 1 - Math.exp(-dt * 7), P = f.pose; f.snap = false; for (let j = 0; j < 16; j++) P[j] += (want[j] - P[j]) * k;
      const v = dt > 0 ? p.moved / dt : f.v || 0; f.v = v; f.walk += ((p.moving ? 1 : 0) - f.walk) * (1 - Math.exp(-dt * 11)); const w = f.walk, J = f.J, L = f.leg * f.size;
      // One foot stands still on the ground while the body passes over it, the other swings to the front.
      const step = clamp(0.32 + v * 0.27, 0.3, 0.86) * (L / 0.93); f.phase = (f.phase + p.moved / (2 * step)) % 1; const legs = [0, 1].map(s => { const c = (f.phase + s * 0.5) % 1, stance = c < 0.5, u = stance ? c * 2 : (c - 0.5) * 2, x = stance ? step * (0.5 - u) : step * (u - 0.5), a = Math.asin(clamp(x / L, -0.8, 0.8)), lift = stance ? 0 : S(u * Math.PI); return { th: -a - lift * 0.42, sh: lift * 0.86, a, stance }; }), st = legs[0].stance ? legs[0] : legs[1], drop = -f.leg * (1 - Math.cos(st.a));
      const mix = (j, x) => P[j] * (1 - w) + x * w, tied = p.doing === 'led', sway = step * 0.62 * f.swing / (L / 0.93), arm = s => tied ? P[10 + s] : p.bucket && s === 1 ? 0.05 : p.loaf && s === 0 ? -0.75 : -legs[1 - s].a * -1 * -sway * 1.5;
      J.body.position.y = f.leg + mix(0, drop); J.body.rotation.x = P[1]; if (Math.abs(P[1]) > 0.02) J.body.position.z = 0.12 * Math.abs(P[1]); else J.body.position.z = 0; J.torso.rotation.set(mix(2, 0.05) + f.stoop * (1 + 0.3 * w) * (Math.abs(P[1]) > 0.5 ? 0 : 1), S(f.phase * 6.283) * 0.09 * w, P[3] * (1 - w) + S(f.phase * 6.283) * 0.03 * w * (2 - f.swing)); J.head.rotation.set(P[4] * (tied ? 1 : 1 - 0.6 * w) - f.stoop * 0.55 + 0.1 * w, P[5] * (1 - w), 0);
      for (const s of [0, 1]) { J.thigh[s].rotation.x = mix(6 + s, legs[s].th); J.shin[s].rotation.x = mix(8 + s, legs[s].sh); J.up[s].rotation.set(mix(10 + s, arm(s)), 0, (s ? 1 : -1) * mix(12 + s, tied ? P[12 + s] : 0.06)); J.low[s].rotation.x = mix(14 + s, tied ? P[14 + s] : p.loaf && s === 0 ? -0.9 : p.bucket && s === 1 ? -0.05 : -0.22 - 0.12 * v); }
      J.loaf.scale.setScalar(p.loaf ? 1 : 0); J.bucket.scale.setScalar(p.bucket ? 1 : 0); if (J.hold) J.hold.scale.setScalar(p.moving || P[0] > -0.1 ? 1 : 0); g.scale.setScalar(f.size); g.position.set(p.x, p.y, p.z); g.rotation.y = p.ry; g.updateMatrixWorld(true);
      const lying = Math.abs(P[1]) > 0.5; at.set(p.x, p.y + 0.035, p.z); sc.set(0.92 * f.size * (lying ? 0 : 1), 1, 0.92 * f.size); m.compose(at, q, sc); blob.setMatrixAt(i, m); });
    blob.instanceMatrix.needsUpdate = true; mesh.skeleton.update();
  }
  return { update, figs, mesh };
}
