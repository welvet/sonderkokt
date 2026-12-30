// The light of the place. One material draws everything, and this adds to it what would be too dear as real lamps:
// a map of the street lamps' light seen from above, the lamps of the one open building, the searchlight, stains, wet ground and fog.
import * as THREE from 'three';
const v3 = () => new THREE.Vector3(), v4 = () => new THREE.Vector4();
export const U = { lampMap: { value: null }, lampFew: { value: null }, few: { value: 0 }, lampRect: { value: v4() }, lampPower: { value: 1 }, homeMap: { value: null }, detail: { value: null }, fogColor: { value: new THREE.Color('#0c1217') }, fogY: { value: new THREE.Vector2(7.5, 15) }, edge: { value: v4() },
  room: { value: v4() }, roomAt: { value: [v4(), v4(), v4()] }, roomColor: { value: [v3(), v3(), v3()] }, spot: { value: v4() }, torch: { value: v4() }, torchPower: { value: 0 }, spotColor: { value: new THREE.Color('#cfe0ee') }, wet: { value: 1 } };
const head = `varying vec3 vWorld; uniform sampler2D lampMap, lampFew, homeMap, detail; uniform vec4 lampRect, edge, room, spot, torch, roomAt[3]; uniform float lampPower, few, wet, torchPower; uniform vec3 fogColor, roomColor[3], spotColor; uniform vec2 fogY;\n`;
const body = `
  vec3 N = normalize(cross(dFdx(vWorld), dFdy(vWorld))), an = abs(N); float up = step(0.6, an.y); vec3 lampLight = mix(texture2D(lampMap, (vWorld.xz - lampRect.xy) * lampRect.zw).rgb, texture2D(lampFew, (vWorld.xz - lampRect.xy) * lampRect.zw).rgb, few) * lampPower * smoothstep(4.6, 0.8, vWorld.y);
  // What falls out of lit windows, by floor, and the lamp at the foot of the stairs. Red: ground floor, green: gallery, blue: stairs.
  vec3 homes = texture2D(homeMap, (vWorld.xz - lampRect.xy) * lampRect.zw).rgb; lampLight += vec3(1.0, 0.6, 0.29) * lampPower * (homes.r * smoothstep(2.75, 2.1, vWorld.y) + homes.g * smoothstep(2.45, 2.7, vWorld.y) * smoothstep(5.6, 4.4, vWorld.y) + homes.b * smoothstep(5.4, 2.4, vWorld.y));
  bool indoors = vWorld.x > room.x && vWorld.z > room.y && vWorld.x < room.z && vWorld.z < room.w;
  #ifndef USE_SKINNING
    float side = an.x > an.z ? vWorld.z : vWorld.x; vec2 q = up > 0.5 ? vWorld.xz * 0.085 : vec2(side * 0.31, vWorld.y * 0.05); // on walls the stain runs down
    float stain = texture2D(detail, q).r, grain = texture2D(detail, (up > 0.5 ? vWorld.xz : vec2(side, vWorld.y)) * 0.47).g;
    outgoingLight *= mix(0.55, 1.2, stain) * mix(0.8, 1.14, grain) * (up > 0.5 ? 1.0 : mix(0.55, 1.0, smoothstep(0.0, 1.7, vWorld.y)));
    if (up > 0.5 && vWorld.y < 0.075 && vWorld.y > -0.1 && !indoors) { float pool = smoothstep(0.575, 0.625, texture2D(detail, vWorld.xz * 0.052 + 0.37).b) * wet; outgoingLight = mix(outgoingLight, fogColor * 1.5 + outgoingLight * 0.25, pool * 0.8); lampLight *= 1.0 + pool * 0.35; diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.24), pool * 0.6); }
  #else
    outgoingLight = outgoingLight * 1.2 + diffuseColor.rgb * 0.34 + vec3(0.11, 0.135, 0.155) * up + vec3(0.012, 0.017, 0.022); // people stay a little brighter than what is around them
  #endif
  outgoingLight += diffuseColor.rgb * lampLight * (up > 0.5 ? 1.0 : 0.72) * (indoors ? 0.0 : 1.0);
  if (indoors) for (int i = 0; i < 3; i++) { vec3 d = roomAt[i].xyz - vWorld; float l = length(d), k = clamp(1.0 - l / max(roomAt[i].w, 0.01), 0.0, 1.0); outgoingLight += diffuseColor.rgb * roomColor[i] * k * k * (0.35 + 0.65 * abs(dot(N, d / l))); }
  outgoingLight += diffuseColor.rgb * spotColor * spot.w * (1.0 - smoothstep(spot.z * 0.86, spot.z, distance(vWorld.xz, spot.xy))) * smoothstep(9.0, 5.0, vWorld.y);
  outgoingLight += (diffuseColor.rgb + 0.03) * spotColor * torchPower * smoothstep(torch.w, torch.w * 0.45, distance(vWorld, torch.xyz)) * (0.45 + 0.55 * up + 0.4 * an.z); // the hand lamp of whoever knocks
  vec2 off = max(max(edge.xy - vWorld.xz, vWorld.xz - edge.zw), 0.0); float fogAmount = max(smoothstep(fogY.x, fogY.y, vWorld.y), 1.0 - exp(-length(off) * 0.5 - max(0.0, -vWorld.y) * 0.55)); outgoingLight = mix(outgoingLight, fogColor, fogAmount);
`;
export function patch(mat) {
  mat.onBeforeCompile = s => { Object.assign(s.uniforms, U); s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vWorld;').replace('#include <project_vertex>', '#include <project_vertex>\n#ifdef USE_INSTANCING\nvWorld = (modelMatrix * instanceMatrix * vec4(transformed, 1.0)).xyz;\n#else\nvWorld = (modelMatrix * vec4(transformed, 1.0)).xyz;\n#endif');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\n' + head).replace('#include <opaque_fragment>', body + '#include <opaque_fragment>'); };
  return mat;
}
// Three kinds of stain in one small tile that repeats without a seam.
function stains(n = 256) {
  const rnd = (x, y, s) => { const v = Math.sin(x * 127.1 + y * 311.7 + s * 74.7) * 43758.5453; return v - Math.floor(v); }, soft = t => t * t * (3 - 2 * t);
  const layer = (x, y, f, s) => { const u = x * f, v = y * f, i = Math.floor(u), j = Math.floor(v), a = soft(u - i), b = soft(v - j), g = (p, q) => rnd(p % f, q % f, s); return (g(i, j) * (1 - a) + g(i + 1, j) * a) * (1 - b) + (g(i, j + 1) * (1 - a) + g(i + 1, j + 1) * a) * b; };
  const data = new Uint8Array(n * n * 4); for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) { const x = i / n, y = j / n, o = (j * n + i) * 4, sum = (fs, s) => { let t = 0, w = 0; fs.forEach((f, k) => { const a = 0.62 ** k; t += layer(x, y, f, s + k) * a; w += a; }); return t / w; };
    data[o] = 255 * Math.min(1, Math.max(0, (sum([4, 9, 19, 41], 1) - 0.5) * 2.3 + 0.55)); data[o + 1] = 255 * sum([24, 64, 128], 7); data[o + 2] = 255 * sum([3, 7, 15, 31], 13); data[o + 3] = 255; }
  const t = new THREE.DataTexture(data, n, n); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.magFilter = THREE.LinearFilter; t.minFilter = THREE.LinearMipmapLinearFilter; t.generateMipmaps = true; t.needsUpdate = true; return t;
}
// The light of all lamps, painted once. lamps are { x, z, r, color, dx, dz }: dx and dz push the pool to the side the lamp points at.
const maps = {};
// Two states of the same lamps: all of them, and the few that burn after curfew. U.few goes from one to the other.
export function paintLamps(lamps, [x0, z0, x1, z1], name = 'all', size = 384) {
  const data = new Float32Array(size * size * 4), c = new THREE.Color();
  for (const { x, z, r, color, power = 1, dx = 0, dz = 0 } of lamps) { c.set(color); for (let j = 0; j < size; j++) for (let i = 0; i < size; i++) { const d = Math.hypot(x0 + (i + 0.5) / size * (x1 - x0) - x - dx, z0 + (j + 0.5) / size * (z1 - z0) - z - dz) / r; if (d >= 1) continue; const k = power * ((1 - d * d) ** 2 * 0.6 + (d < 0.6 ? 0.55 * (1 - (d / 0.6) ** 4) : 0)), o = (j * size + i) * 4; data[o] += c.r * k; data[o + 1] += c.g * k; data[o + 2] += c.b * k; } }
  for (let i = 3; i < data.length; i += 4) data[i] = 1; maps[name]?.dispose(); const t = new THREE.DataTexture(data, size, size, THREE.RGBAFormat, THREE.FloatType); t.magFilter = t.minFilter = THREE.LinearFilter; t.needsUpdate = true; maps[name] = U[name === 'few' ? 'lampFew' : 'lampMap'].value = t; U.lampRect.value.set(x0, z0, 1 / (x1 - x0), 1 / (z1 - z0)); U.detail.value ??= stains();
}

// list: { x, z, r, floor: 0 ground, 1 gallery, 2 stairs, power }. Painted anew whenever a window goes on or off.
let homes = null;
export function paintHomes(list, [x0, z0, x1, z1], w = 192, h = 160) {
  if (!homes) { homes = new THREE.DataTexture(new Float32Array(w * h * 4), w, h, THREE.RGBAFormat, THREE.FloatType); homes.magFilter = homes.minFilter = THREE.LinearFilter; U.homeMap.value = homes; } const d = homes.image.data, sx = w / (x1 - x0), sz = h / (z1 - z0); d.fill(0);
  for (const { x, z, r, floor, power } of list) for (let j = Math.max(0, Math.floor((z - r - z0) * sz)); j < Math.min(h, (z + r - z0) * sz); j++) for (let i = Math.max(0, Math.floor((x - r - x0) * sx)); i < Math.min(w, (x + r - x0) * sx); i++) { const q = Math.hypot(x0 + (i + 0.5) / sx - x, z0 + (j + 0.5) / sz - z) / r; if (q < 1) d[(j * w + i) * 4 + floor] += power * (1 - q * q) ** 2; }
  homes.needsUpdate = true;
}
