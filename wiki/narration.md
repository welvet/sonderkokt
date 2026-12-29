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
- If the log says somebody said nothing, do not give them a line.
- People speak differently: Otto apologises, Marek only does his job, Bruna is short, Ruben sounds sure when he is not.

## How lines are made (`src/voices/`)
`makeVoices(w)` reads the world and never writes to it. It gives `hear` (spoken lines), `report`, `letters`, `urgent` and `ending`. `src/game.js` calls them.
1. **Topics.** `claims.js` turns events, new knowledge, lasting states (somebody in the cells, somebody ill), small matters from the diaries and idle moments into topics: who says it, who may hear it, about whom, how the speaker can know it, and whether it is true.
2. **Choice.** Seven people are followed for as long as they live and stay, chosen with `telling()`, at most two from one home. Their topics come first. A small matter that has begun goes on. On an ordinary day there are about nine openings, some with an answer.
3. **Wording.** One whole line from the topic's pool. Nothing is used twice in a run. When a pool is empty, nobody speaks. `used()` can be saved so that a later run avoids earlier lines.

Truth and the way somebody knows a thing stay inside. `why(id)` shows them to tests and writers. The screen must not ask.

### Writing a line
- `lines/days.js` ordinary days, `lines/deeds.js` events, `lines/small.js` the small matters, `lines/office.js` report, letters, urgent choices, end.
- `a / b` is a line and the answer. Slots: `{l}` listener, `{x}` the person talked about, `{y}` a third, `{he} {him} {his}` for x, `{kid}` the speaker's child, `{thing}`, `{n}`. If a slot is unknown the line is not used.
- First sign: `*` a child, `+` old, `!` hot-headed, `~` careful, `<` the other one begins and the speaker answers.
- A new event needs a row in `HANDLE` in `claims.js` and a pool. A new small matter needs its label in `LABEL` and rows that quote words from its diary lines. **If somebody rewords those diary lines, the spoken line falls silent** and no test says so.
- Read whole runs, not pools. Most faults were the right line from the wrong person.

### Measured
About 1,680 templates in 416 pools, 300 to 330 spoken lines in a run, answers included. The hardest used pools are arrests in the family, informers and illness.
Hardly ever heard: affairs and faction searches, because the simulation seldom puts those people in one place.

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
