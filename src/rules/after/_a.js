import { P, clamp, tie, kin, learn, he, his, him, Cap, push } from '../../api.js';
export * from '../../api.js';
// What is still open between two people after a betrayal. Kept in w.after until it ends: { k, a, b, ev, day, due, shut }.
export const here = p => !p.dead && !p.gone, loose = p => here(p) && !p.held, adult = p => p.t.age >= 16;
export const warm = (p, q) => p.ties[q.id]?.warmth || 0;
export const best = (a, f) => a.reduce((m, x) => (m === null || f(x) > f(m) ? x : m), null);
export const bump = (p, q, dw, dt = 0) => { const t = tie(p, q.id); t.warmth = clamp(t.warmth + dw, -1, 1); t.trust = clamp(t.trust + dt); };
export const isKin = (p, q) => kin(p.ties[q.id] || {});
export const open = (w, k, o) => { const t = { k, day: w.day, ...o }; (w.after ??= []).push(t); return t; };
export const threads = (w, k, f = () => true) => (w.after || []).filter(t => t.k === k && !t.shut && f(t));
export const shut = (t, how) => { t.shut = how; };
export const knows = (p, ev, actor) => p.knows.some(k => k.ev === ev && (actor === undefined || k.actor === actor));
export const forget = (p, ev, actor) => { p.knows = p.knows.filter(k => k.ev !== ev || k.actor !== actor); };
// The deed has been said to a face, so it is no longer there to be confessed.
export const spoken = (p, ev) => { for (const s of p.sins ?? []) if (s.ev === ev) s.told = true; };
export const claim = (e, by, to, act, o = {}) => { (e.claims ??= []).push({ by: by.id, to: to?.id ?? to ?? null, act, believes: true, mood: 'flat', ...o }); return e; };
export const quiet = (p, who) => { if (p.goal && ['avenge', 'truth'].includes(p.goal.kind) && (who === undefined || p.goal.who === undefined || p.goal.who === who)) p.goal = { kind: 'quiet' }; };
// Why somebody gave a name, as they would put it themselves: from the claim the report carries.
export const reason = (s, by) => { const y = s.claims?.find(c => c.by === by.id)?.why; return s.place === 'cells' ? ['fear', `They had asked all night, with their fists`] : y === 'hunger' ? [y, `There had been nothing on the table`] : y === 'fear' ? [y, `Somebody else would have said it first`] : y === 'duty' ? [y, `It said on the wall that one must`] : y === 'greed' ? [y, `It had been two days' bread`] : y === 'spite' ? [y, `It had been a bad week, and an old quarrel`] : ['fear', `It had seemed a small thing to say`]; };
