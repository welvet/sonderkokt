// Timed modifiers on a person, a group or the whole city, plus the event scheduler and reactions.
import { stream, shuffle, clamp } from './rng.js';
import { push } from './engine.js';
import { resolve, canBe, homeOf, bring, mark, meetingPlace } from './places.js';
export const count = (w, key, n = 1) => { w.stats[key] = (w.stats[key] || 0) + n; };
export const within = (w, key, f) => { const was = w.now; w.now = key; try { return f(); } finally { w.now = was; } };
// Groups are named strings: 'block:C', 'household:3', 'post:farm', 'faction:door'
export const groupsOf = p => [`block:${p.block}`, `household:${p.household}`, p.post && `post:${p.post}`, p.faction && `faction:${p.faction}`].filter(Boolean);
export const members = (w, g) => w.people.filter(p => !p.dead && !p.gone && groupsOf(p).includes(g) && (w.run?.pull !== true || !w.run.place || p.held || canBe(w, p, w.run.place))); // while an event runs at a place: the members who can be there
export const allGroups = w => [...new Set(w.people.filter(p => !p.dead && !p.gone).flatMap(groupsOf))].sort();
const slot = (w, t) => t === 'city' ? (w.mods ??= []) : typeof t === 'string' ? ((w.gmods ??= {})[t] ??= []) : (t.mods ??= []);
export function attach(w, target, id, { days, strength = 1, cause, data } = {}) {
  const d = w.rules.modifiers[id]; if (!d) throw new Error(`no modifier "${id}"`); const list = slot(w, target), old = list.find(m => m.id === id);
  if (old && d.stack !== 'stack') { if (d.stack === 'ignore') return old; old.left = Math.max(old.left, days ?? d.days ?? 5); old.strength = Math.max(old.strength, strength); return old; }
  const m = { id, left: days ?? d.days ?? 5, strength, cause: cause ?? d.key, data, since: w.day }; list.push(m); count(w, d.key); within(w, d.key, () => d.start?.(w, target, m)); return m;
}
export const detach = (w, target, id) => { const l = slot(w, target), i = l.findIndex(m => m.id === id); if (i >= 0) { const [m] = l.splice(i, 1), d = w.rules.modifiers[id]; within(w, d.key, () => d.end?.(w, target, m)); } };
export const has = (w, target, id) => slot(w, target).some(m => m.id === id);
export const modsOn = (w, p) => [...(p.mods || []), ...groupsOf(p).flatMap(g => w.gmods?.[g] || []), ...(w.mods || [])];
// World factors a modifier may scale: grown, made, power, cold, levy, fuel, count (what the harvest counter prints, against what was grown)
export function factor(w, k, post) { let x = 1; for (const m of [...(w.mods || []), ...(post ? w.gmods?.[`post:${post}`] || [] : [])]) { const v = w.rules.modifiers[m.id].world?.[k]; if (v !== undefined) x *= 1 + (v - 1) * m.strength; } return x; }
export function applyMods(w) {
  for (const p of w.people) if (!p.dead && !p.gone) { p.traitMul = null; for (const m of modsOn(w, p)) { const d = w.rules.modifiers[m.id]; if (d.if && !d.if(w, p, m)) continue;
    for (const [k, v] of Object.entries(d.push || {})) push(p, k, (typeof v === 'function' ? v(w, p, m) : v) * m.strength, m.cause);
    for (const [k, v] of Object.entries(d.trait || {})) (p.traitMul ??= {})[k] = (p.traitMul?.[k] ?? 1) * (1 + (v - 1) * m.strength); } }
  const tick = (t, l) => { for (const m of [...l]) if (--m.left <= 0) detach(w, t, m.id); };
  for (const p of w.people) if (p.mods) tick(p, p.mods); for (const g in w.gmods || {}) tick(g, w.gmods[g]); if (w.mods) tick('city', w.mods);
}
export function runHooks(w, phase) { for (const d of w.rules.hooks[phase] || []) { const at = f => { const run = runAt(w, d, null, false, f); mark(w, run, run.kind); };
  if (d.run) at(() => d.run(w, stream(w.seed, w.day, d.key))); if (d.each) for (const p of w.people) if (!p.dead && !p.gone) at(() => d.each(w, p, stream(w.seed, w.day, p.id, d.key))); count(w, d.key); } }
// A rule runs somewhere. pull: the people its events and lines are about come there, if nothing else has claimed them.
// pull 'event': only the people an event names come. For news that finds everybody else where they are.
export function runAt(w, d, place, pull, f) { const was = w.run, run = w.run = { kind: d.scene ?? d.id, doing: d.kind === 'event' ? d.doing : undefined, place, pull, evs: [], who: new Set(), weight: 0 }; try { within(w, d.key, f); } finally { w.run = was; } return run; }
// Without a place of its own, an event about a person or a household is at home, a pair meets at the second one's home, a post is at work.
function eventPlace(w, d, s) {
  if (d.place !== undefined) return typeof d.place === 'function' ? resolve(w, d.place(w, ...s) ?? null) : resolve(w, d.place, ...(d.scope === 'group' ? [s[1].find(p => !p.held) ?? s[1][0]] : s));
  if (d.scope === 'person') return homeOf(w, s[0]); if (d.scope === 'pair') return homeOf(w, s[1]); if (d.scope !== 'group') return null;
  const [k, v] = s[0].split(':'); return k === 'household' ? homeOf(w, s[1][0]) : k === 'post' ? v : k === 'block' ? `yard:${v}` : meetingPlace(v);
}
// Runs the events of one part of the day. An event belongs to the evening unless it says otherwise.
export function runEvents(w, part = 'evening') {
  const cands = [];
  for (const d of w.rules.events) { if ((d.part ?? 'evening') !== part) continue; const r = stream(w.seed, w.day, d.key), A = w.people.filter(p => !p.dead && !p.gone);
    const subj = d.scope === 'person' ? A.map(p => [p]) : d.scope === 'pair' ? A.flatMap(p => Object.keys(p.ties).map(id => w.people[id]).filter(q => !q.dead && !q.gone).map(q => [p, q])) : d.scope === 'group' ? allGroups(w).filter(g => !d.group || g.startsWith(d.group + ':')).map(g => [g, members(w, g)]) : [[]];
    let n = 0; for (const s of shuffle(r, subj)) { if (n >= (d.max ?? 1)) break; const id = d.key + '|' + s.map(x => x?.id ?? (typeof x === 'string' ? x : '')).join(); if (d.cooldown && (w.evcd[id] ?? -999) + d.cooldown >= w.day) continue; if (d.once && w.evcd[id] !== undefined) continue;
      const c = (typeof d.chance === 'function' ? within(w, d.key, () => d.chance(w, ...s)) : d.chance) || 0; if (c > 0 && r() < c * (w.opts.eventRate ?? 1)) { cands.push({ d, s, id, r, k: r() / (d.weight ?? 1) }); n++; } } }
  // Personal and pair events share a daily budget so that packs cannot drown each other out.
  cands.sort((a, b) => a.k - b.k); 
  // An earlier event of the same day may have changed things, so the condition is asked again before the event runs.
  for (const { d, s, id, r } of cands) { if (d.scope === 'group') s[1] = members(w, s[0]); if (s.some(x => x?.dead || x?.gone || x?.length === 0) || (typeof d.chance === 'function' && !(within(w, d.key, () => d.chance(w, ...s)) > 0))) continue; const here = eventPlace(w, d, s);
    // Nobody can be in two places: whoever is already claimed elsewhere is not part of it. The held are left to the rule.
    if (here && d.scope === 'group') { s[1] = s[1].filter(p => p.held || canBe(w, p, here)); if (!s[1].some(p => !p.held)) continue; if (typeof d.chance === 'function' && !(within(w, d.key, () => d.chance(w, ...s)) > 0)) continue; }
    if (['person', 'pair'].includes(d.scope)) { if (!here || (d.place === undefined && s[0].held)) { /* the rule knows what it wants with a prisoner */ } else if (s.some(p => !p.held && !canBe(w, p, here))) continue; if (++w.small > (w.opts.eventBudget ?? 6)) continue; }
    let ran = false; const run = runAt(w, d, here, d.bring ?? true, () => { if (here && typeof d.chance === 'function' && !(d.chance(w, ...s) > 0)) return; ran = true; w.evcd[id] = w.day; count(w, d.key); // asked once more, now that free() names only those who can be there
      for (const p of (here && d.cast?.(w, ...s)) || []) if (p && bring(w, p, here, 'work')) w.run.who.add(p.id); return d.run(w, ...s, r); }); if (!ran) continue;
    if (d.cast && run.who.size) run.weight = Math.max(run.weight, 3); mark(w, run, run.kind); }
}
// Reactions run after the phase that caused them, never in the middle of it.
export function flush(w) { let guard = 0; while (w.queue.length && guard++ < 500) { const e = w.queue.shift(); for (const d of [...(w.rules.reactions[e.type] || []), ...(w.rules.reactions['*'] || [])]) { count(w, d.key); within(w, d.key, () => d.run(w, e, stream(w.seed, w.day, e.id, d.key))); } } }
export { clamp };
