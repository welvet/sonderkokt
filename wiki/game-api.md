# Game API

`src/game.js` is the only module the screen talks to. It runs in a browser: no file access, no build step, plain ES modules. Everything it returns is a plain copy. Changing a copy changes nothing.

```js
import { newGame, restore } from '../src/game.js';
const g = newGame('seed');
let t = g.told();        // before the first morning
g.order({ type: 'ration', to: 'short' });   // { ok: true, id } or { ok: false, why: 'No guard is free.' }
const part = g.play();   // plays the next part of the day and returns it, for the screen to show
g.answer(id, 'arrest');  // answer to an urgent choice
localStorage.x = JSON.stringify(g.save());  const h = restore(JSON.parse(localStorage.x));
```

The day has five parts: `morning, work, evening, night, sleep`. `play()` calculates one part at once. The screen then takes as long as it likes to show it. Whatever the player orders meanwhile is done at the start of the next part.

## What `play()` returns
`{ day, part, stays, scenes, signs, dark, lines, sheet, letters, urgent, reports, over }`. After the end it returns null.
- `stays`: `{ person, place, doing, with }`, one per living person.
- `scenes`: `{ id, place, people, kind, weight }`, strongest first.
- `signs`: what the screen should show instead of saying it, see below.
- `dark`: blocks without light.
- `lines`: what people say out loud: `{ who, to, text, place, scene }`.
- `sheet`: the signed lines of the morning report, only in the morning: `{ who, text }`.
- `letters`: what arrived on paper: `{ who, text }`, where `who` is `'capital'` or `'office'`.
- `urgent`: choices that came up in this part (none on most days).
- `reports`: what nobody could see, or what needs an order: `{ day, part, kind, text, place, person, people, by }`. At most three, never two of a `kind` (except `answer`, the reply to an order). Most come in the morning, 15 to 30 a run. `people` holds every id the text is about, `person` the first of them. `by` is the id of whoever signed it, or null.
- `over`: null, or why the run has ended.

### Signs
`{ kind, place, people, level, fresh }`. The list is complete for this part of the day: show what is in it and forget the rest. `place` is a place id. `people` are ids, empty for things. `fresh` is true in the part in which it happened, so that is the moment for an animation; afterwards show the state that is left.

| kind | place | level | lasts |
|---|---|---|---|
| `loud` | queue | 1 one, 2 a few, 3 five or more people shouting | this part |
| `strike` | their post | 1 a few, 2 half of the crew, 3 most of it | this part |
| `crowd` | square | how many nights in a row the square has been full, 1 to 4 | evening to sleep |
| `arrest` | where it happened | 1 | this part |
| `hurt` | where it happened, then wherever they are | 2 hurt now, 1 bandage | four days |
| `ill` | wherever they are | 1 coughing, 2 in bed | while ill |
| `dead` | where it happened, then their home | 2 stretcher, 1 dark window | two days |
| `birth` | the family's home | 2 just born, 1 a light in the window; `people` is the mother first, then the household | two days |
| `mended` | power, depot, clinic or farm | 1, `people` is whoever repaired something there | this part |
| `depot` | depot | crates in sight, 0 none to 5 full | always |
| `fuel` | power | the heap, 0 none to 5 full | always |
| `power` | power | 0 out, 1 flickers, 2 steady | always |
| `levy` | gate | carts loaded today, 0 none to 4 all | work to sleep |
| `broken` | power | 1, the turbine is wrecked | three days |
| `breakin` | where it happened | 1 | this part |
| `rot` | fields | 1 | while it lasts |

These are true, while `numbers` are what somebody claims: the crates in the depot can disagree with the clerk. A death that was hidden from the office has no sign.

`doing` and `kind` are what an eye would see, never what it means. A thief is somebody who carries something. The lists are fixed:
- `doing`: `wake water work idle learn play rest talk queue eat sleep guard ill mourn held strike post speak arrest release question questioned search carry visit busy`
- `kind`: `arrest release question search strike speak meeting quarrel fight hurt death birth mourn give trade letter carry embrace nurse burn push load noise teach visit work talk alone`

## `told()`: what the office knows
`{ day, part, over, next, people, numbers, rules, petitions, urgent, orders, reports, warnings }`
- `next`: `{ day, part }` that `play()` will run.
- `people`: every person: `{ id, name, first, sex, age, job, post, block, household, home, family: [{ id, kind }], status, file, signs }`. `status` is `free | in custody | dead | missing`. It is the office's belief. A death that others could see (in the street, at work, in the clinic, in the cells) is known at once. A death at home, where a grown-up could hide it, is known the next morning, or not until the family is found out. Until then the person is `free` and has no stay from the next morning on, and no sign, scene, report or figure tells it. Nobody ever goes from `dead` back to something else. In the part in which such a death becomes known, the `dead` sign is `fresh` and the person has a last stay at home (`ill`). `file` is `clean | amber | red`. `signs` are up to three short observations.
- `numbers`: `[{ key, value, unit, by }]` with key `food, harvest, medicine, levy, fuel, ill`. **Each is somebody's claim and may be false.** `by` is the id of the person who counted, null for a printed slip.
- `rules`: orders in force: `{ ration, levy, patrols, closed: [places], closable: [places] }`. Offer only what `closable` lists.
- `petitions`: `{ id, person, day, free }`. `free` is the prisoner they ask for, or null when they ask for bread. Unanswered ones count as refused after a full day.
- `warnings`: what will end the run if it goes on: `{ kind, text }`.
- `reports`: all of the last three days.

## Orders
`g.order(o)` puts an order in for the next part. `g.can(o)` gives the same answer without giving the order. `g.cancel(id)` takes it back before the part is played. A refusal has `why`, one short line.

| order | what it costs |
|---|---|
| `{ type: 'ration', to: 'full' \| 'short' \| 'thin' \| 'half' }` | hunger, or an empty depot later |
| `{ type: 'levy', to: 'all' \| 'half' \| 'none' }` | what stays is shared out here. Less fuel comes back, and somebody up there counts |
| `{ type: 'announce' }` | the loudspeaker says the bread has never been better. Whoever knows better believes less |
| `{ type: 'patrols', on }` | less theft and talk, more fear |
| `{ type: 'close', place }`, `{ type: 'open', place }` | Places in `rules.closable`: `hall, square, clinic`, and `grate` once a text named it or an arrest was seen there. Nobody goes to a closed place |
| `{ type: 'question', person }` | takes them to the police for this part. They may name someone, and it may be wrong |
| `{ type: 'arrest', person }`, `{ type: 'release', person }` | |
| `{ type: 'search', home }` | food found goes to the depot. What was found comes back as a report, by the guard |
| `{ type: 'move', person, post }` | they start again as a beginner, and one post is short of hands |
| `{ type: 'medicine', person }` | one dose of very few |
| `{ type: 'petition', id, yes }` | bread from the depot, or a prisoner. Others hear of it |

Questioning, arresting and searching each take a guard for that part of the day. The cells hold 12.

**If the player decides nothing**, somebody else does. On the fourth morning without an order or answer a guard says so. From then on, every day or two: the captain arrests somebody from his own list, a foreman orders sixteen-hour shifts, the clerk cuts the bread (which changes `rules.ration`), and the loudest faction makes a rule of its own. Each signs a report. The first order after that ends it, and whoever had got used to deciding remembers.

**If the levy stays out** for four days, two people are taken instead, out of the cells if there are any. This happens three times. After that, eight empty days end the run.

## Urgent choices
`{ id, kind, day, part, until, place, people, line: { who, text }, options: [{ id, text }], silent }`
- `until` is the part at whose start it is too late. `g.answer(id, option)` works until `play()` starts that part. So the screen runs its clock while it shows the parts in between, and calls `play()` when the time is up.
- `silent` is the id of the option that happens if nobody answers.
- `g.answer` returns `{ ok }` or `{ ok: false, why }`.

## Voices
`game.js` asks `src/voices/index.js` after every part (`hear`, `report`, `letters`, `urgent`, `ending`) and passes on speaker, listener, text, place and scene. Whether a line is true stays inside. Voices never change the world. For an urgent choice they are asked with `{ kind, who, about, n }`; without a line under `urgent.<kind>` the plain line of the simulation is used.

Kinds: `thief` (a guard about somebody he caught, perhaps the wrong one), `strike`, `dose` (one dose, two ill), `crowd` (too little bread), `boiler`, `bag` (a guard thinks somebody is leaving), `list` (the Capital wants one of two; `line.who` is null). The question has to name whoever the options name.

## The end
`over`: `{ kind, day }`. Kinds: `done` (30 days), `empty` (fewer than 35 of 50 left), `stopped` (more than half the posts empty for three days), `stormed` (four evenings with 13 or more people in the square, and more than six of them for each guard), `replaced` (the levy fails, and nobody is left to take instead). `warnings` says so days before.
`g.end()` gives facts for a closing, at any time: `{ over, days, counts: { living, held, dead, missing, levySent, levyDue, arrests }, lines, people: [{ id, name, status, day, last }] }`. It does not judge.

## Saving
`g.save()` is plain JSON: the seed and every order with its time. `restore(save)` plays them again (about a fifth of a second for a whole run) and continues exactly as before. If the rules have changed since, it throws an error that says so.

## For whoever builds the page
The browser cannot list a folder, so `src/packs.js` names every rule file. Run `node tools/packs.js` after adding or removing one; a test fails if it is out of date. `newGame(seed, { voices: null })` plays without spoken lines.

## Build

`node tools/build.js` joins `play/index.html` and all it imports into `build/sonderkokt.html`, which opens with a double click. It stops with a reason if something cannot be joined.

## Between runs

`g.memory()` gives the lines this run and earlier ones have used: an array of at most 1,500 short texts, about 60 KB. When a run ends, keep it (for example `localStorage['district-memory'] = JSON.stringify(g.memory())`), and start the next run with `newGame(seed, { memory })`. The voices then avoid what the player has heard before. `save()` contains the memory the run began with, so `restore(save)` needs nothing else. Without a memory everything works as before.

## Signs on the screen (design)
All kinds of the table above are drawn. What scenes.js plays once while `fresh`: `dead` (falls, is covered, two people carry the body on their shoulders to the tin roof beside the plant), `hurt` (falls, sits up with a bandage), `birth` (family at the door with the child), `breakin` (the door stands open, an officer comes), `loud` (raised arm, jagged mark, the queue turns its heads). What signs.js keeps standing: bandage and limp, coughing, a black or white cloth beside the door for two days, crates at the depot (none and open doors at level 0), coal, carts, smoke from the chimneys, tools on the ground in a strike, dead crops.
- `dead` is told to the player when the person falls: that is the moment for `seen(id)`. The part then lasts at least 74 seconds.
- Whatever happens in a closed building shows as an icon with the faces concerned over its roof, until the part is over. Pressing it opens the building.
- A new kind needs an icon in play/icons.js and a line in play/scenes.js or play/signs.js. Unknown kinds are ignored.
<!-- design -->

## Questioning about something (#43)

`told().people[i].subjects`: up to three things this person can be asked about, made only from what the player has been shown. Empty for the dead, the missing and children under 14. Everybody else has at least `bread`.

`{ id, kind, person, place, day }`, with null for what does not apply:

| kind | what it is | fields |
|---|---|---|
| `theft` | something disappeared, as reported or seen (`breakin`) in the last six days | `place`, `day` |
| `missing` | somebody of their family, stairs or post who is `missing` | `person`, `day` |
| `person` | somebody of their family, stairs or post, first those whose file is not clean | `person` |
| `bread` | the bread in their house | |

Order: `{ type: 'question', person, about }`, `about` is the `id` of one of these subjects. Without `about` it works as before, and the answer comes as a report. A second order for the same person with another subject takes the place of the first.

`play().answers`: the answers of this part, one for each order with `about`. The person is `questioned` at `place` in the same part. `told().answers` holds all of the run, oldest first, for the card.

`{ id, day, part, place, who, by, about, kind, says, names, deed, line }`
- `who` was asked, `by` is the guard, `about` is the whole subject.
- `kind`: `name` (accuses `names`), `answer`, `refusal`, `nothing` (says they know nothing). **There is no kind for a lie**, on purpose: nothing here tells one. What happens later may.
- `says`: `did` (`names` did `deed`), `self` (owns up to `deed`), `home` (was at home), `well` (nothing bad to say about the person), `left` (the missing person had meant to leave), `hungry`, `little` (hardly any bread in the house), `refuses`, `nothing`.
- `names`: an id or null. `deed`: an event type such as `theft`, `hoard`, `sabotage`, or null.
- `line`: `{ who, text }`, in their own words.

If it did not come to a questioning (too ill, gone, no guard after all), there is no answer but a report, as before. An answer is not repeated in `reports`.

## What an order can be judged by (#43)

`told().stores`, as the office has it in its books. It may be as wrong as `numbers`.
- `food`: rations in the book. `mouths`: names on the list. `harvest`: what came in last time according to the farm, or null.
- `eats` and `days`: `{ full, short, thin, half }`, rations a day at each ration, and whole days the food lasts if nothing comes in.
- `levy`: `{ last: { day, due, sent } | null, next: { day, part: 'work', due }, due, sent, light, stays: { all, half, none } }`. The levy goes every day in the part `work`. `due` and `sent` are totals since day 1, in crates. `light` is how many days in a row the carts went up nearly empty. `stays` is how many rations are shared out here if that order holds and the crates are full.
<!-- balance -->

### Added while building (#43)

- `stores.guards`: `{ all, free }`, `free` is how many more orders for a guard can be given now. `stores.cells`: `{ held, of }`. These are what #39 asked for as `office`; bread is `stores.eats`, the levy is `stores.levy`.
- There is no "crates ready": they are made during the part `work` and loaded the same day, so nobody in the office can know. `levy.last` says what went up yesterday.
- `days` counts from the book and ignores what will come in; `harvest` says how much that was last time.
<!-- balance -->

### How sure an answer is (#43)

About one answer in six is not true, of accusations too. From the subject, what is said, whom it names and of what, how the two are related, the file and the part of the day, a guesser that has learned from hundreds of runs finds the lie among one lie and one true answer in 53 of 100 cases (50 is chance), for accusations in 51 to 55. A refusal is left out: it claims nothing. `test/asking.test.js` measures it.

Saves: `tried` in a save holds the options an urgent choice was answered with before the last one, so that every later word is the same after loading.
<!-- balance -->
