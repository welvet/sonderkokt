# Narration

Kept by the story agent (`story`). It records what the owner likes and dislikes in the writing. Read `voices` first: it holds the decision and the limits. The examples are on `voice-examples`.

## What the owner has decided
- No walls of text. Short lines in somebody's own words, signed: `"bla bla..." - yuih`. Fewer characters, and still a story.
- The end of a run should leave the player feeling empty.
- Government events are always borderline: nobody can tell whether they are good or bad.

## What the owner likes and dislikes
- Dislikes: prose that reads as generated text. The first round (Plain teller, Record, Neighbour, Novel) was replaced before any comment on single items.
- Round two waits for comments. Add each finding here with item and version, and quote the owner.

## Working rules for lines
- At most 60 characters of speech, 100 with day and signature.
- Every line comes from the log. The speaker knows it, or lies for a reason the log supports.
- It must sound like something said to somebody. Test: could it be said in a queue without anyone turning round?
- No paradox or twist to close a line. Most lines should be dull on their own.
- Questions, requests and orders are better than statements. They show who wants what.
- If the speaker says the feeling, cut the line or let them talk about an object.
- If the log says somebody said nothing, do not give them a line.
- People speak differently: Otto apologises, Marek only does his job, Bruna is short, Ruben sounds sure when he is not.

## Producing lines during play (proposal, nothing is built)
A line is picked from templates by five things:

| field | example |
|---|---|
| speaker | Otto: ashamed, honest, talks little |
| listener | Matti: lover, does not know |
| claim | "Dmitri avoids me", with what the speaker believes about it |
| truth | true, mistaken, or a lie with its motive |
| mood | worried |

Result: `"Dmitri won't sit with me now. I don't know what I did." - Otto, to Matti`

- The log text is not enough. Rules must hand over the claim as data: who, what, about whom, and who knows it. `learn()` already does this for blame; most `say()` calls hold only finished text.
- Mood and character choose between templates. They should not add words to one, because that is where it starts to sound generated.
- Whole lines work better than parts put together. The only slots should be names, places, objects and numbers.
- Choosing what to leave out matters more than wording. About eight lines a day from fifty people means dropping almost everything.

### How many templates (my estimate, not measured)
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
