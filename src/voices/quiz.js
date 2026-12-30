// What somebody says at the police when they are asked about something. The player has to decide whether it is true, so nothing here reads a.lie:
// the same question with the same answer sounds the same, whether they mean it or not. test/voices-hidden.test.js checks that.
import { pool, slotsOf, fill, MAX, isKin } from './say.js';
import { suits } from './habits.js';
const AT = { theft: 'theft', hoard: 'hoard' };
// The pools for an answer, the most fitting first. Later ones are only for when nothing in the first can be said.
export function quizKeys(w, a) {
  const s = w.people[a.who], kind = a.about.kind, x = a.names ?? a.about.person, X = Number.isInteger(x) ? w.people[x] : null, home = X && X.household === s.household, base = `quiz.${kind}.${a.says}`;
  if (a.says === 'did') return [kind === 'theft' && (a.deed ?? 'theft') === 'theft' ? base : kind === 'bread' && !home && (a.deed ?? 'hoard') === 'hoard' ? base : `quiz.person.did.${AT[a.deed] ?? 'other'}`, 'quiz.did.any'].map(k => [k]);
  if (a.says === 'self') return [[kind === 'bread' ? `${base}.${a.deed ? AT[a.deed] ?? 'other' : 'hoard'}` : base], ['quiz.theft.self']];
  if (a.says === 'refuses' || a.says === 'nothing') return [[base, ...(a.again ? [`quiz.again.${a.says}`] : []), ...(a.says === 'nothing' && X && !home && !isKin(s, x) ? [`${base}.far`] : [])]];
  return [[base]];
}
export function makeQuiz() {
  const used = {}, by = {}; // how often a line was used, and by whom
  function answer(w, a, r, way, texts) {
    const s = w.people[a.who], l = Number.isInteger(a.by) ? w.people[a.by] : null, x = a.names ?? a.about.person, X = Number.isInteger(x) ? w.people[x] : null;
    const e = a.says === 'did' ? w.ev[w.ev[a.report]?.source] : null, slots = slotsOf(w, s, l, { x }), mate = slots.r && w.people.find(q => q.household === s.household && q.id !== s.id && !q.dead && !q.gone && !q.held && (slots.r === q.name || isKin(s, q.id)));
    if (mate) slots.rhe = mate.sex === 'f' ? 'she' : 'he'; if (typeof e?.did === 'function') slots.did = e.did(e.target === s.id ? 'me' : undefined); else if (typeof e?.did === 'string') slots.did = e.did;
    for (const keys of quizKeys(w, a)) { const ok = [];
      for (const k of keys) for (const t of pool(k) ?? []) { if (!(t.any || t.way === way) || !suits(t.id, s, X, l)) continue; const f = fill(t, slots); if (!f || f[0].length > MAX || w.people.some(q => (q.kept || q.id === s.id) && q.id !== x && f[0].includes(q.name))) continue;
        ok.push([-10 * (used[t.id] ?? 0) - (by[`${s.id}:${t.id}`] ? 50 : 0) - (texts.has(f[0]) ? 20 : 0) + (t.way ? 0.35 : 0) + r(), t.id, f[0], k]); }
      if (ok.length) { const [, id, text, key] = ok.sort((a, b) => b[0] - a[0])[0]; used[id] = (used[id] ?? 0) + 1; by[`${s.id}:${id}`] = true; return { text, key, id }; } }
    return null;
  }
  return { answer };
}
