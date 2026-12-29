// node tools/check.js <pack> [--with a,b] [--all] [--seeds 12] [--admin soft]   Tests one pack on top of core, against core without it.
import { readdirSync, readFileSync } from 'node:fs';
import { load, packs } from '../src/load.js'; import { run } from '../src/kernel/sim.js'; import { ADMINS } from '../src/admins.js'; import { richness } from '../src/story.js';
const args = process.argv.slice(2), opt = (k, d) => { const i = args.indexOf(k); return i < 0 ? d : args[i + 1]; }, all = args.includes('--all');
const pack = args[0]?.startsWith('--') ? undefined : args[0]; if (!pack && !all) { console.log('usage: node tools/check.js <pack> [--with a,b] [--all] [--seeds 12]\npacks:', packs().join(', ')); process.exit(1); }
const N = +opt('--seeds', 12), base = [...new Set(['core', ...(opt('--with', '') || '').split(',').filter(Boolean)])], withP = all ? packs() : [...new Set([...base, pack])], without = all ? packs().filter(p => p !== pack && (pack || p === 'core')) : base.filter(p => p !== pack);
let fail = 0; const bad = m => { fail++; console.log('FAIL  ' + m); };
if (pack) for (const f of readdirSync(new URL(`../src/rules/${pack}/`, import.meta.url)).filter(f => f.endsWith('.js'))) { const s = readFileSync(new URL(`../src/rules/${pack}/${f}`, import.meta.url), 'utf8');
  if (/Math\.random|Date\.now|new Date/.test(s)) bad(`${f}: use the r() you are given, not Math.random or the clock`); for (const m of s.matchAll(/from\s+['"]([^'"]+)['"]/g)) if (m[1] !== '../../api.js' && !m[1].startsWith('./')) bad(`${f}: import only from ../../api.js or ./ (found ${m[1]})`); }
let A, B; try { A = await load(withP); B = without.length ? await load(without) : A; } catch (e) { console.log('FAIL  ' + e.message); process.exit(1); }
const KEYS = ['grievance', 'militancy', 'belief', 'trust', 'efficacy', 'fear', 'hope', 'strain', 'reserves', 'health'];
function measure(R, admin, probe) { const T = {}, fired = {}; const add = (k, v) => T[k] = (T[k] || 0) + v / N; let samples = [];
  for (let i = 0; i < N; i++) { const w = run('c' + i, 30, ADMINS[admin], R, { hook: probe && (w => { for (const p of w.people) for (const k in p.s) if (!(p.s[k] >= 0 && p.s[k] <= 1)) throw new Error(`day ${w.day}: ${p.name}.${k} is ${p.s[k]}`); }) });
    for (const k in w.stats) fired[k] = (fired[k] || 0) + w.stats[k] / N; const L = w.people.filter(p => !p.dead && !p.gone), ad = w.people.filter(p => p.t.age >= 16);
    add('dead', w.people.filter(p => p.dead).length); add('gone', w.people.filter(p => p.gone).length); for (const t of ['arrest', 'theft', 'inform', 'attack', 'sabotage', 'strike', 'speak']) add(t, w.ev.filter(e => e.type === t).length);
    for (const k of KEYS) { const x = L.map(p => p.s[k]), m = x.reduce((a, b) => a + b, 0) / (x.length || 1); add('~' + k, m); add('sd ' + k, Math.sqrt(x.reduce((a, b) => a + (b - m) ** 2, 0) / (x.length || 1))); }
    add('richness', ad.reduce((s, p) => s + richness(w, p), 0) / ad.length); for (const p of w.people) for (const d of p.diary) if (d.by?.split('/')[0] === pack) { samples.push(`seed c${i} day ${d.day} ${p.name}: ${d.text}`); if (/undefined|NaN|\[object/.test(d.text)) bad(`broken text from ${d.by}: ${d.text}`); } }
  return { T, fired, samples }; }
const key = (r, a) => JSON.stringify(run('det', 20, ADMINS[a], r).people.map(p => [p.s, p.diary.length]));
try { if (key(A, 'squeeze') !== key(A, 'squeeze')) bad('not deterministic: same seed gave two different runs'); } catch (e) { bad(e.stack.split('\n').slice(0, 5).join('\n')); process.exit(1); }
const f = x => x.toFixed(Math.abs(x) < 2 ? 2 : 1), total = {}; let smp = [];
const only = opt('--admin'), admins = only ? only.split(',') : Object.keys(ADMINS);
for (const a of admins) { let x, y; try { x = measure(A, a, true); y = measure(B, a); } catch (e) { bad(`[${a}] ` + e.stack.split('\n').slice(0, 6).join('\n')); continue; } for (const k in x.fired) total[k] = (total[k] || 0) + x.fired[k] / admins.length; smp.push(...x.samples);
  console.log(`\n${a}: ` + Object.keys(x.T).filter(k => !k.startsWith('sd ')).map(k => `${k} ${f(y.T[k])}${Math.abs(x.T[k] - y.T[k]) >= 0.01 ? '->' + f(x.T[k]) : ''}`).join(' | '));
  if (x.T.dead > 25) bad(`[${a}] ${f(x.T.dead)} of 50 dead: the district is wiped out`); for (const k of KEYS) if (x.T['sd ' + k] < 0.6 * y.T['sd ' + k] && y.T['sd ' + k] > 0.05) bad(`[${a}] everyone converges on ${k}: spread ${f(y.T['sd ' + k])} -> ${f(x.T['sd ' + k])}`); }
if (pack) { console.log('\nTimes fired per 30-day run (average over administrators; links show total push):'); for (const d of Object.values(A.all).filter(d => d.pack === pack && !['param', 'sign'].includes(d.kind))) console.log(`  ${d.kind.padEnd(9)} ${d.id.padEnd(28)} ${f(total[d.key] || 0)}${total[d.key] ? '' : '   <- NEVER FIRES'}`);
  console.log('\nLines this pack wrote (sample):'); const step = Math.max(1, Math.floor(smp.length / 14)); for (let i = 0; i < smp.length && i / step < 14; i++) if (i % step === 0) console.log('  ' + smp[i]); console.log(`  (${f(smp.length / N / admins.length)} lines per run)`); }
console.log(fail ? `\n${fail} FAILURE(S)` : '\nOK'); process.exit(fail ? 1 : 0);
