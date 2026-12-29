import { crate } from './buildings.js';
// The moment shown in the concept: seed 7, day 13, late afternoon, taken from a real run of the simulation and frozen here.
// Names, jobs, files, signs and reports are what insight() and report() gave for that day. The clock times, where people stand and the
// dark block are set by hand, because the simulation does not have them yet.
export const DRESS = { // how each person looks; keyed by person id
  6: { top: 'shirt', rolled: true, lower: 'uniform', legs: 'uniform', skirt: 0.1, belt: 'black', hat: 'guard', hair: 'bun', hairColor: 'hairFair', skin: 'skin3', pose: 'cold' },
  28: { top: 'coatBrown', skirt: 0.5, hat: 'bald', beard: 'hairGrey', neck: 'scarf', holds: 'cane', pose: 'cane', size: 0.96, skin: 'skin3' },
  29: { top: 'coatOlive', skirt: 0.22, hat: 'beanie', hatColor: 'shawl', beard: 'hairDark', pose: 'folded', look: 1.15, wide: 1.08, skin: 'skin2' },
  0: { top: 'coatGrey', skirt: 0.4, hat: 'flat', hatColor: 'coatBrown', holds: 'bag', pose: 'stand', neck: 'shawl', skin: 'skin1' },
  14: { top: 'childYellow', skirt: 0.24, legs: 'shawl', hair: 'braids', hairColor: 'hairRed', holds: 'letter', pose: 'reach', size: 0.66, head: 1.3, skin: 'skin3' },
  38: { top: 'coatOlive', legs: 'trousers2', skirt: 0, hat: 'scarf', hatColor: 'shawl', holds: 'wrench', pose: 'kneel', apron: null, skin: 'skin2' },
  25: { top: 'coverall', legs: 'coverall', skirt: 0, hat: 'flat', hatColor: 'trousers', wide: 1.25, pose: 'carry', belt: 'black', skin: 'skin1', load: k => crate(k, 0, 0, 0.08, 0.62) },
  1: { top: 'coverallBlue', legs: 'coverallBlue', skirt: 0, hair: 'long', hairColor: 'hairRed', pose: 'slump', skin: 'skin3' },
  47: { top: 'uniform', legs: 'uniform', skirt: 0.34, belt: 'black', strap: 'black', shoulders: 'yellow', hat: 'guard', hair: 'short', hairColor: 'hairDark', pose: 'hands', look: -0.5, size: 1.05, skin: 'skin1' },
  3: { top: 'childRed', skirt: 0.1, legs: 'trousers', hair: 'braids', hairColor: 'hairDark', pose: 'sit', size: 0.82, head: 1.15, skin: 'skin3' },
  15: { top: 'coverallBlue', legs: 'coverallBlue', skirt: 0, belt: 'black', hat: 'helmet', hair: 'long', hairColor: 'hairFair', holds: 'lamp', pose: 'lamp', skin: 'skin1' },
  18: { top: 'white', apron: 'apron', skirt: 0.2, hat: 'cook', holds: 'ladle', pose: 'serve', wide: 1.32, rolled: true, skin: 'skin1' },
};
const P = (id, name, sex, age, job, block, household, file, signs, status = 'free') => ({ id, name, sex, age, job, block, household, file, signs, status });
export const PEOPLE = Object.fromEntries([
  P(6, 'Gerda Keller', 'f', 48, 'guard', 'C', ['Sergei', 'Ursa'], 'clean', ['queues in the cold in shirtsleeves']),
  P(28, 'Teodor Radu', 'm', 70, 'no post', 'C', ['Marek'], 'clean', []),
  P(29, 'Marek Radu', 'm', 43, 'machinist', 'C', ['Teodor'], 'clean', ['keeps watching one particular door', 'buys no new boots for winter', 'says "of course" before he has heard the question']),
  P(0, 'Till Grau', 'm', 39, 'depot hand', 'A', ['Thea', 'Berit', 'Sonja'], 'clean', ['has been asking questions', 'has not missed a shift, and has not mentioned it', 'takes things apart']),
  P(14, 'Anneke Ister', 'f', 7, 'child', 'A', ['Yuri', 'Zofia', 'Ulla'], 'clean', []),
  P(38, 'Bruna Zelenka', 'f', 32, 'farm foreman', 'C', ['Matti'], 'clean', ['takes things apart']),
  P(25, 'Vaclav Dusek', 'm', 50, 'depot hand', 'B', ['Klara', 'Benno'], 'amber', ['has white bread']),
  P(1, 'Thea Grau', 'f', 36, 'plant technician', 'A', ['Till', 'Berit', 'Sonja'], 'clean', ['others wait to hear what she thinks', 'no longer returns a greeting'], 'in custody'),
  P(47, 'Olga Falk', 'f', 34, 'guard captain', 'D', ['Armin', 'Emil', 'Igor'], 'clean', ['keeps watching one particular door', 'says "of course" before she has heard the question', "keeps her child's hair cut very short"]),
  P(3, 'Sonja Grau', 'f', 13, 'child', 'A', ['Till', 'Thea', 'Berit'], 'clean', ['sets a place at the table for someone who is not there', 'has been asking questions', 'no longer returns a greeting']),
  P(15, 'Lena Kessel', 'f', 24, 'plant technician', 'B', [], 'amber', ['has been asking questions']),
  P(18, 'Felix Voss', 'm', 47, 'cook', 'D', ['Nadia', 'Orla'], 'clean', ['has white bread', 'has not missed a shift, and has not mentioned it']),
].map(p => [p.id, p]));
// The same form the simulation will give: who, where, doing what. spot is only a wish of this concept.
const stay = (person, place, doing, spot) => ({ person, part: 'evening', place, doing, with: [], spot });
export const STAYS = [stay(6, 'queue', 'queue', 'first'), stay(28, 'queue', 'queue', 'second'), stay(29, 'queue', 'queue', 'third'), stay(0, 'square', 'wait', 'cellWindow'), stay(14, 'square', 'post', 'letterbox'), stay(38, 'fields', 'work', 'feeder'), stay(25, 'gate', 'work', 'crates'),
  stay(1, 'cells', 'held', 'front'), stay(47, 'police', 'work', 'desk'), stay(3, 'home:0', 'eat', 'table'), stay(15, 'power', 'work', 'turbine'), stay(18, 'kitchen', 'work', 'hatch')];
// What people say, one short line each, never over 60 characters. The lines are written for the concept from what this run had logged
// about them. A speaker says what they believe or want believed: Gerda had sold her coat for four days of bread.
// slot keeps two lines from the same corner apart; only: heard only while that building is open.
const say = (who, slot, text, only) => ({ who, slot, text, only });
export const VOICES = [
  say(28, 'queue', "Stand in front of me. I'm in no hurry."), say(3, 'window', 'Do they give you supper there?'), say(14, 'street', 'There was a mistake with the bread.'),
  say(6, 'queue', 'Coat? I was warm enough.'), say(15, 'window', "I'll do her shift and mine. Nobody replaces her."), say(0, 'street', 'I only came to bring her gloves.'),
  say(29, 'queue', "Of course. Whatever's left."), say(1, 'window', 'Tell Lena to look in on Sonja.', 'police'), say(38, 'street', 'The sheet says forty. I just sign it.'),
  say(18, 'window', "One ladle each. I didn't choose the ladle."), say(25, 'street', "Don't ask me what's in them."), say(47, 'window', 'Of course. All quiet here.', 'police'),
];
// What others say about someone, for the card.
export const ABOUT = { 6: [28, "A guard, and they pushed her out like anyone."], 1: [15, 'We work when Thea works.'], 3: [0, "She laid four places. I didn't say anything."], 0: [29, 'He said it out loud. In the queue.'], 14: [28, 'That one has been at the box twice today.'], 15: [47, 'She knows every door in that plant.'], 25: [18, 'His bread is whiter than mine, and I bake it.'], 28: [6, 'He gave me his place. Nobody does that.'], 29: [28, "My son looks at a door. I don't ask."], 38: [25, 'She had it in pieces before noon.'], 47: [0, "She said of course. I hadn't asked yet."], 18: [29, 'Heavy man, for a cook in this place.'] };
export const DAY = {
  day: 13, start: 17 * 60 + 32, fuel: 8, dark: ['block-D'],
  // A number is a claim, so it is signed like everything else.
  numbers: [['Food', '190', 'Tomas'], ['Harvest', '40', 'Bruna'], ['Fuel', '8', 'a receipt'], ['Levy', '0', 'Gregor'], ['Ration', '62%', 'you']],
  heard: [[1, 'We asked twice. Nicely.', '07:15'], [15, "Thea said it first. I just didn't sit down.", '12:05'], [0, 'My wife is owed an answer.', '17:05']],
  reports: [{ t: '06:40', text: 'Heike Pell arrested', building: 'police' }, { t: '07:15', text: 'Strike at the plant', building: 'power' }, { t: '11:00', text: 'No convoy', focus: [4, -12] }, { t: '12:20', text: 'Gerda Keller pushed out of the queue', person: 6 }, { t: '15:30', text: 'Berit Grau released', building: 'police' }, { t: '16:10', text: 'Thea Grau arrested', person: 1 }, { t: '17:30', text: 'A letter, in pencil', person: 14 }],
  urgent: { until: 18 * 60, title: 'The night shift will not start', voice: [15, 'We work when Thea works.'], choices: [{ id: 'release', text: 'Release Thea', after: 'Thea is out. Block D has light.', light: true }, { id: 'concede', text: 'Give in to the strike', after: 'They went in. Thea is still in your cells.', light: true }, { id: 'refuse', text: 'Refuse', after: 'Block D stays dark tonight.' }], none: 'No answer. They went home at 18:00.' },
};
for (const t of [...VOICES.map(v => v.text), ...Object.values(ABOUT).map(a => a[1]), ...DAY.reports.map(r => r.text), ...DAY.heard.map(h => h[1])]) if (t.length > 60) throw new Error('Too long: ' + t);
