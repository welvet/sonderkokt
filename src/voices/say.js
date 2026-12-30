// How one person calls another, and how a template becomes a line.
import { kin } from '../kernel/world.js';
export const cap = s => s.replace(/(^|[.?!] )("?)([a-z])/g, (m, a, q, c) => a + q + c.toUpperCase());
const he = p => p.sex === 'f' ? 'she' : 'he', his = p => p.sex === 'f' ? 'her' : 'his', him = p => p.sex === 'f' ? 'her' : 'him';
const isParent = (p, of) => of.ties[p.id]?.kind === 'parent';
export const isKin = (p, id) => { const t = p.ties[id]; return !!t && kin(t); };
// To their face. Parents are not called by name.
export const address = (s, l) => isParent(l, s) ? l.sex === 'f' ? 'Mum' : 'Dad' : l.name;
// Behind their back: Mum only within the family, otherwise my mother, your mother, or the name.
export const about = (s, l, x) => { const m = x.sex === 'f' ? 'mother' : 'father';
  if (isParent(x, s)) return l && (isParent(x, l) || (isKin(l, x.id) && isParent(l, s))) ? cap(m === 'mother' ? 'mum' : 'dad') : l && l.household === s.household && l.household === x.household ? cap(m === 'mother' ? 'mum' : 'dad') : `my ${m}`;
  return l && isParent(x, l) && l.t.age < 16 ? `your ${m}` : x.name; };

export const MAX = 60;
const POOL = {};
// "a / b" is a line and its answer. A sign in front says who would talk like that; < turns it round, and the other one begins.
export function parse(lines) { for (const [k, text] of Object.entries(lines)) { if (POOL[k]) throw new Error(`two pools called ${k}`);
  POOL[k] = text.split('\n').filter(Boolean).map(t => { const sign = '*+!~<'.includes(t[0]) ? t[0] : ''; return { id: t, sign, parts: t.slice(sign.length).split(' / ') }; }); } }
// Lines for one way of speaking (lines/ways.js) join the pools they name; answers get pools of their own.
export function parseWays(lines, names) { for (const [ks, text] of Object.entries(lines)) { const all = text.split('\n').filter(Boolean).map(t => ({ id: t.slice(2), way: names[t[0]], any: t[0] === 'a', sign: '', parts: [t.slice(2)] })); for (const k of ks.split('|')) POOL[k] = (POOL[k] ?? []).concat(all); } }
export const pool = k => POOL[k];
export const pools = POOL;

const FITS = { '<': p => p.t.age > 12, '': p => p.t.age > 12, '*': p => p.t.age <= 12, '+': p => p.t.age > 57, '!': p => p.t.age > 12 && (p.t.volatile > 0.55 || p.s.anger > 0.45 || p.t.bold > 0.65), '~': p => p.t.age > 12 && p.t.bold < 0.45 };
export const fits = (t, p) => FITS[t.sign](p);

const ONES = 'no one two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen sixteen seventeen eighteen nineteen'.split(' '), TENS = '- - twenty thirty forty fifty sixty seventy eighty ninety'.split(' ');
// People say their numbers. Papers write them.
export const spoken = v => { const n = Number(v); return !Number.isInteger(n) || n < 0 || n > 99 ? v : n < 20 ? ONES[n] : TENS[Math.floor(n / 10)] + (n % 10 ? '-' + ONES[n % 10] : ''); };

// Every slot must be known, or the template is not used: that is how a template asks for what it needs.
export function fill(t, slots) {
  const out = []; for (const part of t.parts) { let ok = true; const s = part.replace(/\{(\w+)\}/g, (m, k) => { const v = slots[k]; if (v === undefined || v === null || v === '') ok = false; return v; }); if (!ok) return null; out.push(cap(s)); } return out; }
export function slotsOf(w, s, l, { x, y, v, slots = {} } = {}) {
  const P = id => w.people[id], o = {};
  if (l) { o.l = address(s, l); o.last = l.last; }
  if (x !== undefined && x !== null) { const X = P(x); Object.assign(o, { himself: X.sex === 'f' ? 'herself' : 'himself', x: s ? about(s, l, X) : X.name, he: he(X), him: him(X), his: his(X), He: cap(he(X)), His: cap(his(X)) }); }
  if (y !== undefined && y !== null) o.y = s ? about(s, l, P(y)) : P(y).name;
  if (v !== undefined && v !== null && s) o.vn = v === s.id ? 'my name' : v === l?.id ? 'your name' : `${about(s, l, P(v))}'s name`;
  if (v !== undefined && v !== null && s && v !== s.id) o.v = v === l?.id ? 'you' : about(s, l, P(v));
  if (s) { const kids = w.people.filter(q => s.ties[q.id]?.kind === 'child' && q.t.age < 14 && !q.dead && !q.gone && !q.held && q.id !== l?.id && q.id !== x && q.id !== y).sort((a, b) => a.t.age - b.t.age); if (kids[0]) o.kid = kids[0].name; o.b = s.block; }
  if (s) { const at = w.people.filter(q => q.household === s.household && q.id !== s.id && q.id !== l?.id && q.id !== x && q.id !== y && !q.dead && !q.gone && !q.held).sort((a, b) => (s.ties[b.id]?.warmth ?? 0) - (s.ties[a.id]?.warmth ?? 0) || a.id - b.id); if (at[0]) o.r = about(s, null, at[0]); }
  if (l) { const kids = w.people.filter(q => l.ties[q.id]?.kind === 'child' && q.t.age < 14 && !q.dead && !q.gone && q.id !== s?.id); if (kids[0] && !isKin(s, kids[0].id)) o.kid2 = kids[0].name; }
  return { ...o, ...slots };
}
