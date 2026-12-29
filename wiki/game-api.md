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
- `people`: every person: `{ id, name, first, sex, age, job, post, block, household, home, family: [{ id, kind }], status, file, signs }`. `status` is `free | in custody | dead | missing`. It is the office's belief: somebody whose death nobody reported is still `free`, and simply has no stay. `file` is `clean | amber | red`. `signs` are up to three short observations.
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

## Proposal: signs (design, for "places")
Wiki seen-not-read. The screen needs what an eye could see, in a form without text. Suggested: `play()` returns `signs: [{ kind, place, person, amount, day }]`, one entry per thing that is visible during this part, for as long as it lasts (not only on the day it starts).
- `person`: id or null. `place`: as in `stays`, or `block-A` for a whole block. `amount`: 0 to 1, or null. `day`: when it began.
- About a person, repeated while true: `loud` (in the queue or square), `hurt`, `ill`, `beaten`, `dead` (only in the part the body is found or carried out).
- About a place, repeated while true: `stock` at `depot` (true share of a full store, not the reported number), `fuel` at `power` (true share), `dark` at a block, `strike` at a post, `levy` at `gate` (share of the crates loaded today), `broken` (door or machine), `burnt`, `buried` at `grate` or wherever the dead are put.
- `stock`, `fuel` and `levy` are the truth, so the map can contradict the number somebody signed. The player then notices a lie by looking.
- Signs belong to the part in which they can be seen, never earlier. No reasons and no names of causes.
The screen works without `signs`; what is missing is simply not drawn. Rename or cut as you like and note it here. I build strikes, arrests, scenes and dark blocks from what exists already.
<!-- design -->
