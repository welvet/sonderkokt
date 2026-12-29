import { P, push, say, attach, has, phrase, causeIds, mind, vary, adult, close, he } from './_mind.js';
// Evidence does not weaken a believer. It is put somewhere, and it adds up.
const WEIGHT = { claim: p => 0.5 * p.s.hunger + 0.6 * p.s.reserves, shortage: () => 0.14, ignored: (p, e) => e.about === p.id ? 0.35 : 0,
  arrest: (p, e, w) => { const t = p.ties[e.target], s = e.source !== undefined && w.ev[e.source]; return t && t.warmth > 0.25 ? 0.35 * t.warmth * (s && (s.invented || s.wrong) ? 1.6 : 1) : 0; } };
const EXCUSE = { claim: ['the figure had been printed, and a printed figure was a printed figure', 'the bread they had announced must still be on its way'], shortage: ['the convoy must have been held up by snow'], ignored: ['the office had thousands of letters to read'], arrest: ['there would have been something in it, there always was', 'it was a mistake, and the office would find it'] };
export default [
  ...Object.keys(WEIGHT).map(on => ({ kind: 'reaction', id: `explain-${on}`, on, run: (w, e) => { for (const p of w.people) { if (p.dead || p.gone || p.held || !adult(p) || p.s.belief < 0.5 || mind(p).cracked) continue;
    const x = WEIGHT[on](p, e, w); if (x < 0.03) continue; push(p, 'excused', x, e.id); if (p.t.conform > 0.5) push(p, 'belief', 0.25 * x, e.id);
    if (x > 0.15 && p.s.belief > 0.6 && !p.once.mind_excuse) { const q = close(w, p, 0.2).find(adult); if (!q) continue; p.once.mind_excuse = w.day; say(w, p, `Told ${q.name} that ${vary(p, EXCUSE[on])}. ${q.name} said nothing.`, e.id, 3); } } } })),

  { kind: 'hook', id: 'faith-breaks', phase: 'sleep', each: (w, p) => { const m = mind(p); if (!adult(p) || p.held || m.cracked || p.s.excused < (m.zealot ? 0.68 : 0.64) || has(w, p, 'mind-zeal')) return;
    const src = causeIds(p, 'excused', 1)[0], y = phrase(w, p, 'excused');
    // The most obedient go the other way first, and make others pay for it.
    if (!m.zealot && p.t.conform > 0.64 && p.s.belief > 0.6 && p.s.trust > 0.2) { m.zealot = w.day; push(p, 'belief', 0.5, src); push(p, 'excused', -0.35, src); attach(w, p, 'mind-zeal', { cause: src });
      say(w, p, `Took down the Administrator's portrait, cleaned the glass, and hung it where it could be seen from the stairs${y ? `. All evening ${he(p)} had tried not to think about ${y}` : ''}.`, src, 4); return; }
    m.cracked = w.day; push(p, 'belief', m.zealot ? -0.75 : -0.55, src); push(p, 'blame', 0.4, src); push(p, 'trust', -0.3, src); push(p, 'excused', -0.8, src); p.once['l:core/belief-low'] ??= w.day;
    const told = (p.sins || []).filter(s => w.ev[s.ev].type === 'inform').pop();
    if (told) { push(p, 'shame', 0.7, told.ev); push(p, 'hope', -0.3, told.ev); }
    else if (p.s.efficacy > 0.45) push(p, 'militancy', 0.2, src); else push(p, 'hope', -0.3, src);
    say(w, p, `Took the Administrator's portrait off the wall${m.zealot ? ', the one that had faced the stairs' : ''}, and left the nail${y ? `. It was ${y} that ${he(p)} had not been able to explain` : ''}.${told ? ` It was for this that ${he(p)} had given them ${P(w, told.victim).name}.` : ''}`, src, 5); } },
];
