// The build joins modules into one script. It must behave like the modules, and stop with a reason when it cannot.
import test from 'node:test'; import assert from 'node:assert/strict'; import vm from 'node:vm'; import { fileURLToPath } from 'node:url'; import { resolve } from 'node:path';
import { bundle } from '../tools/build.js'; import { newGame } from '../src/game.js';
const root = resolve(fileURLToPath(new URL('..', import.meta.url))), at = n => resolve(root, 'made-up', n);
const files = o => Object.fromEntries(Object.entries(o).map(([k, v]) => [at(k), v])), run = o => { const out = {}; vm.runInNewContext(bundle(at('main.js'), {}, files(o)).js, { out }); return JSON.parse(JSON.stringify(out)); }, fails = (o, re) => assert.throws(() => bundle(at('main.js'), {}, files(o)), re);

test('names of their own, circles, renames, defaults and re-exports', () => {
  assert.deepEqual(run({ 'main.js': `import d, { a as b, f } from './a.js'; import * as N from './c.js'; const a = 'main'; out.x = [a, b, f(3), d, N.z, N.f2(1), \`\${b}/\${'}'}\`, /[/'"]/.test("'"), Object.keys(N).join('')];`,
    'a.js': `import { g } from './b.js'; export const a = 'a', q = [1, 2]; /* export const no = 1 */ export function f(n) { return n ? g(n) : 'end' } export default { k: 1 };`, 'b.js': `import { f } from './a.js'; const a = 'other'; export const g = n => f(n - 1) + a.length;`, 'c.js': `export * from './e.js'; export { f as f2 } from './a.js';`, 'e.js': `export const z = "export { y }"; // import './nothing.js'` }).x, ['main', 'a', 'end555', { k: 1 }, 'export { y }', 'end5', 'a/}', true, 'f2z']);
});
test('await import() with the name of a file', () => assert.equal(run({ 'main.js': `let v = null; try { const m = await import('./a.js'); v = m.a ?? null; } catch { v = 0; } out.v = v;`, 'a.js': 'export const a = 5;' }).v, 5));
test('it stops with a reason', () => {
  fails({ 'main.js': `import { a } from './gone.js';` }, /gone\.js", which does not exist/); fails({ 'main.js': `import * as T from 'three';` }, /import map/); fails({ 'main.js': `import { b } from './a.js';`, 'a.js': 'export const a = 1;' }, /imports "b".*does not export/);
  fails({ 'main.js': `import { a } from './a.js'; import { a } from './b.js';`, 'a.js': 'export const a = 1;', 'b.js': 'export const a = 2;' }, /two things called "a"/); fails({ 'main.js': `import { a } from './a.js'; const a = 2;`, 'a.js': 'export const a = 1;' }, /same name/);
  fails({ 'main.js': `import { a } from './c.js';`, 'c.js': `export * from './a.js'; export * from './b.js';`, 'a.js': 'export const a = 1;', 'b.js': 'export const a = 2;' }, /gets "a" from both/); fails({ 'main.js': `import './a.js'; import './A.js';`, 'a.js': '', 'A.js': '' }, /except for capitals/);
  fails({ 'main.js': `const m = await import('./a.js');` }, /a\.js", which does not exist/); fails({ 'main.js': `const n = './a.js', m = await import(n);` }, /import\(\)|await/); fails({ 'main.js': `const m = await out;` }, /await/); fails({ 'main.js': `const f = () => import('./a.js');` }, /import\(\)/); fails({ 'main.js': 'const u = import.meta.url;' }, /import\.meta/); fails({ 'main.js': `fetch('x.json');` }, /fetch/); fails({ 'main.js': 'export let a = 1;' }, /export let/); fails({ 'main.js': 'const s = "open;' }, /does not end/);
});
test('the joined game plays the same run as the modules', () => {
  const src = `import { newGame, restore } from '../src/game.js'; const g = newGame('b'); for (let i = 0; i < 40; i++) { if (i === 7) g.order({ type: 'ration', to: 'thin' }); g.play(); } out.a = JSON.stringify(g.told()); out.b = restore(g.save()).sum() === g.sum();`, out = {}; vm.runInNewContext(bundle(at('main.js'), {}, files({ 'main.js': src })).js, { out });
  const g = newGame('b'); for (let i = 0; i < 40; i++) { if (i === 7) g.order({ type: 'ration', to: 'thin' }); g.play(); } assert.ok(out.a === JSON.stringify(g.told()), 'the two runs differ'); assert.ok(out.b);
});

test('a worker is let through only when its url comes from a blob in the same file', () => {
  assert.ok(bundle(at('main.js'), {}, files({ 'main.js': "const f = () => { const url = URL.createObjectURL(new Blob(['1'])); return new Worker(url); };" })).js);
  fails({ 'main.js': "const f = () => new Worker('./a.js');" }, /fetch or a worker/); fails({ 'main.js': "const f = () => { const url = URL.createObjectURL(new Blob(['1'])); return [new Worker(url), new Worker('./a.js')]; };" }, /fetch or a worker/);
  fails({ 'main.js': "const f = () => fetch('./a.json');" }, /fetch or a worker/); });
