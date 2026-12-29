import * as THREE from 'three';
import { Kit } from './kit.js';
// A person: small, faceless, told apart by outline, clothes, posture and what they carry.
// Hips, knees, shoulders and elbows are separate groups already, so that walking can be added without rebuilding anyone.
const POSES = { // angles in radians: arms are [forward or back, sideways, elbow, turned in across the chest]
  stand: { armL: [0, 0.12, -0.1], armR: [0, 0.12, -0.1] },
  cold: { lean: 0.12, head: [0.18, 0], armL: [-0.55, 0.05, -1.75, 1], armR: [-0.5, 0.05, -1.55, 1.05] },
  cane: { lean: 0.26, head: [0.02, 0], armL: [-0.1, 0.1, -0.3], armR: [-0.62, 0.05, -0.35] },
  hands: { lean: -0.03, armL: [0.45, 0.2, -0.5], armR: [0.45, 0.2, -0.5] },
  folded: { armL: [-0.5, 0.12, -1.25, 1.1], armR: [-0.5, 0.12, -1.05, 1.1], lean: -0.05 },
  carry: { lean: -0.12, armL: [-0.85, 0.05, -0.55], armR: [-0.85, 0.05, -0.55], step: 0.32 },
  reach: { lean: 0.08, head: [-0.28, 0], armL: [0.1, 0.1, -0.1], armR: [-1.9, 0.05, -0.15] },
  lamp: { lean: 0.1, head: [0.12, 0], armL: [0.05, 0.12, -0.15], armR: [-1.25, 0.05, -0.35] },
  serve: { lean: 0.12, armL: [-0.5, 0.15, -0.9], armR: [-0.9, 0.05, -0.8] },
  sit: { hip: -1.5, knee: 1.5, y: 0.5, lean: 0.1, head: [0.3, 0], armL: [-0.65, 0.05, -0.75], armR: [-0.65, 0.05, -0.75] },
  slump: { hip: -1.45, knee: 1.35, y: 0.5, lean: 0.5, head: [0.35, 0], armL: [-0.75, 0.02, -0.5], armR: [-0.75, 0.02, -0.5] },
  kneel: { kneel: true, y: 0.42, lean: 0.35, head: [0.35, 0], armL: [-0.9, 0.05, -0.5], armR: [-1.15, 0, -0.3] },
};
const hats = {
  none() {}, bald(k, r) { k.ball(0, -0.02, -0.05, r * 1.02, 'hairGrey', { s: [1.04, 0.6, 0.98] }); },
  beanie(k, r, c) { k.ball(0, 0.09, -0.02, r * 1.1, c, { s: [1, 0.85, 1] }); k.cyl(0, 0, -0.01, r * 1.13, 0.1, c, { seg: 10 }); k.ball(0, 0.34, -0.02, 0.07, c, { d: 0 }); },
  guard(k, r) { k.cyl(0, 0.1, 0, r * 1.02, 0.1, 'black', { seg: 10 }); k.cyl(0, 0.2, -0.01, r * 1.05, 0.14, 'uniform', { seg: 10, top: 1.25 }); k.box(0, 0.1, r * 0.98, 0.3, 0.03, 0.18, 'black'); k.ball(0, 0.22, r * 1.12, 0.05, 'yellow', { d: 0 }); },
  flat(k, r, c) { k.cyl(0, 0.13, 0, r * 1.16, 0.12, c, { seg: 10, top: 0.85 }); k.box(0, 0.13, r * 1.05, 0.32, 0.04, 0.2, c); },
  helmet(k, r) { k.ball(0, 0.08, 0, r * 1.14, 'yellow', { s: [1, 0.85, 1.05] }); k.cyl(0, 0.04, 0.02, r * 1.3, 0.04, 'yellow', { seg: 12 }); k.box(0, 0.2, r * 1.05, 0.12, 0.1, 0.08, 'white'); },
  scarf(k, r, c) { k.ball(0, 0.03, -0.06, r * 1.14, c, { s: [1, 1.02, 0.95] }); k.ball(0, -0.18, -r * 1.05, 0.11, c, { d: 0, s: [1, 1.3, 0.7] }); },
  cook(k, r) { k.cyl(0, 0.12, 0, r * 0.95, 0.2, 'white', { seg: 10 }); k.ball(0, 0.38, 0, r * 1.15, 'white', { s: [1, 0.55, 1] }); },
};
const hair = {
  none() {}, short(k, r, c) { k.ball(0, 0.06, -0.06, r * 1.06, c, { s: [1, 0.95, 0.96] }); }, long(k, r, c) { hair.short(k, r, c); k.box(0, -0.38, -r * 0.72, r * 1.5, 0.46, 0.16, c, { edge: false }); },
  bun(k, r, c) { hair.short(k, r, c); k.ball(0, 0.22, -r * 1.05, 0.13, c, { d: 0 }); }, braids(k, r, c) { hair.short(k, r, c); for (const s of [-1, 1]) k.cyl(s * r * 0.95, -0.36, -0.04, 0.06, 0.4, c, { seg: 6 }); },
};
const held = { // drawn in the hand, hanging straight down
  cane(k) { k.cyl(0, -0.8, 0.02, 0.03, 0.85, 'woodDark', { seg: 6 }); }, bowl(k) { k.cyl(0, -0.08, 0.1, 0.09, 0.1, 'metal', { seg: 10, top: 1.6 }); }, letter(k) { k.box(0, 0.02, 0.05, 0.36, 0.26, 0.03, 'paper', { flat: true }); k.box(0, 0.12, 0.07, 0.07, 0.07, 0.02, 'red', { flat: true, edge: false }); },
  ladle(k) { k.cyl(0, -0.4, 0.04, 0.025, 0.55, 'metal', { seg: 6 }); k.ball(0, -0.42, 0.08, 0.1, 'metal', { d: 0 }); }, wrench(k) { k.box(0, -0.42, 0, 0.07, 0.46, 0.04, 'metal'); k.box(0, -0.5, 0, 0.17, 0.12, 0.05, 'metal'); }, bag(k) { k.box(0, -0.5, 0, 0.12, 0.36, 0.42, 'sack'); k.box(0, -0.16, 0, 0.03, 0.18, 0.26, 'sack', { edge: false }); },
  lamp(k) { k.box(0, -0.1, 0, 0.03, 0.12, 0.03, 'black'); k.cyl(0, -0.38, 0, 0.1, 0.06, 'black', { seg: 8 }); k.cyl(0, -0.32, 0, 0.09, 0.2, 'lampOn', { seg: 8, kind: 'glow' }); k.cyl(0, -0.12, 0, 0.11, 0.05, 'black', { seg: 8 }); },
};

export function person(look, p) {
  const flatLook = { ...look, shade: 1, vary: 0 }, g = new THREE.Group(), pose = { armL: [0, 0.1, 0], armR: [0, 0.1, 0], head: [0, 0], ...POSES[p.pose || 'stand'] }, S = p.size ?? 1, wide = p.wide ?? 1, T = 0.4, C = 0.4, R = 0.27 * (p.head ?? 1), skin = p.skin || 'skin1';
  const part = (parent, x, y, z, fn) => { const q = new THREE.Group(), k = new Kit(flatLook); q.position.set(x, y, z); fn(k); q.add(k.build()); parent.add(q); return q; };
  const hipY = pose.y ?? T + C, body = new THREE.Group(); body.position.y = hipY; g.add(body);
  for (const s of [-1, 1]) { // legs
    const hipA = pose.kneel ? (s < 0 ? -1.5 : 0.1) : pose.hip ?? s * (pose.step || 0), kneeA = pose.kneel ? 1.5 : pose.knee ?? (pose.step ? (s > 0 ? 0.35 : 0.05) : 0);
    const thigh = part(body, s * 0.13 * wide, 0, 0, k => k.cyl(0, -T, 0, 0.115 * wide, T + 0.04, p.legs || 'trousers', { seg: 8 })); thigh.rotation.x = hipA;
    const shin = part(thigh, 0, -T, 0, k => { k.cyl(0, -C + 0.08, 0, 0.095 * wide, C - 0.06, p.legs || 'trousers', { seg: 8 }); k.box(0, -C, 0.05, 0.18, 0.13, 0.32, 'boots'); }); shin.rotation.x = kneeA; }
  // Coat or shirt, and what is worn over it. A coat that reaches below the hip makes the outline.
  const skirt = p.skirt ?? 0.18, torso = part(body, 0, 0, 0, k => { const o = { seg: 9, squash: 0.78 }; k.cyl(0, 0.02, 0, 0.29 * wide, 0.6, p.top, { ...o, top: 0.74 }); k.ball(0, 0.58, 0, 0.225 * wide, p.top, { s: [1.02, 0.5, 0.8] });
    if (skirt) k.cyl(0, 0.04 - skirt, 0, (0.3 + skirt * 0.22) * wide, skirt + 0.02, p.lower || p.top, { ...o, top: 0.29 / (0.3 + skirt * 0.22) }); if (p.belt) k.cyl(0, 0.04, 0, 0.305 * wide, 0.08, p.belt, { ...o, edge: false }); if (p.apron) k.box(0, -0.36, 0.25 * wide, 0.42 * wide, 0.82, 0.03, p.apron, { rx: -0.08 });
    if (p.neck) { k.cyl(0, 0.56, 0, 0.21, 0.15, p.neck, { seg: 9, squash: 0.9 }); k.box(0.1, 0.24, 0.2, 0.12, 0.38, 0.05, p.neck); } if (p.strap) k.box(0, 0.02, 0.19, 0.07, 0.72, 0.05, p.strap, { rz: 0.6, edge: false }); if (p.shoulders) for (const s of [-1, 1]) k.box(s * 0.24 * wide, 0.57, 0, 0.16, 0.05, 0.2, p.shoulders); }); torso.rotation.x = pose.lean || 0;
  const head = part(torso, 0, 0.72 + R * 0.75, 0.02, k => { k.ball(0, 0, 0, R, skin); k.ball(0, -0.03, R * 0.98, 0.045, skin, { d: 0 }); if (!['bald', 'beanie', 'scarf'].includes(p.hat) || p.hair) hair[p.hair || 'short'](k, R, p.hairColor || 'hairDark'); if (p.beard) k.ball(0, -0.14, 0.09, R * 0.72, p.beard, { s: [1, 0.85, 0.8] }); hats[p.hat || 'none'](k, R, p.hatColor || p.top); }); head.rotation.set(pose.head[0], p.look ?? pose.head[1], 0);
  for (const [s, a, hold] of [[-1, pose.armR, p.holds], [1, pose.armL, p.holdsLeft]]) { // arms; the right one carries
    const sleeve = p.sleeve || p.top, up = part(torso, s * 0.27 * wide, 0.55, 0, k => { k.ball(0, 0, 0, 0.095 * wide, sleeve); k.cyl(0, -0.3, 0, 0.085 * wide, 0.32, sleeve, { seg: 7 }); }); up.rotation.set(a[0], -s * (a[3] || 0), s * a[1]);
    const low = part(up, 0, -0.29, 0, k => { k.cyl(0, -0.27, 0, 0.07 * wide, 0.29, p.rolled ? skin : sleeve, { seg: 7 }); k.ball(0, -0.3, 0, 0.08, skin); }); low.rotation.x = a[2]; if (hold) part(low, 0, -0.3, 0, held[hold]).rotation.x = -(a[0] + a[2] + (pose.lean || 0)); }
  if (p.load) part(torso, 0, 0.12, 0.52, p.load);
  g.scale.setScalar(S); g.userData = { person: p.id, height: (hipY + 0.72 + R * 2.2) * S }; return g;
}
