// A saved run is played again from its orders, perhaps by another engine. Nothing in src/ may depend on which one it is.
import test from 'node:test'; import assert from 'node:assert/strict'; import { readFileSync, readdirSync } from 'node:fs';
import { exp, ln, pow, sin, sq } from '../src/kernel/exact.js'; import { newGame } from '../src/game.js'; import { PLAYERS } from '../src/admins.js';
const src = new URL('../src/', import.meta.url), near = (a, b, what) => assert.ok(Math.abs(a - b) <= 1e-13 * Math.max(1, Math.abs(b)), `${what}: ${a}, not ${b}`);

test('nothing in src/ uses mathematics or an order that engines may choose', () => {
  for (const f of readdirSync(src, { recursive: true }).filter(f => f.endsWith('.js'))) { const s = readFileSync(new URL(f.replaceAll('\\', '/'), src), 'utf8').replace(/\/\*[\s\S]*?\*\//g, '').replace(/(^|[;\s])\/\/.*$/gm, '$1');
    const bad = s.match(/\*\*|\bMath\s*\.\s*(?!(?:abs|ceil|floor|round|trunc|sign|min|max|imul|sqrt|PI)\b)\w+|\bMath\s*\[|\{[^}]*\}\s*=\s*Math\b|localeCompare|\btoLocale\w+|\bIntl\b/); assert.ok(!bad, `${f}: ${bad?.[0]} (use src/kernel/exact.js)`); }
});
test('the functions of our own are right', () => {
  for (let x = -20; x <= 20; x += 0.37) { near(exp(x), Math.exp(x), `exp ${x}`); near(sin(x), Math.sin(x), `sin ${x}`); assert.equal(sq(x), x * x); }
  for (let x = 0.01; x < 60; x += 0.13) { near(ln(x), Math.log(x), `ln ${x}`); near(pow(x, 0.65), x ** 0.65, `pow ${x}`); }
  for (let n = 0; n <= 30; n++) near(pow(1.11, n), 1.11 ** n, `1.11 to the ${n}`); assert.equal(pow(0, 0.65), 0); assert.equal(pow(0.7, 0), 1); near(pow(2, -3), 0.125, 'pow -3'); assert.equal(exp(0), 1); assert.equal(ln(1), 0);
});
// An order is only fixed if the comparison never gives NaN and never contradicts itself. Ties are fine: they keep their old order.
test('every sort in a run has a clear order', () => {
  const real = Array.prototype.sort, faults = new Set(); let on = true, turn = 0;
  Array.prototype.sort = function (f) { if (f && on && this.length > 1 && (this.length < 9 || turn++ % 7 === 0)) { on = false; const a = this.slice(0, 14), m = a.map(x => a.map(y => Math.sign(f(x, y)))), at = () => new Error().stack.split('\n').slice(3, 5).map(x => x.trim().split('/src/').pop()).join(' < ');
      for (let i = 0; i < a.length; i++) for (let j = 0; j < a.length; j++) { if (Number.isNaN(m[i][j])) faults.add(`NaN at ${at()}`); else if (m[i][j] + m[j][i] !== 0) faults.add(`contradiction at ${at()}`); else for (let k = 0; k < a.length; k++) if (m[i][j] <= 0 && m[j][k] <= 0 && m[i][k] > 0) faults.add(`circle at ${at()}`); } on = true; }
    return real.call(this, f); };
  try { for (const p in PLAYERS) for (let i = 0; i < 3; i++) { const g = newGame('sort' + i); while (!g.told().over) { PLAYERS[p](g); g.play(); } } } finally { Array.prototype.sort = real; }
  assert.deepEqual([...faults], []);
});
