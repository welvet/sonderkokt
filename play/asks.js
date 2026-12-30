// Somebody wants a decision. First only a raised hand with their face, where they are; a click on it goes there and opens the choice. After
// the answer the person takes it in, and what came of it, at once or days later, is shown at its place before it can be read.
// Nothing here says what an answer is good for: a key has its words and the faces the office would think of.
import { reading } from './talk.js'; export { reading };
// When in its part a hand goes up, in seconds: somewhere between a tenth and a bit over half of it, always the same for the same run and
// choice, and early enough to answer and see it taken in. The first of a run comes early.
export function rises(u, seed, length, first) { if (first) return length * 0.1; let h = 2166136261; for (const c of `${seed}/${u.id}/${u.kind}`) h = Math.imul(h ^ c.charCodeAt(0), 16777619); h ^= h >>> 15; h = Math.imul(h, 2246822519); h ^= h >>> 13; const from = length * 0.1, to = Math.max(from, Math.min(length * 0.55, length - 20)); return from + (to - from) * ((h >>> 0) / 2 ** 32); }

// The plates and signs. S: what ui.js knows.
export function makeAskPlates({ S, el, key, icon, face, root, map, on }) {
  let plate = null, hand = null; const first = id => S.by.get(id)?.first;
  // Whom an option is about: the people it lists, or whoever it names.
  const whom = (u, o) => (o.people ?? [...new Set([...(u.people ?? []), ...S.by.keys()])].filter((id, i) => { const p = S.by.get(id); return p && (o.text.includes(p.name) || (i < (u.people?.length ?? 0) && new RegExp(`\\b${p.first}\\b`).test(o.text))); })).filter(id => S.by.has(id)).slice(0, 4);
  // In an order of its own for every question, or the place in the list would tell what silence stands for.
  const mixed = u => { const n = o => [...`${u.id}/${o.id}`].reduce((h, c) => Math.imul(h ^ c.charCodeAt(0), 16777619) >>> 0, 2166136261); return [...u.options].sort((a, b) => (n(a) * 7919) % 1009 - (n(b) * 7919) % 1009); };
  const clean = t => t.replace(/\.$/, '');
  return {
    hand(u, fn) { hand?.remove(); hand = null; if (!u) return null; const who = S.by.has(u.line.who) ? u.line.who : null; hand = el('button', 'sign hand call', icon('ask'), who === null ? null : face(who, 32)); hand.title = who === null ? 'Somebody wants an answer' : `${first(who)} wants an answer`; hand.setAttribute('aria-label', hand.title); hand.dataset.guide = 'ask'; hand.onclick = fn; map.append(hand); return hand; },
    choice(u, answer, close) { plate?.remove(); plate = null; if (!u) return; const p = S.by.get(u.line.who), shut = el('button', 'close', 'x'); shut.title = 'Put away'; shut.onclick = close;
      const l = mixed(u).map(o => { const b = key('', () => answer(o), 'option'), f = whom(u, o); b.append(el('b', '', clean(o.text)), f.length ? el('span', 'whose', f.map(id => el('span', '', face(id, 40), first(id)))) : ''); b.dataset.guide = 'answer'; return b; });
      plate = el('div', 'plate #urgent calm', el('div', 'asker1', p ? face(p.id, 84) : null, el('div', '', p ? el('div', 'nm', p.name) : null, p ? el('div', 'sub', `${p.age}, ${p.job}`) : null, el('p', '', `"${u.line.text}"`))), el('div', 'options', l), shut); root.append(plate); plate.tabIndex = -1; plate.dataset.of = u.id; plate.focus({ preventScroll: true }); },
    came(c, fn) { const b = el('button', 'say came', c.person !== null && c.person !== undefined && S.by.has(c.person) ? face(c.person) : icon('ask'), el('span', 'words', el('small', '', 'You were asked'), c.text)); b.onclick = fn; map.append(b); return b; },
  };
}

// On a card: what they asked, what was said, what came of it.
export const askedOf = (el, list) => list.length ? el('div', 'heard', el('label', 'l', 'Wanted an answer'), list.slice(-3).reverse().map(a => el('p', 'was-asked', el('small', 'topic', `Day ${a.day}`), `"${a.q}"`, el('span', 'mine', a.a ?? 'You said nothing.'), a.came?.map(t => el('span', 'since1', t))))) : null;

// What came of an answer: a small face at its place, or at the edge of the picture; once the place has been seen, the words, long enough to read.
export function makeCame({ ui, told, go }) {
  const list = [];
  return { list, add(c) { if (list.some(x => x.ask === c.ask && x.text === c.text)) return; const x = { ...c, seen: 0, e: null }; x.e = ui.came(c, () => go(x)); list.push(x); },
    // A new day: what was read goes, what nobody has seen yet waits, but not more than three.
    drop() { for (const x of list.slice()) if (x.told || list.length > 3) { x.e.remove(); list.splice(list.indexOf(x), 1); told(x); } },
    // at(x): puts the sign on the map and says whether its place is in the picture. lived is 0 while the clock stands still: then nothing that is being read goes away.
    update(dt, lived, at) { for (const x of list.slice()) { const open = x.seen > 1.2; x.e.classList.toggle('open', open); if (at(x) || open) x.seen += open ? lived : dt; if (open && !x.told) { x.told = true; told(x); } if (x.seen > 1.2 + reading(x.text) + 2) { x.e.remove(); list.splice(list.indexOf(x), 1); } } } };
}
