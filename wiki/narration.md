# Narration

Kept by the story agent (`story`). It records what the owner likes and dislikes in the writing. Read `voices` first: it holds the decision and the limits. The examples are on `voice-examples`.

## What the owner has decided
- No walls of text. Short lines in somebody's own words, signed: `"bla bla..." - yuih`. Fewer characters, and still a story.
- The end of a run should leave the player feeling empty.
- Government events are always borderline: nobody can tell whether they are good or bad.

## What the owner likes and dislikes
- Dislikes: prose that reads as generated text. The first round (Plain teller, Record, Neighbour, Novel) was replaced before any comment on single items.
- The review tool is gone. The lead judges the lines; the owner gives directions.

## Working rules for lines
- At most 60 characters of speech, 100 with day and signature.
- Every line comes from the log. The speaker knows it, or lies for a reason the log supports.
- It must sound like something said to somebody. Test: could it be said in a queue without anyone turning round?
- No paradox or twist to close a line. Most lines should be dull on their own.
- Questions, requests and orders are better than statements. They show who wants what.
- If the speaker says the feeling, cut the line or let them talk about an object.
- Name the thing. No line may point at something the listener has not been told ("You never skip one.", "There's no note."). For an escape, say the drain and the fence.
- If the log says somebody said nothing, do not give them a line.
- People speak differently: Otto apologises, Marek only does his job, Bruna is short, Ruben sounds sure when he is not.

## How lines are made (`src/voices/`)
`makeVoices(w)` reads the world and never writes to it. It gives `hear` (spoken lines), `report`, `letters`, `urgent` and `ending`. `src/game.js` calls them.
1. **Topics.** `claims.js` turns events, new knowledge, lasting states (somebody in the cells, somebody ill), small matters from the diaries and idle moments into topics: who says it, who may hear it, about whom, how the speaker can know it, and whether it is true.
2. **Choice** (`threads.js`). A story is a person. A run follows about eight homes, never more than ten, and the people in them. `RULES` says for each pool whose story it belongs to, whether it may begin one, and what must have been heard first. A consequence without its cause is not said. `FIRST` makes the first word of an arrest, a death or a theft plain. `settle()` notices what ended without an event: got well, never found out, never came back. From day 27 the people we followed get a last line. Talk that belongs to nobody (rations, claims, the queue) is at most one opening a day, between people we follow.
   - **Chains** (`chains.js`, `lines/chains.js`). What a run is built on: somebody wants something, does something for it, pays, and gets it or not. Fourteen sorts: leave, debt, refused, name, cells, plea, hush, tin, letter, ward, blamed, affair, price (paid for silence), crumbs (more bread than there should be). `find()` sees one begin, `STEPS` says which step the simulation has reached and who may say it. At most three are busy at a time, four people in each, one of a sort at a time. Who gave a name may come out at any time once the arrest has been heard. A step without an event or a diary page behind it does not exist: ask on `kernel-requests` instead of inventing it.
   - **A missed line.** There is no list on screen, and most missed lines are said at home. `TURN` names the steps a story turns on: they are preferred outside or at work, and when one falls inside, `ECHO` lets somebody who was in it come back to it outside within six days (pools `eco.*`). No turning point should exist only in a bedroom.
   - **An ending that is heard.** `DONE` in `chains.js` holds the steps that count as an outcome. If none comes, `NOTHING` gives somebody one plain line saying so (pools `noe.*`, `petition.nothing`), once the thread has been quiet for nine days or from day 25. No chain begins after day 21, and after day 24 only an arrest, a death, an escape or an illness opens a story.
   - **No long silence.** Somebody we follow who has not been heard for four days (`GAP` in `index.js`) goes first and may talk about ordinary things to anybody near.
   - **Cast.** Somebody without a part of their own stays silent, and nobody is brought in only to listen. New people come in the first weeks only.
   - **Absence** (`absence.js`). When somebody we follow is taken, dies or gets away, the closest person carries it: one memory (two for a prisoner, because those are visits and parcels) about their things, their work or what the two shared (`miss.<matter>.a` if the speaker began it, `.o` for the other one), and one from day 27. If the other half of a small matter is somebody else, they get one line too.
   - **News.** `knows` in `threads.js` holds who has heard or said what. Nobody is told twice, and whoever was in on an escape is not surprised by it.
   - **One hidden thing** (`hidden.js`, `lines/hidden.js`). A secret of the simulation, or a name asked for round a faction's table: four lines over the month, each innocent alone. One per run. Never explain it on screen, and never let it settle what the Capital is.
3. **Wording.** One whole line from the topic's pool. Nothing is used twice in a run. When a pool is empty, nobody speaks. Nobody says "my son Gregor": the screen shows who is related. Parents are Mum and Dad at home and to the young, everybody else is a name. A habit (`habits.js`) is a preference for some lines (short ones, questions, food, clothes, the house), never a word added to them. A few strong lines are in `RARE` in `index.js` and exist in one run of four. `used()` can be saved so that a later run avoids earlier lines.

Truth and the way somebody knows a thing stay inside. `why(id)` shows them to tests and writers. The screen must not ask.

### Writing a line
- `lines/turns.js` first words, reasons, endings and last lines, `lines/days.js` ordinary days, `lines/deeds.js` events, `lines/small.js` the small matters, `lines/absence.js` who is missed, `lines/hidden.js` the hidden thing, `lines/office.js` report, letters, urgent choices, end.
- `a / b` is a line and the answer. Slots: `{l}` listener, `{x}` the person talked about, `{y}` a third, `{he} {him} {his}` for x, `{kid}` the speaker's child, `{thing}`, `{n}`. If a slot is unknown the line is not used.
- First sign: `*` a child, `+` old, `!` hot-headed, `~` careful, `<` the other one begins and the speaker answers.
- A new event needs a row in `HANDLE` in `claims.js`, a pool, and a row in `RULES` in `threads.js`. **A pool without a row in `RULES` is switched off.** Dozens are off on purpose (factions, favours, scavenging, most secrets): they are good lines, but they opened stories nobody could follow. A new small matter needs its label in `LABEL` and rows that quote words from its diary lines. **If somebody rewords those diary lines, the spoken line falls silent** and no test says so.
- Read whole runs, not pools. Most faults were the right line from the wrong person.

### Measured
After #27, 48 runs: 196 spoken lines a run, answers included; about 27 people heard. Begun threads with an ending: 95% (83% before, on the same rules), counting the plain "nothing came of it" as an ending. Longest silence of a followed person who is alive and free: median 3 days, 90% within 4, worst 16; over five days for 45 of 672 (238 of 651 before). Turning points said at least once outside a home: 89%, in the open: 39%.
Tests: `test/voices.test.js` checks causes before consequences, few homes, at most two memories for a loss, four people in a chain, a result in most runs, that turning points leave the home, that begun threads end, that a line needing an earlier one comes after it, and that few followed people are silent for a week.

## The estimate from before it was built
- Eight lines a day is about 240 in a run and 1,900 in eight runs.
- The events are not evenly spread. An arrest in the family, hunger and illness could make up half of all lines, and that is where repeats show first.
- With three versions of each claim, players will notice in the first run. Short lines are easier to recognise than long ones.
- First run without obvious repeats: about 400 lines, with 15 to 20 for each of the ten most common claims and 4 to 6 for each of 40 others.
- Eight runs: 1,200 to 1,500 lines. Some repeats will still be noticed.
- Cheap help: never use a template twice in a run, remember used ones between runs, and stay silent when nothing fresh is left.
- Odd lines are remembered. `"I'll put the kettle on."` can come back. `"How is the old dog?"` can be used once.
- A language model can draft variants before release, for a person to throw most of them away. Live generation is not needed.

## Sources of round two
The rules have changed since, so these seeds may now give other lives.
- Aron: seed 13, harsh. Otto: seed 12, steady. The wall, report, Capital, urgent choice and end: seed 2, steady. All from the logs of round one.
- Ordinary day: seed 9, steady, day 4, from the rules as they were when round two was written.
