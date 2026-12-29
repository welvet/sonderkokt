import * as THREE from 'three';
// A small picture of everybody, taken once from the model that walks on the map: head and shoulders from the front, from behind for the dead, and with a bandage.
// The result is one image with three rows. ui.js cuts the faces out of it.
export const FACE = 28;
const FINE = 4, SPAN = 0.8;
export function makeFaces(renderer, figs) {
  const n = figs.length, W = n * FACE, H = 3 * FACE, scene = new THREE.Scene(), cam = new THREE.OrthographicCamera(-SPAN / 2, SPAN / 2, SPAN / 2, -SPAN / 2, 0.1, 10), rt = new THREE.WebGLRenderTarget(FACE * FINE, FACE * FINE);
  // Plain paint and one lamp from the upper left in four steps: the same on every computer and at every hour.
  scene.overrideMaterial = new THREE.ShaderMaterial({ vertexColors: true, vertexShader: 'varying vec3 c, p; void main() { c = color; vec4 v = modelViewMatrix * vec4(position, 1.0); p = v.xyz; gl_Position = projectionMatrix * v; }',
    fragmentShader: 'varying vec3 c, p; void main() { vec3 n = normalize(cross(dFdx(p), dFdy(p))); float l = clamp(dot(n, normalize(vec3(-0.55, 0.6, 0.6))), 0.0, 1.0); l = floor(l * 4.0 + 0.5) / 4.0; vec3 s = pow(c, vec3(1.0 / 2.2)); gl_FragColor = vec4(s * mix(vec3(0.42, 0.48, 0.56), vec3(1.16, 1.12, 1.04), l), 1.0); }' });
  const old = [renderer.getRenderTarget(), renderer.getClearAlpha(), renderer.getClearColor(new THREE.Color())], fine = new Uint8Array((FACE * FINE) ** 2 * 4), canvas = document.createElement('canvas'); canvas.width = W; canvas.height = H; const ctx = canvas.getContext('2d'), out = ctx.createImageData(W, H);
  renderer.setRenderTarget(rt); renderer.setClearColor('#000', 0);
  const eyes = new THREE.Group(), ink = new THREE.BoxGeometry(1, 1, 1); ink.setAttribute('color', new THREE.Float32BufferAttribute(new Float32Array(72).fill(0.012), 3)); for (const s of [-1, 1]) { const m = new THREE.Mesh(ink); m.position.x = s; eyes.add(m); }
  figs.forEach((f, i) => { const g = f.g, home = g.parent, head = new THREE.Vector3(), J = f.J; J.loaf.scale.setScalar(0); J.bucket.scale.setScalar(0); if (J.hold) J.hold.scale.setScalar(0); J.bandage.scale.setScalar(0); scene.add(g); g.position.set(0, 0, 0); g.updateMatrixWorld(true); J.head.getWorldPosition(head); const R = g.userData.head; if (!g.userData.dark) { J.head.add(eyes); eyes.children.forEach((m, k) => { m.position.set((k ? 1 : -1) * R * 0.44, -R * 0.1, R * 0.96); m.scale.set(R * 0.26, R * 0.24, 0.02); }); g.updateMatrixWorld(true); }
    const s = f.size < 0.94 ? 0.6 + f.size * 0.42 : f.size; // the young stay small in the picture too
    for (const row of [0, 1, 2]) { const back = row === 1; if (row === 2) { J.bandage.scale.setScalar(1); g.updateMatrixWorld(true); } const a = back ? Math.PI + 0.35 : -0.42, y = head.y - 0.1 * s; cam.position.set(Math.sin(a) * 4, y + 0.75, Math.cos(a) * 4); cam.lookAt(0, y, 0); cam.zoom = 1 / s; cam.updateProjectionMatrix(); renderer.clear(); renderer.render(scene, cam); renderer.readRenderTargetPixels(rt, 0, 0, FACE * FINE, FACE * FINE, fine);
      for (let py = 0; py < FACE; py++) for (let px = 0; px < FACE; px++) { let r = 0, gr = 0, b = 0, c = 0; for (let v = 0; v < FINE; v++) for (let u = 0; u < FINE; u++) { const k = (((FACE - 1 - py) * FINE + v) * FACE * FINE + px * FINE + u) * 4; if (fine[k + 3]) { r += fine[k]; gr += fine[k + 1]; b += fine[k + 2]; c++; } } const o = ((row * FACE + py) * W + i * FACE + px) * 4; if (c >= FINE * FINE / 2) { out.data[o] = r / c; out.data[o + 1] = gr / c; out.data[o + 2] = b / c; out.data[o + 3] = 255; } } }
    eyes.removeFromParent(); home.add(g); });
  renderer.setRenderTarget(old[0]); renderer.setClearColor(old[2], old[1]); rt.dispose(); scene.overrideMaterial.dispose(); ctx.putImageData(out, 0, 0);
  let near = 1e9, pair = null; for (let a = 0; a < n; a++) for (let b = 0; b < a; b++) { let d = 0; for (let y = 0; y < FACE; y++) for (let x = 0; x < FACE; x++) { const p = (y * W + a * FACE + x) * 4, q = (y * W + b * FACE + x) * 4; if (Math.abs(out.data[p] - out.data[q]) + Math.abs(out.data[p + 1] - out.data[q + 1]) + Math.abs(out.data[p + 2] - out.data[q + 2]) > 36) d++; } if (d < near) { near = d; pair = [a, b]; } }
  return { near, pair, url: canvas.toDataURL(), at: new Map(figs.map((f, i) => [f.id, i])), n };
}
