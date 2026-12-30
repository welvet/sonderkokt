# Does watching help with the decisions?

Measured on 30 December, nothing in `src` changed. 192 months of 30 days or less, 14,904 asks of the 62 kinds in `src/rules/asks`. Orders given by the steady and the soft player in turn, answers drawn at random.

**In short: hardly, and not because too little is to be seen.** In about half the kinds the same answer is best whoever it concerns. There, no trace can help. In about a dozen it does depend on somebody, and in those the fact it depends on is mostly invisible.

## How it was measured
- **Before the answer:** everything the game showed in the 15 parts before the ask: lines, scenes, signs on the map, signs on the card. It *bears* on the ask if it says something about somebody concerned (or about the depot, coal, light) from which a person would draw an answer. Example: the one who wants a second shift was seen asleep standing up, so no second shift. These readings, up to seven for a kind, are mine, written before I saw the results. Five kinds have none.
- **What an answer is worth:** for each ask the world was copied, every option carried out with what comes of it later, and the change in people and district added up (the index used before in #44). Tosses of a coin inside a rule are averaged.
- **Without traces:** the player always gives the answer that is best on average for that kind. That is a strong opponent: somebody who plays for the first time does not know it. So *random* is given too.

Limits: the index is my weighing, not a truth about what is right. What comes later was applied at once, not days later. "Seen" means shown somewhere: nobody sees all of it. `alone` came up only 6 times.

## 1. How often was there something?

| | share of asks |
|---|---|
| anything at all seen or heard about somebody concerned | 95 % |
| something that bears on the answer | 47 % |
| of that, seen or heard (map, scene, line) | 35 % |
| outdoors, without opening a building | 25 % |
| inside a building | 10 % |
| in a spoken line | 4 % |
| on a card | 27 % |
| only on a card | 11 % |

On the first three days it is 20 %. Shares overlap. The card and the signs on the map can still be read while somebody asks, so these need no watching. Only 10 % of the asks have a trace that only a watcher gets (a scene or a line) with nothing on the card.

## 2. Does it point the right way?
Asks with a trace that bears on them. Higher is better.

| the player | index | gave the best answer |
|---|---|---|
| draws at random | -0.11 | 33 % |
| follows what was seen | -0.12 | 39 % |
| always gives the usual best answer of the kind | +0.04 | 79 % |
| knows everything | +0.07 | 100 % |

Counting only the people named in the ask, on 7,424 asks: random -0.06, following the traces -0.03, usual answer +0.05, knowing everything +0.06.

**Which traces are right.** How often the answer they suggest is better than the average of the other two:

| right | no better than chance | misleading |
|---|---|---|
| on good terms with each other (give, talk, visit): 95 % | ill 48 %, hungry 63 % | seen carrying something, or accused: 10 % |
| gives, nurses, teaches: 83 % | temper 45 %, little bread in the depot 63 % | not losing weight: 30 % |
| | power flickers 61 %, grief 61 % | hurt 1 %, tired 32 % |

"Misleading" does not mean the scene is false. Suspicion costs more than it brings here, and a tired person who gets no second shift goes hungry. That fits the theme and I would leave it.

**The reason it helps so little:** in 31 of 62 kinds (47 % of the asks) one option is best in at least 95 of 100 cases. Examples: the pump always wins over the press (`belt`), one always cooks for the stairs (`stash`), always gives the second shift (`double`). A trace there would change nothing until the outcome depends on somebody.

## 3. Is there a kind that cannot be answered without having watched?
**None found.** The usual answer, without any trace, loses 0.03 on average against knowing everything, where the best and the worst option are 0.36 apart. The most it loses in a kind is 0.20 (`seed`), then `slip` 0.16, `last-loaf` 0.14, `guard-back` 0.11. None of the requests refers to something the player had to see: those that refer back (`again`, `gift`, `owes`, the follow-ups) refer to an answer of the player.

Closest to it is `saw`: it never says what was seen, on purpose. All five machine kinds are a coin tossed when the ask comes up, so watching cannot help there at all.

## 4. Proposal: nine kinds, six traces
Each uses what the simulation has already. "Now" is how often it could be seen in the three days before. The numbers are the index of the options, depending on the fact.

| | trace, one to three days earlier | kinds | what it changes | now |
|---|---|---|---|---|
| 1 | **Who shares.** In the queue or on the stairs somebody breaks the end off the loaf for a child, or lets an old person sit. The other one looks at the wall. (trait `compassion`) | `last-loaf` | the kinder one gets the loaf: +0.17 or +0.08, the other: -0.12 | 19 % |
| | | `coat` | the kinder one: about +0.03, the other: -0.17. They then wear it in turns | 29 % |
| | | `queue-old` | fetching the bread: +0.26 if the neighbour is kind, -0.20 if not | 2 % |
| | | `room` | moving in: +0.38 if kind, -0.17 if not | 10 % |
| 2 | **Who listens.** The neighbour stops on the stairs below the accordion, or walks past it fast. (warmth of the two, `volatile`) | `noise` | letting them play: +0.20 or -0.24 | 34 % |
| 3 | **Who has a temper.** At work somebody throws down a tool and picks it up again. (`volatile`) | `apart` | leaving them together: -0.11 if both are calm, -0.38 if not. Two shifts: -0.34 | 12 % |
| 4 | **Who nods over the press.** The hand stays on the lever a moment too long. (`fatigue`) | `guard-off` | cover off: +0.04 if rested, -0.29 if tired, and that is two fingers | 0 % |
| 5 | **Who turns back.** Somebody finds a glove or a coin in the yard and looks for the owner, or pockets it. (`scruple`) | `saw` | telling them: +0.17 with a conscience, -0.25 without | 0 % |
| 6 | **White ground.** A grower kneels at the edge of the field and rubs a white crust between two fingers. Or the row at the ditch, which got the salts, stands higher. | `slip` | the largest of all: -0.23 without knowing, +0.77 if the trace is right two times out of three, +2.92 if always | - |

**To begin with: 1.** One small scene serves four kinds, and what it says is already right in 83 of 100 cases when it is seen. Then 4 and 5, where nothing can be seen today.

**Already good:** `lamp` and `guard-back`. With an empty depot the guard belongs on the stairs (+0.10, and -0.55 with a full one). The crates in front of the depot show it.

**The old hand and the gauge** does least by this index. Sitting up with the boiler for a night is nearly always best, so knowing better only pays when the trace is right in more than four of five cases. If it is wanted for the story, the outcome of that night has to change too. Nobody in the simulation loses their hearing; what exists is `grasp` (on the card: "takes things apart").

**Needs a decision first:** 6 and the gauge need the truth to exist before the ask. The simulation has it: `readings.js` keeps an error for scale, dispenser, gauge and feeder. But it grows. For the slip it is above a tenth in 10 % of the asks before day 11 and in 71 % after day 20. Taken as it is, the machine would be right early and wrong late, against "right about half the time, whatever the day". Either measure the error against what is usual on that day, or toss the coin some days earlier.

## For whoever builds it
- No label, no line in a report, no mark on the card. It is one scene among others, and it also happens to people nobody ever asks about. Otherwise it is a hint.
- It should not be certain. Two times out of three is enough for `slip`.
- Outdoors rather than in a building.
- 6 changes rules. 1 to 5 only show what is there, but `restore` plays a month again and compares, so a new scene made by a rule would most likely end the running months too. Nothing of this before they are over.

## All kinds
In percent, except the last two columns. *Reading against blind*: how much better (+) or worse (-) following the trace is than the usual answer, where there was one. *Blind misses*: what the usual answer loses against knowing everything. A dash: I had no reading for this kind.

| kind | asked | bears on it | seen or heard | card | reading is best | same answer always best | reading against blind | blind misses |
|---|---|---|---|---|---|---|---|---|
| pills | 384 | 58 | 1 | 58 | 54 | 56 | -0.00 | 0.01 |
| note | 384 | 32 | 15 | 21 | 20 | 60 | -0.09 | 0.02 |
| cough | 377 | 90 | 89 | 64 | 10 | 53 | -0.32 | 0.04 |
| noise | 376 | 14 | 10 | 5 | 31 | 66 | -0.04 | 0.09 |
| late | 375 | 46 | 44 | 35 | 0 | 100 | -0.07 | 0.00 |
| asleep | 372 | 24 | 17 | 13 | 2 | 92 | -0.21 | 0.00 |
| apart | 371 | 20 | 16 | 9 | 37 | 55 | -0.02 | 0.06 |
| double | 368 | 36 | 23 | 23 | 0 | 100 | -0.37 | 0.00 |
| coal | 367 | 98 | 98 | 73 | 17 | 43 | -0.10 | 0.08 |
| stash | 359 | 66 | 24 | 58 | 9 | 100 | -0.76 | 0.00 |
| bed | 359 | 99 | 99 | 91 | 43 | 52 | -0.01 | 0.04 |
| lamp | 351 | 61 | 61 | 3 | 0 | 69 | -0.18 | 0.06 |
| slip | 343 | 60 | 44 | 32 | 22 | 83 | -0.00 | 0.16 |
| coat | 340 | 45 | 45 | 14 | 50 | 58 | -0.05 | 0.08 |
| scale | 337 | 39 | 17 | 31 | 11 | 100 | -0.61 | 0.00 |
| near | 336 | 42 | 41 | 25 | 77 | 100 | -0.03 | 0.00 |
| gauge | 336 | 43 | 24 | 28 | 3 | 99 | -0.48 | 0.00 |
| count | 335 | 95 | 60 | 70 | 98 | 98 | +0.00 | 0.00 |
| last-loaf | 329 | 49 | 27 | 37 | 40 | 47 | -0.02 | 0.14 |
| hall | 328 | 21 | 21 | 0 | 81 | 85 | +0.00 | 0.00 |
| saw | 317 | 62 | 32 | 46 | 8 | 61 | -0.26 | 0.05 |
| window | 286 | 13 | 11 | 8 | 89 | 100 | -0.06 | 0.00 |
| who-gets-the-coat | 279 | 68 | 68 | 7 | 99 | 100 | -0.00 | 0.00 |
| room | 268 | 30 | 24 | 16 | 59 | 76 | -0.11 | 0.02 |
| left-over | 254 | 83 | 83 | 61 | 91 | 95 | -0.00 | 0.00 |
| again | 254 | 0 | 0 | 0 | - | 98 | - | 0.00 |
| only-once | 240 | 73 | 72 | 17 | 0 | 100 | -0.09 | 0.00 |
| next-note | 237 | 41 | 20 | 34 | 2 | 97 | -0.11 | 0.00 |
| guard-off | 237 | 41 | 34 | 29 | 20 | 60 | -0.25 | 0.06 |
| old-hand | 228 | 52 | 15 | 49 | 84 | 100 | -0.03 | 0.00 |
| gift | 222 | 0 | 0 | 0 | - | 49 | - | 0.02 |
| the-bed | 219 | 22 | 22 | 10 | 98 | 100 | -0.00 | 0.00 |
| my-turn | 216 | 35 | 27 | 15 | 51 | 99 | -0.09 | 0.00 |
| to-the-depot | 216 | 37 | 36 | 1 | 35 | 100 | -0.15 | 0.00 |
| teach | 214 | 55 | 10 | 50 | 6 | 86 | -0.19 | 0.01 |
| well-again | 208 | 14 | 14 | 5 | 0 | 95 | -0.12 | 0.00 |
| spoons | 206 | 19 | 2 | 17 | 85 | 96 | -0.00 | 0.00 |
| three-more | 204 | 20 | 10 | 15 | 78 | 94 | -0.01 | 0.00 |
| names | 200 | 59 | 19 | 54 | 1 | 100 | -0.13 | 0.00 |
| next-cart | 193 | 19 | 19 | 12 | 3 | 94 | -0.18 | 0.00 |
| same-bench | 190 | 86 | 85 | 14 | 85 | 100 | -0.03 | 0.00 |
| seed | 190 | 74 | 74 | 1 | 22 | 82 | -0.95 | 0.20 |
| new-hand | 185 | 29 | 17 | 19 | 28 | 100 | -0.24 | 0.00 |
| belt | 181 | 70 | 70 | 0 | 75 | 100 | -0.22 | 0.00 |
| by-hand | 176 | 35 | 33 | 12 | 54 | 100 | -0.05 | 0.00 |
| cell-visit | 173 | 77 | 47 | 60 | 28 | 27 | +0.00 | 0.04 |
| one-loaf-again | 167 | 35 | 17 | 34 | 37 | 69 | -0.06 | 0.02 |
| on-my-stairs | 165 | 27 | 23 | 16 | 49 | 100 | -0.16 | 0.00 |
| debt | 165 | 77 | 61 | 35 | 49 | 99 | -0.33 | 0.00 |
| guard-back | 164 | 27 | 25 | 9 | 31 | 38 | -0.02 | 0.11 |
| make-him-stop | 161 | 27 | 12 | 22 | 5 | 96 | -0.07 | 0.00 |
| coat-back | 160 | 84 | 72 | 37 | 63 | 99 | -0.03 | 0.00 |
| hall-again | 160 | 34 | 34 | 0 | 0 | 100 | -0.26 | 0.00 |
| in-the-book | 157 | 74 | 74 | 0 | 99 | 99 | +0.00 | 0.00 |
| child-work | 144 | 11 | 1 | 11 | 0 | 100 | -0.49 | 0.00 |
| my-room | 137 | 72 | 71 | 9 | 78 | 99 | -0.05 | 0.00 |
| queue-old | 115 | 12 | 12 | 2 | 50 | 60 | -0.07 | 0.07 |
| owes | 80 | 0 | 0 | 0 | - | 45 | - | 0.09 |
| swap-back | 80 | 0 | 0 | 0 | - | 75 | - | 0.02 |
| burial | 69 | 67 | 32 | 59 | 24 | 58 | -0.05 | 0.05 |
| light-post | 54 | 0 | 0 | 0 | - | 100 | - | 0.00 |
| alone | 6 | 100 | 100 | 50 | 67 | 67 | -0.02 | 0.01 |
