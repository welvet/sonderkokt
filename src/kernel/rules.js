// Turns plain rule definitions into one rule set. No file access here, so it also runs in a browser.
import { PLACES } from '../map.js';
export const KINDS = ['param', 'link', 'action', 'modifier', 'event', 'reaction', 'hook', 'line', 'sign', 'past', 'ask', 'deal'];
export const PHASES = ['morning', 'work', 'evening', 'night', 'sleep', 'end'];
export const BRING = [undefined, true, false, 'event'];
export const SCOPES = ['person', 'pair', 'group', 'city', 'capital'];
export function buildRules(defs, { disable = [] } = {}) {
  const R = { all: {}, params: {}, links: [], actions: {}, modifiers: {}, events: [], reactions: {}, hooks: {}, lines: [], signs: [], pasts: {}, asks: {}, deal: null }, bad = [];
  const off = new Set([...disable, ...defs.map(d => d.replaces).filter(Boolean)]);
  for (const d of defs) {
    const key = `${d.pack}/${d.id}`, err = m => bad.push(`${key}: ${m}`);
    if (!d.id) { err('missing id'); continue; } if (!KINDS.includes(d.kind)) { err(`unknown kind "${d.kind}"`); continue; }
    if (off.has(key)) continue; if (R.all[key]) { err('duplicate id'); continue; }
    d.key = key; R.all[key] = d; const fn = (...ks) => ks.forEach(k => typeof d[k] !== 'function' && err(`${k}() is required`));
    if (d.part !== undefined && (d.kind !== 'event' || !PHASES.slice(0, 5).includes(d.part))) err(`part is for events and must be a part of the day`); if (!BRING.includes(d.bring)) err(`bring must be true, false or 'event'`); if (typeof d.place === 'string' && !PLACES[d.place] && !/^(their )?(home|post|stairs|yard|here)$/.test(d.place)) err(`unknown place "${d.place}"`);
    const uniq = (o, v = d) => { if (o[d.id]) err(`id "${d.id}" already used by ${o[d.id].key}`); else o[d.id] = v; };
    if (d.kind === 'param') uniq(R.params);
    if (d.kind === 'link') R.links.push(d);
    if (d.kind === 'action') { fn('can', 'terms', 'do'); uniq(R.actions); }
    if (d.kind === 'modifier') { if (!d.label) err('label is required'); uniq(R.modifiers); }
    if (d.kind === 'event') { fn('run'); if (!SCOPES.includes(d.scope)) err(`scope must be one of ${SCOPES}`); if (d.chance === undefined) err('chance is required'); R.events.push(d); }
    if (d.kind === 'reaction') { fn('run'); if (!d.on) err('on is required'); (R.reactions[d.on] ??= []).push(d); }
    if (d.kind === 'hook') { if (!PHASES.includes(d.phase)) err(`phase must be one of ${PHASES}`); if (!d.run && !d.each) err('run() or each() is required'); (R.hooks[d.phase] ??= []).push(d); }
    if (d.kind === 'line') { fn('text'); R.lines.push(d); }
    if (d.kind === 'sign') { fn('when', 'text'); R.signs.push(d); }
    if (d.kind === 'past') { fn('init'); uniq(R.pasts); }
    if (d.kind === 'ask') { fn('raise', 'settle'); uniq(R.asks); }
    if (d.kind === 'deal') { fn('run'); if (R.deal) err('there is already one deal'); R.deal = d; }
  }
  for (const l of R.links) for (const k of [l.from, l.to]) if (!R.params[k]) bad.push(`${l.key}: unknown parameter "${k}"`);
  for (const l of R.lines) if (!R.params[l.param]) bad.push(`${l.key}: unknown parameter "${l.param}"`);
  for (const m of Object.values(R.modifiers)) for (const k in m.push || {}) if (!R.params[k]) bad.push(`${m.key}: unknown parameter "${k}"`);
  if (bad.length) throw new Error('Bad rules:\n  ' + bad.join('\n  '));
  return R;
}
