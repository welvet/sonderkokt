// Somebody wants a decision. First only a raised hand with their face, where they are; a click on it goes there and opens the choice. After
// the answer the person takes it in, and what came of it, at once or days later, is shown at its place before it can be read.
// Nothing here says what an answer is good for: a key has its words and the faces the office would think of.
import { reading } from './talk.js'; export { reading };
const PART = { morning: 'the morning', work: 'working hours', evening: 'the evening', night: 'the night', sleep: 'curfew' }, SOON = 40; // seconds, for the few that cannot wait
export const calm = u => u.kind.startsWith('ask-') && !u.soon, tight = u => u.kind.startsWith('ask-') && !!u.soon;

// The time left for a choice. calm: until its part of the day ends, and reading is free. tight: a short clock that nothing stops.
// Any other urgent choice: the clock of the day, and time spent reading counts too.
export const waits = (u, remaining, lag = 0) => tight(u) ? Math.min(remaining, SOON - lag) : calm(u) ? remaining : remaining - lag;
export const lags = (u, held) => tight(u) || (held && !calm(u)), whole = (u, remaining) => tight(u) ? Math.min(remaining, SOON) : remaining;

// When in its part a hand goes up, in seconds: somewhere between a tenth and a bit over half of it, always the same for the same run and
// choice, and early enough to answer and see it taken in. The first of a run comes early.
export function rises(u, seed, length, first) { if (first) return length * 0.1; let h = 2166136261; for (const c of `${seed}/${u.id}/${u.kind}`) h = Math.imul(h ^ c.charCodeAt(0), 16777619); h ^= h >>> 15; h = Math.imul(h, 2246822519); h ^= h >>> 13; const from = length * 0.1, to = Math.max(from, Math.min(length * 0.55, length - (tight(u) ? SOON + 8 : 20))); return from + (to - from) * ((h >>> 0) / 2 ** 32); }

// The plates and signs. S: what ui.js knows.
export function makeAskPlates({ S, el, key, icon, face, root, map, on }) {
  let plate = null, hand = null; const first = id => S.by.get(id)?.first, bar = () => el('span', 'left', el('i'));
  // Whom an option is about: the people it lists, or whoever it names.
  const whom = (u, o) => (o.people ?? [...new Set([...(u.people ?? []), ...S.by.keys()])].filter((id, i) => { const p = S.by.get(id); return p && (o.text.includes(p.name) || (i < (u.people?.length ?? 0) && new RegExp(`\\b${p.first}\\b`).test(o.text))); })).filter(id => S.by.has(id)).slice(0, 4);
  const clean = t => t.replace(/\.$/, '');
  return {
    hand(u, fn) { hand?.remove(); hand = null; if (!u) return null; const who = S.by.has(u.line.who) ? u.line.who : null; hand = el('button', 'sign hand' + (calm(u) ? '' : ' hot'), icon('ask'), who === null ? null : face(who, 32), bar()); hand.title = who === null ? 'Somebody wants an answer' : `${first(who)} wants an answer`; hand.setAttribute('aria-label', hand.title); hand.dataset.guide = 'ask'; hand.onclick = fn; map.append(hand); return hand; },
    choice(u, answer, close) { plate?.remove(); plate = null; if (!u) return; const p = S.by.get(u.line.who), quiet = u.options.find(o => o.id === u.silent), shut = el('button', 'close', 'x'); shut.title = 'Later'; shut.onclick = close;
      const l = u.options.map(o => { const b = key('', () => answer(o), 'option'), f = whom(u, o); b.append(el('b', '', clean(o.text)), f.length ? el('span', 'whose', f.map(id => el('span', '', face(id, 40), first(id)))) : ''); b.dataset.guide = 'answer'; return b; });
      plate = el('div', 'plate #urgent' + (calm(u) ? ' calm' : ''), bar(), shut, el('div', 'asker1', p ? face(p.id, 84) : null, el('div', '', p ? el('div', 'nm', p.name) : null, p ? el('div', 'sub', `${p.age}, ${p.job}`) : null, el('p', '', `"${u.line.text}"`))), el('div', 'options', l), el('div', 'silent', el('span', '', `If you say nothing: ${quiet?.text ?? ''}`), calm(u) ? el('span', '', `Waits until ${PART[u.until]}`) : null)); root.append(plate); l[0].focus({ preventScroll: true }); },
    left(f) { for (const e of [plate, hand]) if (e) e.querySelector('.left i').style.width = (Math.max(0, f) * 100).toFixed(1) + '%'; },
    came(c, fn) { const b = el('button', 'say came', c.person !== null && c.person !== undefined && S.by.has(c.person) ? face(c.person) : icon('ask'), el('span', 'words', el('small', '', 'You were asked'), c.text)); b.onclick = fn; map.append(b); return b; },
  };
}

// On a card: what they asked, what was said, what came of it.
export const askedOf = (el, list) => list.length ? el('div', 'heard', el('label', 'l', 'Wanted an answer'), list.slice(-3).reverse().map(a => el('p', 'was-asked', el('small', 'topic', `Day ${a.day}`), `"${a.q}"`, el('span', 'mine', a.a ?? 'You said nothing.'), a.came?.map(t => el('span', 'since1', t))))) : null;

// What came of an answer: a small face at its place, or at the edge of the picture; once the place has been seen, the words, long enough to read.
export function makeCame({ ui, told, go }) {
  const list = [];
  return { list, add(c) { if (list.some(x => x.ask === c.ask && x.text === c.text)) return; const x = { ...c, seen: 0, e: null }; x.e = ui.came(c, () => go(x)); list.push(x); },
    drop() { for (const x of list.splice(0)) { x.e.remove(); told(x); } },
    // at(x, open): puts the sign on the map and says whether its place is in the picture
    update(dt, at) { for (const x of list.slice()) { const open = x.seen > 1.2; x.e.classList.toggle('open', open); if (at(x) || open) x.seen += dt; if (open && !x.told) { x.told = true; told(x); } if (x.seen > 1.2 + reading(x.text) + 2) { x.e.remove(); list.splice(list.indexOf(x), 1); } } } };
}
