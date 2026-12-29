// The language leaves the last digits of Math.exp, log, sin and ** to each engine. A run is replayed from its orders, so every engine has to
// reach the same numbers. These use only + - * / and Math.floor, which are exact everywhere. test/exact.test.js forbids the others in src/.
const LN2 = 0.6931471805599453, TAU = 6.283185307179586;
export const sq = x => x * x;
export function exp(x) {
  if (x < -745) return 0; if (x > 709) return Infinity; const k = Math.floor(x / LN2 + 0.5), y = x - k * LN2; let t = 1, s = 1; for (let i = 1; i < 18; i++) { t = t * y / i; s += t; }
  for (let i = 0; i < k; i++) s *= 2; for (let i = 0; i > k; i--) s /= 2; return s;
}
export function ln(x) {
  if (!(x > 0)) return x === 0 ? -Infinity : NaN; if (x === Infinity) return x; let k = 0; while (x > 1.5) { x /= 2; k++; } while (x < 0.75) { x *= 2; k--; }
  const y = (x - 1) / (x + 1), z = y * y; let t = y, s = 0; for (let i = 1; i < 40; i += 2) { s += t / i; t *= z; } return 2 * s + k * LN2;
}
export function pow(x, n) {
  if (n === Math.floor(n) && Math.abs(n) < 1000) { let s = 1; for (let i = Math.abs(n); i > 0; i--) s *= x; return n < 0 ? 1 / s : s; }
  return x === 0 ? (n > 0 ? 0 : Infinity) : exp(n * ln(x));
}
export function sin(x) { x -= TAU * Math.floor(x / TAU + 0.5); const z = x * x; let t = x, s = x; for (let i = 2; i < 30; i += 2) { t = -t * z / (i * (i + 1)); s += t; } return s; }
