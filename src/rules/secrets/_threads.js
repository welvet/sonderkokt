// A thread is one buried thing: who keeps it, whom it concerns, and who has heard. Lives in w.sec.
import { clamp, push, tie, alive, kin, eff, P, he, his, him, Cap, event, say, learn, call, stream } from '../../api.js';
export { P, he, his, him, Cap, event, say, push, eff, alive, kin, call };

export const threads = w => (w.sec ??= []);
export const open = (w, kind, who, other, { label, did, offence = 0, ev, ...data }) => {
  const id = ev ?? event(w, 'secret', { secret: kind, actor: who.id, about: who.id, offence, label, did }).id;
  const t = { id: threads(w).length, kind, who: who.id, other: other?.id ?? null, ev: id, heard: {}, clue: 0, done: false, born: w.day, ...data };
  threads(w).push(t); return t;
};
export const kept = (w, p, kind) => threads(w).find(t => t.who === p.id && !t.done && (!kind || t.kind === kind));
export const warm = (q, id) => q.ties[id]?.warmth ?? 0;
export const adult = p => p.t.age >= 16;
export const here = p => !p.dead && !p.gone;
export const around = p => here(p) && !p.held;
export const heard = (t, q) => t.heard[q.id] !== undefined;
export const best = (a, f) => a.reduce((m, x) => (m === null || f(x) > f(m) ? x : m), null);
export const shift = (p, id, d) => { const t = tie(p, id); t.warmth = clamp(t.warmth + d, -1, 1); return t; };
export const homeOf = (w, p) => w.people.filter(q => q !== p && around(q) && q.household === p.household);
export const listener = (w, p) => best(homeOf(w, p).filter(adult), q => warm(q, p.id));
export const rnd = (w, ...k) => stream(w.seed, w.day, 'secrets', ...k);
export const mark = (q, t, from) => { if (!q.knows.some(k => k.ev === t.ev && k.actor === t.who)) { q.knows.push({ ev: t.ev, actor: t.who, day: t.born, from }); if (q.knows.length > 8) q.knows.shift(); } };

// What the secret is, as the end of "learned that ...".
export const WHAT = {
  letters: (w, t) => `${P(w, t.who).name} had been writing the letters ${P(w, t.other).name} got from ${his(P(w, t.other))} ${t.word}`,
  credit: (w, t) => `it had been ${P(w, t.other).name}, not ${P(w, t.who).name}, who went into the flooded pump house`,
  radio: (w, t) => `${P(w, t.who).name} had a wireless behind the tiles`,
  cuckoo: (w, t) => `${P(w, t.child).name} was not ${P(w, t.husband).name}'s child`,
  reporter: (w, t) => `${P(w, t.who).name} wrote reports on the district for the Capital`,
  buried: (w, t) => `the guard Halvard lay under the dye works floor, and that ${P(w, t.who).name} had put him there`,
  unread: (w, t) => `${P(w, t.who).name} could not read`,
  steps: (w, t) => `${P(w, t.who).name} did not know what any of the nine steps on the card were for`,
  margin: (w, t) => `the printed table had been wrong for years, and that ${P(w, t.who).name} had seen it at the start`,
  cells: (w, t) => `${P(w, t.who).name} had kept back a letter from the cells`,
  blamed: (w, t) => `${P(w, t.who).name} had taken the sacks that ${P(w, t.other).name} was blamed for`,
  words: (w, t) => `${P(w, t.who).name} had lied about what ${P(w, t.dead).name} said at the end`,
};
// The same, said by the keeper: their own name becomes a pronoun.
export const own = (w, t) => { const p = P(w, t.who); return WHAT[t.kind](w, t).replace(new RegExp(`\\b${p.name}\\b`), he(p)); };
const GRAVE = { buried: 1, reporter: 1, radio: 0.7, margin: 0.6, blamed: 0.6, credit: 0.5, cells: 0.4, cuckoo: 0.4, letters: 0.3, words: 0.3, steps: 0.2, unread: 0 };
export const wrongedBy = t => t.kind === 'cuckoo' ? t.husband : t.kind === 'buried' ? t.child : ['letters', 'cells', 'blamed', 'words'].includes(t.kind) ? t.other : null;

// The one the secret was kept from finds out. how: told | sleep | found | heard | guessed
const WRONGED = {
  letters(w, t, o, p, how) {
    const B = t.brother, soft = 0.6 * eff(o, 'compassion') + 0.5 * warm(o, p.id) - 0.5 * o.s.anger + (how === 'told' ? 0.12 : 0) > 0.5;
    push(o, 'grief', soft ? 0.3 : 0.6, t.ev); push(p, 'secrecy', -0.8, 'life'); t.done = true;
    if (soft) { shift(o, p.id, 0.25); push(p, 'hope', 0.3, t.ev);
      say(w, o, !here(p) ? `Knew now that ${B} was dead, and whose hand the letters had been in. Put them back in the tin, in order.` : `Knew now that ${B} was dead, and whose hand the letters were in. Wrote an answer to ${B} that evening all the same, and gave it to ${p.name} to post.`, t.ev, 5);
      if (here(p)) say(w, p, `${o.name} gave ${him(p)} a letter to post, addressed to ${B}, and held on to the envelope a moment too long.`, t.ev, 5); }
    else { shift(o, p.id, -1); push(o, 'anger', 0.5, t.ev); push(p, 'shame', 0.45, t.ev); const door = around(p);
      say(w, o, door ? `Went to ${p.name}'s door and pushed the letters back through it one at a time. ${B} had been dead since the first winter.` : `Took the letters out of the tin where ${he(o)} kept them and burned every one. ${B} had been dead since the first winter.`, t.ev, 5);
      if (door) say(w, p, `Listened to the letters come back through the door, eleven of them.`, t.ev, 5); }
  },
  cuckoo(w, t, h, p, how) {
    const c = P(w, t.child), man = P(w, t.other), son = c.sex === 'f' ? 'daughter' : 'son', knew = 0.7 * eff(h, 'compassion') + 0.4 * warm(h, c.id) - 0.4 * h.s.anger > 0.62; push(p, 'secrecy', -0.7, 'life');
    if (knew) { push(h, 'hope', 0.1, t.ev); shift(h, p.id, 0.1); push(p, 'hope', 0.25, t.ev);
      say(w, h, how === 'told' ? `Let ${p.name} finish. Then said that he had known since ${c.name} was two, and that the soup was getting cold.` : how === 'heard' ? `Was told a thing about ${c.name} that he had known since ${c.name} was two. Asked that it not be repeated.` : `Looked at ${c.name} asleep and at last let himself know what he had known since ${c.name} was two. Banked the stove and went to bed.`, t.ev, 5);
      if (how === 'told') say(w, p, `${h.name} had known for years. She sat with her hands in her lap and could not think what to do with them.`, t.ev, 5); }
    else { shift(h, p.id, -1.1); shift(h, c.id, -0.45); push(h, 'grief', 0.5, 'life'); push(h, 'anger', 0.6, 'life'); push(p, 'shame', 0.5, 'life'); push(p, 'grief', 0.25, 'life'); push(c, 'fear', 0.25, 'life');
      say(w, h, `Understood that ${c.name} was ${man.name}'s ${son}. Moved his bed into the kitchen. At breakfast he cut the bread into the same number of pieces as before.`, t.ev, 5);
      if (how === 'told') say(w, p, `${h.name} heard her out and then carried his mattress into the kitchen.`, t.ev, 5);
      if (here(c)) say(w, c, `Was not called by name at breakfast, and did not know why.`, t.ev, 4);
      if (h.t.volatile > 0.6 && h.t.bold > 0.4 && here(man)) { h.goal = { kind: 'avenge', who: man.id, for: h.id, ev: t.ev }; shift(h, man.id, -0.9); } }
  },
  cells(w, t, s, p, how) {
    const v = P(w, t.from); t.done = true; push(p, 'secrecy', -0.8, 'life'); shift(s, v.id, 0.3); push(s, 'anger', 0.25, t.ev); shift(s, p.id, how === 'told' ? -0.2 : -0.45);
    if (how === 'told') { say(w, p, `Took the letter from the cells to ${s.name} at last. The flap had been opened and stuck down again, and ${he(p)} did not pretend otherwise.`, t.ev, 5); push(p, 'shame', -0.3, t.ev); }
    else push(p, 'shame', 0.3, t.ev);
    if (v.dead) { push(s, 'grief', 0.35, t.ev); say(w, s, `Read ${v.name}'s letter ${w.day - t.born} days after it was written. It asked why ${he(s)} had not answered.`, t.ev, 5); }
    else say(w, s, `Learned that ${v.name} had written from the cells after all, and that ${p.name} had kept the letter.`, t.ev, 4);
  },
  words(w, t, b, p) {
    t.done = true; const v = P(w, t.dead), z = P(w, t.name); push(p, 'secrecy', -0.7, 'life'); push(b, 'grief', 0.3, t.ev);
    const calm = eff(b, 'compassion') > 0.5 && warm(b, p.id) > 0.3; shift(b, p.id, calm ? 0.1 : -0.5); shift(b, z.id, calm ? 0.15 : -0.6);
    if (calm && around(z)) { shift(z, b.id, 0.4); push(z, 'grief', 0.3, t.ev); say(w, z, `${b.name} came to say that ${v.name} had asked for ${him(z)} at the end.`, t.ev, 5); }
    say(w, b, calm ? `Learned that ${v.name} had asked for ${z.name} at the end.${around(z) ? ` Went and told ${z.name}, who ought to know.` : ''}` : `Learned that ${v.name} had asked for ${z.name} at the end, and for no one else. Took ${v.name}'s cup down from the shelf and put it in the bin.`, t.ev, 5);
  },
  blamed(w, t, q, p, how) {
    t.done = true; push(p, 'secrecy', -0.8, 'life'); if (how !== 'told') return; // the kernel's own words cover the rest
    const m = q.mem.find(m => m.ev === t.blameEv), soft = eff(q, 'compassion') + 0.3 * warm(q, p.id) - 0.5 * q.s.anger - 0.3 * q.s.hunger > 0.4;
    if (m) m.blamed = p.id; push(p, 'shame', -0.4, t.ev); if (q.goal?.ev === t.blameEv) q.goal = { kind: 'quiet' };
    if (soft) { shift(q, p.id, 0.1); push(p, 'hope', 0.25, t.ev);
      say(w, p, `Told ${q.name} who had really taken the sacks. ${q.name} asked how many there had been, and then who at home was hungry.`, t.ev, 5); say(w, q, `${p.name} admitted to the sacks. ${Cap(he(q))} did not take it to the captain.`, t.ev, 5); }
    else { shift(q, p.id, -0.8); push(q, 'anger', 0.5, t.ev); push(p, 'file', 0.3, t.ev); push(q, 'file', -0.3, t.ev); push(q, 'standing', 0.15, t.ev);
      say(w, p, `Told ${q.name} who had really taken the sacks. ${q.name} walked ${him(p)} to the captain's door and knocked for ${him(p)}.`, t.ev, 5); say(w, q, `${p.name} admitted to the sacks. ${Cap(he(q))} made ${him(p)} say it again in front of the captain.`, t.ev, 5); }
  },
  buried(w, t, c, p, how) { // the guard's child
    push(p, 'secrecy', -0.5, 'life'); const o = P(w, t.other), had = c.goal?.kind === 'avenge' && c.goal.who === p.id, soft = how === 'told' && eff(c, 'compassion') + 0.3 * c.t.scruple - 0.5 * c.s.anger - 0.4 * c.s.belief > 0.4; push(c, 'grief', 0.45, t.ev);
    if (how === 'told') { say(w, p, `Told ${c.name} about the floor of the dye works. Did not say that ${o.name} had held the lamp.`, t.ev, 5); push(p, 'shame', soft ? -0.4 : 0.1, t.ev); }
    if (soft) { say(w, c, `${p.name} came and told ${him(c)} where ${his(c)} father was. ${Cap(he(c))} asked whether it had been quick. ${p.name} said that it had not.`, t.ev, 5); if (c.goal?.kind === 'truth') c.goal = { kind: 'quiet' }; }
    else if (!had) { shift(c, p.id, -1); push(c, 'anger', 0.6, t.ev); c.goal = { kind: 'avenge', who: p.id, for: c.id, ev: t.ev }; say(w, c, `Learned that ${his(c)} father had not run away. He lay under the dye works, and ${p.name} had put him there.`, t.ev, 5); }
  },
};

const father = (w, t, q, p) => { const c = P(w, t.child), son = c.sex === 'f' ? 'daughter' : 'son', good = eff(q, 'compassion') > 0.45; push(p, 'secrecy', -0.2, 'life');
  if (!here(c)) { push(q, 'grief', 0.4, t.ev); say(w, q, `Learned that ${c.name} had been his ${son}, now that there was nothing to be done with it.`, t.ev, 5); return; }
  tie(q, c.id).warmth = good ? 0.75 : 0.2;
  if (good) { t.fatherCares = true; push(q, 'hope', 0.2, t.ev); say(w, q, `Learned that ${c.name} was his ${son}. Stood across from the house until the light went out, and went home.`, t.ev, 5); }
  else { push(q, 'fear', 0.25, t.ev); shift(q, p.id, -0.3); say(w, q, `Learned that ${c.name} was his ${son}. Asked who else knew.`, t.ev, 5); } };

// Everyone else. What they do with it depends on what they feel about the person.
const third = (w, t, q, p, how, from) => {
  const x = warm(q, p.id), g = GRAVE[t.kind], what = WHAT[t.kind](w, t), close = x > 0.4 - 0.25 * q.t.compassion;
  push(q, 'secrecy', close ? 0.2 + 0.2 * g : 0.08, 'life');
  if (how === 'heard') { const f = from != null && from !== q.id ? P(w, from) : null; // the teller is "she", not her own name again
    say(w, q, `Learned${f ? ` from ${f.name}` : ''} that ${f ? what.replace(`been ${f.name},`, `been ${him(f)},`).replace(new RegExp(`\\b${f.name}\\b(?!')`), he(f)) : what}.`, t.ev, 3); }
  if (how === 'sleep') say(w, q, `Lay awake and listened to ${call(w, q, p.id)} talk in ${his(p)} sleep. By morning ${he(q)} knew that ${what}.`, t.ev, 5);
  if (!here(p)) return;
  if (t.kind === 'radio' && x > 0.3 && around(q)) { if (t.guest === undefined) { t.guest = q.id; shift(q, p.id, 0.2); shift(p, q.id, 0.2); say(w, q, q.household === p.household ? `Hung a blanket over the window. The next night the two of them listened together.` : `Went back the next night with a blanket to hang over ${p.name}'s window. They listened together.`, t.ev, 4); } }
  else if (t.kind === 'reporter') { const hurt = (t.named || []).find(id => id === q.id || warm(q, id) > 0.4); shift(q, p.id, hurt !== undefined ? -0.9 : -0.35); push(q, 'fear', 0.2, t.ev);
    if (hurt !== undefined) { push(q, 'anger', 0.5, t.ev); q.goal = { kind: 'avenge', who: p.id, for: hurt, ev: t.ev }; say(w, q, `Found out that ${hurt === q.id ? `${his(q)} own` : `${call(w, q, hurt)}'s`} name had been in one of ${p.name}'s reports.`, t.ev, 5); }
    else if (how !== 'told') { say(w, q, close ? `Did not sit next to ${p.name} at the soup that week, and gave no reason.` : `Began saying loyal things whenever ${p.name} was within hearing.`, t.ev, 3); if (close) push(p, 'fear', 0.15, t.ev); } }
  else if (t.kind === 'unread') { if (t.reader !== undefined) return; t.reader = q.id; t.kindly = eff(q, 'compassion') + 0.4 * x - 0.4 * q.t.greed > 0.35;
    say(w, q, t.kindly ? `Began, without remarking on it, to read every notice aloud when ${p.name} was near.` : `Kept what ${he(q)} knew about ${p.name} and the notices to ${him(q)}self. It might be worth something.`, t.ev, 3); }
  else if (t.kind === 'steps') { if (t.helper !== undefined || t.done || q.post !== p.post) return; // only someone from the same shift can do anything with it
    if (how !== 'told' && q.t.ambition - eff(q, 'compassion') - 0.4 * x > 0) { t.done = true; push(p, 'standing', -0.6, t.ev); push(p, 'shame', 0.55, t.ev); push(p, 'secrecy', -0.8, 'life'); push(q, 'standing', 0.35, t.ev); shift(p, q.id, -0.8); if (p.rank) { p.rank = 0; if (q.t.age >= 25) q.rank = 1; }
      say(w, q, `Asked ${p.name}, in front of the whole shift, what step six was for. Then showed them.`, t.ev, 5); say(w, p, `Was asked by ${q.name}, in front of the whole shift, what step six was for. Looked at the card. It did not say.`, t.ev, 5); }
    else { t.helper = q.id; t.since = w.day; say(w, q, `Began coming in an hour before the shift to set the regulator right, so that ${p.name}'s card would work.`, t.ev, 5); } }
  else if (t.kind === 'margin') { if (q.s.hunger > 0.35 && x < 0.55 && how !== 'told') { shift(q, p.id, -0.6); push(q, 'anger', 0.4, t.ev); say(w, q, `Worked out how many loaves it came to since ${p.name} first saw it, and could not eat beside ${him(p)} afterwards.`, t.ev, 4); } }
  else if (g > 0.8 && !close) { push(q, 'fear', 0.3, t.ev); shift(q, p.id, -0.3); }
};

// Someone hears. Every kind of discovery ends here, once per person and thread.
export function hear(w, t, q, how, from = null) {
  if (!here(q) || q.id === t.who || heard(t, q)) return false; const p = P(w, t.who); t.heard[q.id] = w.day;
  if (q.id === wrongedBy(t)) WRONGED[t.kind](w, t, q, p, how, from);
  else if (t.kind === 'cuckoo' && q.id === t.other) father(w, t, q, p);
  else if (t.kind === 'cuckoo' && q.id === t.child) { shift(q, p.id, -0.3); push(q, 'shame', 0.2, t.ev); say(w, q, `Looked at ${his(q)} own hands, and then across the bread queue at ${P(w, t.other).name}'s.`, t.ev, 5); }
  else third(w, t, q, p, how, from); return true;
}
// Records the knowledge the way the kernel expects, then plays the consequence.
export function reveal(w, t, q, how, from = null) {
  if (!here(q) || q.id === t.who || heard(t, q)) return false;
  if (['heard', 'guessed', 'found'].includes(how)) learn(w, q, { ev: t.ev, actor: t.who }, from); else mark(q, t, from);
  return hear(w, t, q, how, from);
}
