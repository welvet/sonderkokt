// Requests that follow from an earlier answer. The deal brings them when their day has come.
import { P, ask, done, came, later, boss, crew, house, up, warm, both, bump, most, here, takes, loaf, free, push, say, he, his, him, Cap } from './_ask.js';
const all = (L, k, d, ev) => { for (const p of L) push(p, k, d, ev); }, ANY = ['morning', 'work', 'evening'];

export default [
  ask('swap-back', { follows: true, max: 1, parts: ANY, raise(w, r, x) {
    const b = P(w, x.p), a = P(w, x.q), d = P(w, x.d); if (!b.post || !a.post || b.post === a.post) return null;
    return { who: b, people: [b, a, d], text: `I gave ${a.name} my post for ${d.name}. My back is gone. I want it again.`, options: [['back', 'Swap back.'], ['month', 'A few more days.'], ['stay', 'It stays as it is.']], silent: 'stay', words: { x: a.id, post: b.post, ypost: a.post }, data: {} }; },
  settle(w, u, o) { const [b, a, d] = u.people.map(i => w.people[i]), ids = { a: a.id, b: b.id, c: d.id };
    if (o === 'back' && a.post && b.post) { [a.post, b.post] = [b.post, a.post]; const e = done(w, u, o, { helped: [b], cost: [a, d], label: 'the posts going back' }); push(b, 'fatigue', -0.15, e.id); bump(a, b, -0.12); came(w, u, `${b.name} has ${his(b)} post again. ${d.name} is alone at noon.`, [b, a]); return later(w, u, e, 3, 'noon', ids, 'work'); }
    const e = done(w, u, o, { helped: [a, d], cost: [b], label: 'the post' }); push(b, 'health', o === 'month' ? -0.02 : -0.04, e.id); push(b, 'fatigue', 0.1, e.id); push(b, 'hope', o === 'month' ? 0.02 : -0.1, e.id); if (o === 'month') push(a, 'strain', 0.1, e.id); came(w, u, `${b.name} tied a scarf round ${his(b)} back, and went out again.`, [b]); later(w, u, e, 4, 'share', ids); },
  later: {
    noon(w, x, r, a, b, c) { const g = b.t.compassion > 0.5; if (g) { both(a, b, 0.3); say(w, b, `Went on looking in on ${c.name} at noon, though nobody had asked ${him(b)} to.`, x.ev, 4); return came(w, x, `${b.name} looks in on ${c.name} at noon. Nobody told ${him(b)} to.`, [b, c]); } push(c, 'solitude', 0.1, x.ev); came(w, x, `${c.name} sets two plates at noon, and eats from one.`, [c]); say(w, c, `Laid the table for ${a.name} at noon, by mistake.`, x.ev, 3); },
    share(w, x, r, a, b, c) { a.stash -= Math.min(0.4, a.stash); b.stash += 0.4; bump(b, a, 0.1); say(w, a, `Took ${b.name} a hot brick for ${his(b)} back every evening.`, x.ev, 3); came(w, x, `${a.name} brings ${b.name} a hot brick for the back every evening.`, [a, b], null, 'give'); } } }),

  ask('owes', { follows: true, max: 1, parts: ANY, soon: true, raise(w, r, x) {
    const a = P(w, x.p), g = P(w, x.g); if (g.post !== 'police') return null;
    return { who: a, people: [a, g], text: `${g.name} did not see me that night. Now ${he(g)} wants half my bread for it.`, options: [['guard', `${g.name} loses the post.`], ['stop', `Tell ${him(g)} to stop.`], ['pay', 'Then pay.']], silent: 'pay', words: { x: g.id }, data: {} }; },
  settle(w, u, o) { const [a, g] = u.people.map(i => w.people[i]), ids = { a: a.id, b: g.id };
    if (o === 'pay') { const e = done(w, u, o, { act: 'give', helped: [g], cost: [a], label: 'the half loaf for the guard' }); takes(w, a, 1); g.stash += 0.7; push(a, 'hunger', 0.1, e.id); came(w, u, `${a.name} breaks the loaf behind the depot. ${g.name} takes the bigger half.`, [a, g]); return later(w, u, e, 4, 'more', ids); }
    if (o === 'guard') { const e = done(w, u, o, { act: 'quarrel', place: 'police', helped: [a], cost: [g], label: `${g.name}'s armband` }); if (crew(w, 'police').length > 2) { g.post = 'farm'; g.rank = 0; g.skill = 0.3; if (!crew(w, 'police').some(p => p.rank)) crew(w, 'police')[0].rank = 1; } push(g, 'anger', 0.3, e.id); push(g, 'standing', -0.3, e.id); bump(g, a, -0.5); w.grip *= 0.9; say(w, g, `Put the armband on the table, and said whose fault it was.`, e.id, 5); came(w, u, `${g.name} put the armband on the table, and said ${a.name}'s name.`, [g, a]); return later(w, u, e, 3, 'told', ids); }
    const e = done(w, u, o, { act: 'talk', place: 'police', helped: [a], cost: [g], label: 'what was said to the guard' }); push(g, 'anger', 0.15, e.id); bump(g, a, -0.3); came(w, u, `${g.name} gave back the bread. There was a bite in it.`, [g, a]); later(w, u, e, 3, e.id % 2 ? 'told' : 'quiet', ids); },
  later: {
    more(w, x, r, a, b) { takes(w, a, 0.5); push(a, 'anger', 0.15, x.ev); say(w, a, `${b.name} came again. Now it was for two nights.`, x.ev, 4); came(w, x, `${b.name} came again. ${a.name} did not ask for how long.`, [b, a]); },
    told(w, x, r, a, b) { push(a, 'file', 0.3, x.ev); push(a, 'fear', 0.12, x.ev); say(w, b, `Remembered after all what ${he(b)} had seen that night, and told it in the queue.`, x.ev, 4); came(w, x, `${b.name} tells everybody in the queue what ${he(b)} saw that night.`, [b, a], 'queue', 'speak'); },
    quiet(w, x, r, a, b) { push(a, 'hope', 0.08, x.ev); say(w, a, `Met ${b.name} on the stairs. Both stepped aside, to the same side.`, x.ev, 3); came(w, x, `${a.name} and ${b.name} met on the stairs. Both stepped to the same side.`, [a, b], `stairs:${a.block}`); } } }),

  ask('light-post', { follows: true, max: 1, parts: ANY, raise(w, r, x) {
    const a = P(w, x.p), b = most(crew(w, 'depot').filter(p => p !== a), p => -p.rank * 5 + p.s.health); if (!a.post || !b || a.post === 'depot') return null;
    return { who: a, people: [a, b], text: `I cannot hold a hammer with three fingers. I can count. ${b.name} counts, with ten.`, options: [['door', `Swap with ${b.name}.`], ['bread', 'Stay at home, with bread.'], ['press', 'The press needs only one hand.']], silent: 'press', words: { x: b.id }, data: {} }; },
  settle(w, u, o) { const [a, b] = u.people.map(i => w.people[i]), ids = { a: a.id, b: b.id };
    if (o === 'door' && a.post && b.post) { [a.post, b.post] = [b.post, a.post]; a.rank = 0; b.rank = 0; const e = done(w, u, o, { act: 'work', place: 'depot', helped: [a], cost: [b], label: 'the swapped posts', thing: 'the post' }); push(a, 'hope', 0.2, e.id); push(b, 'fear', 0.1, e.id); bump(b, a, -0.15); came(w, u, `${a.name} counts sacks. ${b.name} stands at the press and keeps ${his(b)} elbows in.`, [a, b]); return later(w, u, e, 4, 'count', ids, 'work'); }
    if (o === 'bread') { a.post = null; a.rank = 0; const e = done(w, u, o, { act: 'alone', helped: [a], cost: [boss(w, 'workshop') ?? b], label: 'the bread for the hand' }); push(a, 'efficacy', -0.15, e.id); push(a, 'fatigue', -0.2, e.id); all(crew(w, 'workshop'), 'fatigue', 0.05, e.id); came(w, u, `${a.name} is at home with bread, and turns ${his(a)} hand over on the table.`, [a]); return later(w, u, e, 4, 'home', { a: a.id }); }
    const e = done(w, u, o, { act: 'work', place: a.post, helped: [b], cost: [a], label: 'the press, again' }); push(a, 'fear', 0.2, e.id); push(a, 'grievance', 0.12, e.id); came(w, u, `${a.name} stands at the press with one hand behind ${his(a)} back.`, [a]); later(w, u, e, 4, 'glove', { a: a.id }, 'work'); },
  later: {
    count(w, x, r, a, b) { push(a, 'standing', 0.1, x.ev); say(w, a, `Found two sacks the machine had counted twice.`, x.ev, 3); came(w, x, `${a.name} found two sacks that had been counted twice.`, [a], 'depot'); },
    home(w, x, r, a) { push(a, 'solitude', 0.12, x.ev); say(w, a, `Went to the workshop at noon to see how it was done without ${him(a)}.`, x.ev, 4); came(w, x, `${a.name} stands at the workshop window in the evening.`, [a], 'square'); },
    glove(w, x, r, a) { push(a, 'numb', 0.08, x.ev); say(w, a, `Stuffed two fingers of the glove with wool, so that nobody would look.`, x.ev, 4); came(w, x, `${a.name} has stuffed two fingers of the glove with wool.`, [a]); } } }),

  // Somebody who was helped thinks the office wants something for it, or simply says thank you.
  ask('gift', { follows: true, max: 2, gap: 8, parts: ANY, raise(w, r, x) {
    const a = P(w, x.p), b = most(free(w).filter(p => p !== a && p.household !== a.household && p.s.hunger + p.t.greed > 0.2), p => p.t.greed + p.s.hunger - warm(p, a)); if (!b) return null;
    return { who: a, people: [a, b], text: `This is for ${x.thing}. It is only beets. ${b.name} saw me carry it.`, options: [['take', 'Thank you.'], ['depot', 'To the depot with it.'], ['return', 'Take it home.']], silent: 'return', words: { thing: 'a jar of beets' }, data: { thing: x.thing } }; },
  settle(w, u, o) { const [a, b] = u.people.map(i => w.people[i]), ids = { a: a.id, b: b.id };
    if (o === 'take') { const e = done(w, u, o, { act: 'give', helped: [a], cost: [b], label: 'the beets for the office' }); a.stash -= Math.min(0.5, a.stash); push(b, 'belief', -0.05, e.id); push(b, 'repute', 0, e.id); w.grip *= 0.97; came(w, u, `${a.name} left lighter. ${b.name} saw the empty basket.`, [a, b]); return later(w, u, e, 3, 'baskets', ids); }
    if (o === 'depot') { const e = done(w, u, o, { act: 'carry', place: 'depot', helped: [b], cost: [a], label: 'the beets in the book' }); a.stash -= Math.min(0.5, a.stash); w.food += 0.5; w.bookFood += 0.5; push(a, 'shame', 0.08, e.id); came(w, u, `The depot wrote it down: beets, four. ${a.name} watched the pen.`, [a]); return later(w, u, e, 3, 'pen', ids); }
    const e = done(w, u, o, { act: 'carry', helped: [], cost: [a], label: 'the beets nobody wanted' }); push(a, 'shame', 0.15, e.id); came(w, u, `${a.name} carried the beets home again, under the coat.`, [a]); later(w, u, e, 3, 'soup', ids); },
  later: {
    baskets(w, x, r, a, b) { push(b, 'grievance', 0.07, x.ev); say(w, b, `Asked ${a.name} what one had to bring, and how much of it.`, x.ev, 3); came(w, x, `${b.name} asked ${a.name} what one has to bring, and how much.`, [b, a], 'queue'); },
    pen(w, x, r, a, b) { push(a, 'trust', -0.06, x.ev); say(w, a, `Was asked at the depot whether there were more beets where those came from.`, x.ev, 3); came(w, x, `The depot asked ${a.name} whether there are more beets.`, [a], 'depot'); },
    soup(w, x, r, a, b) { both(a, b, 0.25); push(b, 'hunger', -0.1, x.ev); say(w, a, `Made soup of the beets the office had not taken, and called ${b.name} in.`, x.ev, 3); came(w, x, `${a.name} made soup of the beets, and called ${b.name} in.`, [a, b]); } } }),

  ask('again', { follows: true, max: 2, gap: 8, parts: ANY, raise(w, r, x) {
    const a = P(w, x.p), c = boss(w, 'depot'); if (!c || c === a) return null;
    return { who: a, people: [a, c], text: `I said nothing about ${x.thing}. I waited. Is there anything left for me?`, options: [['bread', 'A loaf.'], ['word', 'Not yet. I have not forgotten.'], ['no', 'No.']], silent: 'no', words: { thing: x.thing }, data: { thing: x.thing } }; },
  settle(w, u, o) { const [a, c] = u.people.map(i => w.people[i]), ids = { a: a.id, b: c.id };
    if (o === 'bread') { const e = done(w, u, o, { act: 'give', place: 'depot', helped: [a], cost: [c], label: `the loaf ${a.name} asked for` }); loaf(w, a, 1); all(free(w).filter(p => p !== a && p.t.greed > 0.5), 'grievance', 0.03, e.id); came(w, u, `${c.name} at the depot pushed a loaf to ${a.name}, and shut the book.`, [a, c]); return later(w, u, e, 3, 'line', ids); }
    const word = o === 'word', e = done(w, u, o, { act: 'alone', cost: [a], helped: word ? [] : [c], label: word ? 'the promise' : 'the second no' }); push(a, 'hope', word ? 0.1 : -0.12, e.id); if (!word) push(a, 'anger', 0.12, e.id); came(w, u, word ? `${a.name} repeated it to ${him(a)}self on the stairs, word for word.` : `${a.name} said thank you, and closed the door very softly.`, [a]); later(w, u, e, 4, word ? 'waits' : 'tells', ids); },
  later: {
    line(w, x, r, a, b) { push(b, 'strain', 0.12, x.ev); w.food -= Math.min(2, w.food); say(w, b, `Four people came to the counter and said they had waited too.`, x.ev, 3); came(w, x, `Four people came to ${b.name} and said they had waited too.`, [b, a], 'depot'); },
    waits(w, x, r, a, b) { push(a, 'trust', -0.2, x.ev); push(a, 'grievance', 0.1, x.ev); say(w, a, `Asked at the counter whether anything had been left for ${him(a)}. Nothing had.`, x.ev, 4); came(w, x, `${a.name} asks at the counter every day whether something was left for ${him(a)}.`, [a, b], 'depot'); },
    tells(w, x, r, a, b) { push(a, 'grievance', 0.08, x.ev); say(w, a, `Told it in the queue from the beginning, and people listened.`, x.ev, 3); came(w, x, `${a.name} tells it in the queue, from the beginning. People listen.`, [a, b], 'queue', 'speak'); } } }),
];
