import { sq } from './exact.js';
import { clamp } from './rng.js';

const add = (L, k, v) => { L[k] = (L[k] || 0) + v; };
export const top = (p, key, n = 3) => Object.entries(p.led[key] || {}).filter(e => e[1] > 0.004).sort((a, b) => b[1] - a[1]).slice(0, n);

// Every change is attributed. cause = event id (number), another state (its own causes are inherited), or a plain word.
export function push(p, key, delta, cause) {
  if (!delta || p.dead) return 0;
  const s = p.s[key], d = delta > 0 ? delta * (1 - s) : delta * s;
  p.s[key] = clamp(s + d);
  const L = p.led[key], sign = d;
  if (typeof cause === 'number') add(L, 'e' + cause, sign);
  else if (p.led[cause]) {
    const src = top(p, cause, 4), sum = src.reduce((a, e) => a + e[1], 0);
    if (!src.length) add(L, cause, sign); else for (const [k, v] of src) add(L, k, sign * v / sum);
  } else add(L, cause || 'life', sign);
  return d;
}
// Signed ledgers: beliefs that FALL need their causes too.
export const topDown = (p, key, n = 3) => Object.entries(p.led[key] || {}).filter(e => e[1] < -0.004).sort((a, b) => a[1] - b[1]).slice(0, n);

export function eff(p, k) {
  const t = clamp((p.t[k] ?? 0) * (p.traitMul?.[k] ?? 1)), s = p.s;
  if (k === 'scruple') return t * (1 - 0.5 * s.reserves) * (1 - 0.3 * s.numb);
  if (k === 'compassion') return t * (1 - 0.4 * s.numb) * (1 - 0.3 * s.hunger);
  if (k === 'bold') return clamp(t + (s.grief > 0.5 ? 0.35 * s.grief : 0) + 0.2 * s.militancy);
  return t;
}
export function relax(w, p) {
  for (const [k, d] of Object.entries(w.rules.params)) {
    if (d.trait || !d.tau) continue;
    const b = typeof d.base === 'function' ? d.base(p) : d.base;
    p.s[k] = clamp(p.s[k] + (b - p.s[k]) / d.tau);
    const L = p.led[k]; for (const c in L) { L[c] *= 1 - 1 / d.tau; if (Math.abs(L[c]) < 0.001) delete L[c]; }
  }
}
export function links(w, p) {
  const snap = { ...p.s };
  for (const { key, from, to, weight, over = 0, gain, when } of w.rules.links) {
    const x = (snap[from] ?? p.t[from]) - over; if (x > 0 && (!when || when(w, p))) { const d = push(p, to, weight * x * (gain ? gain(p) : 1), from); w.stats[key] = (w.stats[key] || 0) + Math.abs(d); }
  }
}
// The pain fork. Hunger, loss and humiliation share one pool; belief decides what it becomes.
// Shares are sharpened (squared), so most people lean one way instead of doing a little of everything,
// and each road deepens itself: rebels learn whom to blame, the devoted unlearn it, the broken stop trying.
export function fork(p) {
  const s = p.s, parts = { grief: 0.8 * s.grief, strain: 0.5 * s.strain, shame: 0.3 * s.shame };
  const pain = parts.grief + parts.strain + parts.shame - 0.2 * s.hope;
  const P = Math.max(0, pain - 0.15); p.pain = pain; if (!P) { p.fork = null; return; }
  const rebel = sq(s.blame * s.efficacy), brk = sq(0.62 * (1 - s.efficacy)), devote = sq((1 - s.blame) * p.t.conform);
  const sum = rebel + brk + devote || 1, tot = parts.grief + parts.strain + parts.shame;
  p.fork = { rebel: rebel / sum, brk: brk / sum, devote: devote / sum };
  for (const [src, v] of Object.entries(parts)) {
    const f = P * v / tot;
    push(p, 'militancy', 0.4 * f * p.fork.rebel, src);
    push(p, 'grievance', 0.20 * f * p.fork.rebel, src);
    push(p, 'blame', 0.15 * f * (p.fork.rebel - p.fork.devote), src);
    push(p, 'efficacy', -0.5 * f * p.fork.brk, src);
    push(p, 'belief', 0.45 * f * p.fork.devote, src);
    push(p, 'belief', -0.20 * f * p.fork.rebel, src);
  }
}
