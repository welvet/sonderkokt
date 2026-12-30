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
- Everybody has one way of speaking and keeps it all month (next section). Dry wit is one of the ways, not the house style.

## Ways of speaking
`WAYS` in `habits.js` gives everybody over twelve one of seven, from traits, age and work. People of one home, and people of one chain, get different ones where possible.
- `asks` (q) asks instead of telling. `runs` (r) runs on when afraid, commas instead of full stops. `orders` (o) gives orders at home too. `things` (t) speaks of things and never of feelings. `polite` (p) is polite to the point of absurdity. `dry` (w) jokes. `warm` (k) says the feeling.
- `lines/ways.js` holds the pools. Each line begins with the letter of its way. `re.<pool>` is the answer, in the way of whoever answers. `{r}` is the person at home the speaker loves most, `{vn}` is "Anton's name" or "my name".
- **Longer than 60 characters is never said**, with the name filled in. The test checks it with a name of five letters.
- **Strong or light (#31).** A way in every line is a tic. Turning points, first words and somebody in fear speak in their way (93%); ordinary moments mostly do not (42%, `LIGHT` in `index.js`). Letter `a` in `ways.js` is anybody: plain words for ordinary moments.
- A line without a way (the other files) is used only if it fits the way (`own` in `WAYS`). A thread may use a plain one if its step has none in that way: about 7% of adult lines. More ways for those steps is the best next work.

## How lines are made (`src/voices/`)
`makeVoices(w)` reads the world and never writes to it. It gives `hear` (spoken lines), `report`, `letters`, `urgent` and `ending`. `src/game.js` calls them.
1. **Topics.** `claims.js` turns events, new knowledge, lasting states (somebody in the cells, somebody ill), small matters from the diaries and idle moments into topics: who says it, who may hear it, about whom, how the speaker can know it, and whether it is true.
2. **Choice** (`threads.js`). A story is a person. A run opens stories in four homes and for five people (`HOMES`, `CAST`); with the people in chains and what happens to their own about twelve are followed. `RULES` says for each pool whose story it belongs to, whether it may begin one, and what must have been heard first. A consequence without its cause is not said. `FIRST` makes the first word of an arrest, a death or a theft plain. `settle()` notices what ended without an event: got well, never found out, never came back. From day 27 the people we followed get a last line. Talk that belongs to nobody (rations, claims, the queue) is at most one opening a day, between people we follow.
   - **Chains** (`chains.js`, `lines/chains.js`). What a run is built on: somebody wants something, does something for it, pays, and gets it or not. Fourteen sorts: leave, debt, refused, name, cells, plea, hush, tin, paper (signed by somebody who cannot read), ward, blamed, affair, price (paid for silence), crumbs (more bread than there should be). `find()` sees one begin, `STEPS` says which step the simulation has reached and who may say it. At most three are busy at a time and six in a run (`ACTIVE`, `EVER`), four people in each, one of a sort at a time. Who gave a name may come out at any time once the arrest has been heard. A step without an event or a diary page behind it does not exist: ask on `kernel-requests` instead of inventing it.
   - **Their own (#33).** `own.js`, `lines/own.js`. When somebody is taken, let out, dies, escapes or is sent away (`transfer`, which had no line at all before), and a husband, wife, parent, child, brother or sister is followed, the family says so that day or the next. It comes before the choice, outside every budget; until then the family's other lines wait (`blocks`). The one we have heard most goes first; any other followed spouse, parent or child says it too within three days before anything else. If none of them can, somebody near does, from the evening of the second day. For two days after it small talk, small matters, hidden things and steps of a chain that decide nothing rest (`resting`), and a dry or polite person speaks of things instead (`shaken`). In these pools nobody is polite or funny. Whoever hears that it is their own answers from `re.own.*`. Nobody may say what being sent for means.
   - **Fits the moment.** `HERE` and `OUT` in `index.js`: pools that take it for granted that somebody is here are not said of whoever is dead, gone or in the cells. A new pool of that sort belongs there.
   - **Act, turn, reckoning, return (#31).** The one line a story turns on goes before everything else: `must` in `say`, set for every step in `TURN`. A betrayal begins only with its act: an innocent question about the person before the arrest (`nam.sense.*`: how is the name spelled, which door, who is in tonight). It must not give away who did it; it is understood afterwards. No act heard, no betrayal chain. The two who nearly left speak of it (`lea.night.*`). If the fixed pair never meets, the person tells somebody else (`lea.alone`, `hus.late.any`, `eco.paid`). A new step that decides something belongs in `TURN` and needs such a way out.
   - **In between.** Somebody we follow who has not been heard for three days (`QUIET`) says how things stand (`mid.*`: back from the cells, guilt, grief, owing, a wish kept, well again). At most three times for one matter (`OFTEN`), never after a last line.
   - **A missed line.** There is no list on screen, and most missed lines are said at home. `TURN` names the steps a story turns on: they are preferred outside or at work, and when one falls inside, `ECHO` lets somebody who was in it come back to it outside within six days (pools `eco.*`). No turning point should exist only in a bedroom.
   - **An ending that is heard.** `DONE` in `chains.js` holds the steps that count as an outcome. If none comes, `NOTHING` gives somebody one plain line saying so (pools `noe.*`, `petition.nothing`), once the thread has been quiet for nine days or from day 25. No chain begins after day 21, and after day 24 only an arrest, a death, an escape or an illness opens a story.
   - **No long silence.** Somebody we follow who has not been heard for four days (`GAP` in `index.js`) goes first and may talk about ordinary things to anybody near.
   - **Cast.** Somebody without a part of their own stays silent, and nobody is brought in only to listen. New people come in the first weeks only.
   - **Absence** (`absence.js`). When somebody we follow is taken, dies or gets away, the closest person carries it: one memory (two for a prisoner, because those are visits and parcels) about their things, their work or what the two shared (`miss.<matter>.a` if the speaker began it, `.o` for the other one), and one from day 27. If the other half of a small matter is somebody else, they get one line too.
   - **News.** `knows` in `threads.js` holds who has heard or said what. Nobody is told twice, and whoever was in on an escape is not surprised by it.
   - **One hidden thing** (`hidden.js`, `lines/hidden.js`). A secret of the simulation, or a name asked for round a faction's table: four lines over the month, each innocent alone. Heard in about 70% of runs. Never explain it on screen, and never let it settle what the Capital is.
3. **Wording.** `CLASH` in `index.js` lists pairs one person may not both say. "He" for somebody nobody named blocks a line: name the clerk. One whole line from the topic's pool. Nothing is used twice in a run. When a pool is empty, nobody speaks. Nobody says "my son Gregor": the screen shows who is related. Parents are Mum and Dad only within the family, "my mother" to anybody else; everybody else is a name. The way of speaking decides which lines somebody may use. A few strong lines are in `RARE` in `index.js` and exist in one run of four. `used()` can be saved so that a later run avoids earlier lines.

Truth and the way somebody knows a thing stay inside. `why(id)` shows them to tests and writers. The screen must not ask.

### After #35 (`answers.js`, `room.js`)
- **Said once.** News (arrest, release, death, departure) is told at most once a day, and not to somebody who has said or heard it (`fact` in `own.js`). The others of the family then say an `.after` line: what it is like, not what happened.
- **Answered.** A loss, a confession or a betrayal said to somebody of the same home or family gets an answer at once (`GRAVE` in `index.js`, pools `ans.*`, `re.own.*`). No small talk in that place, or by those two that day.
- **No jokes** by or to somebody within two days of a loss of their own. Their dry way becomes plain.
- **Children** of twelve or less are asked no adult questions and told no secrets. The lie about the far pump is heard when it is told (`tell.pump`), if we know the family.
- **Keepsakes** are shown once. They return only if something happens: taken along, in the pocket at the fence, found after a death (`lea.took`, `lea.pocket`, `lea.found`).
- **A hidden death** (`p.kept`): no line, report or ending may say it, at home either. Up to three harmless lines, one a day (`room.two`, `room.bed`, `room.child`, `room.ask`, `room.home`). When it comes out, the family says it (`death.own.late`), and whoever was told about the cold remembers it (`room.after`).
- After a name write "is" or "has", never "'s".

### After #37 (`keep.js`, `room.js`)
- **Keepsakes** (event `keepsake`): the owner and whoever has the thing now say one line each (`kee.*`), on different days. It is shown before (`lea.want.*`): early by up to two people, later as soon as the owner is hungry or ill. A line may not contain "{x}'s {word}": that is the name of a secret event, and `game.test.js` finds it.
- **Found out** (event `found-out`): the finder tells how (`death.found.<how>`), the one who hid it what it costs (`death.own.<end>`), and whoever was told about the cold remembers it (`room.after`). No last word about the dead comes before that; after a last word `room.after` is not said.
- Measured on 70 unseen runs: 56 of 58 keepsakes heard, 49 shown before; 41 of 41 finders, 32 of 41 with the cost; 135 lines a run.
- Finished: 1,074 of 1,203 begun threads (89.3%), now on 96 runs. Most often open: petitions (21 of 112), arrests (31 of 302), names given (13 of 126), and cells (8 of 25).
- Where lines are spoken (60 runs, 136 a run): morning 33, work 40, evening 41, night 21, curfew 0. By place: homes 43%, queue 17%, work places and other buildings the rest; 22% outdoors, nearly all of them in the evening queue. Without a line outdoors: 94% of mornings, 98% of work, 52% of evenings, 95% of nights. Without any line: 17, 30, 37, 46%.

### Writing a line
- `lines/turns.js` first words, reasons, endings and last lines, `lines/days.js` ordinary days, `lines/deeds.js` events, `lines/small.js` the small matters, `lines/absence.js` who is missed, `lines/hidden.js` the hidden thing, `lines/office.js` report, letters, urgent choices, end.
- `a / b` is a line and the answer. Slots: `{l}` listener, `{x}` the person talked about, `{y}` a third, `{he} {him} {his}` for x, `{kid}` the speaker's child, `{thing}`, `{n}`. If a slot is unknown the line is not used.
- First sign: `*` a child, `+` old, `!` hot-headed, `~` careful, `<` the other one begins and the speaker answers.
- A new event needs a row in `HANDLE` in `claims.js`, a pool, and a row in `RULES` in `threads.js`. **A pool without a row in `RULES` is switched off.** Dozens are off on purpose (factions, favours, scavenging, most secrets): they are good lines, but they opened stories nobody could follow. A new small matter needs its label in `LABEL` and rows that quote words from its diary lines. **If somebody rewords those diary lines, the spoken line falls silent** and no test says so.
- Read whole runs, not pools. Most faults were the right line from the wrong person.

### Measured
After #31, 48 runs on seeds not used for tuning (before in brackets): act heard 100% (76), of betrayals 100% (35); turn 94% (88); reckoning 90% (82), of leaving 11 of 12 (3 of 11); return 95% (74). Threads with every moment 91% (66). 129 lines a run (141), 10.7 people followed (14.7). There are fewer betrayals (54 against 80), because one without a heard act is not told.
After #33, 120 runs through `game.js` with five players, unseen seeds: arrests, releases, deaths and departures of a followed person's own spoken of in time 99% (53); by the family itself, where one of them was there to say it, 99% (50); 132 lines a run (126).
After #35, unseen seeds (before in brackets): grave lines at home without an answer 4% (64); news twice on a day or to somebody who knew, 8 lines in 60 runs (251); adult questions to children 2 (15); in time 99%, by the family 99%, counting a hidden death from the day it comes out; 133 lines a run (131). Of 60 hidden deaths in 70 runs none was given away, 52 were hinted at; 23 came out before the last day and 22 were voiced at once.
Silent for more than five days, alive and free, after #31: 5% (17) counted from the day their story begins to the end of the month. Counted from the first time they are heard at all, which may be a stray line before their story: 12% (22).
Weakest: hidden illness, debts and papers, whose reckoning is heard in about four of five. Lines outside every thread 12%. Begun threads with an ending 90%.
Whoever gets out is always spoken of, and two days later somebody says what is known, or that nobody knows (`gone.known`).
Lines already heard in an earlier run, with `used()` carried over: 4% in the second run, about 33% in the ninth.
**A fault found in #29:** the score that chooses who speaks was NaN for about three topics in four, so weights mostly did nothing and the first candidate won. It was in the committed version too, so rounds 6 and 7 were read with it. A score that is not a number now throws.
Tests: four files that run at the same time under `node --test` and do not need each other: `test/voices-lines`, `voices-stories`, `voices-losses`, `voices-hidden`. A new test goes into the one that is quickest. They check causes before consequences, few homes, at most two memories for a loss, four people in a chain, a result in most runs, that act, turn, reckoning and return are heard near their time, that few followed people fall silent, that nobody passes over what happened to their own, that ways are strong at turning points and light elsewhere, that turning points leave the home, that begun threads end, and that a line needing an earlier one comes after it.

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

## Questioning (#42)
- `voices.answer(w, a)` in `src/voices/quiz.js`, words in `lines/quiz.js`: pools `quiz.<subject>.<says>` in seven ways of speaking, `quiz.again.*` for somebody fetched before, `quiz.person.did.other` with `{did}` for rarer deeds.
- **A lie cannot be heard.** Nothing in the voices reads `a.lie`. The test plays the same months twice, the second time with every `lie` turned round, and wants the same words. No line may use "honestly", "to tell the truth" and the like.
- What can still give a lie away is the deed, not the wording: that lies with the simulation (note on #43).
- Afterwards it is felt: at home somebody asks (`fetched.home`), on the stairs they talk and keep their distance (`fetched.heard`). These lines leave open what was said.
- With very many questions a month (about 170) one kind of answer repeats: "hardly any bread", about 40 times from 25 lines. No line is repeated by the same person while there are others.
<!-- story -->
