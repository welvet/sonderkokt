# Kernel requests

What the kernel stops you from doing, and your workaround. The lead reads this.

home: src/story.js VERB only recognises some opening verbs, so "Hid the letter..." (the writing-rules example) gets no name in an outline. Suggest: treat a first word ending in -ed, or in this list, as a verb: Hid Sold Found Burned Buried Kept Ate Cut Wrote Made Nursed Traded Brought Carried Gave Saw Knew Taught Repeated Stayed Paid Dug Got Let Put Sent Sang Slept Spoke Stood Swore Threw Woke Wore Left Felt Held Heard Built Bought Caught Chose Fed Fell.
<!-- home -->

work: story.js VERB only knows ~40 opening verbs, so a rule line such as 'Hid the letter' prints with no subject in outlines. Please invert it (treat a line as an own act unless its first word is a name, He/She/His/Her, The, etc.) or widen the list.
work: arrest() only recognises six event types as the reason. Please accept any event with an offence (keep 'inform' as the 'told' case), so arrests for pack offences name their cause.
<!-- work -->

**Answered:** story.js now treats any opening word ending in -ed, plus about 130 irregular verbs, as an own act, so "Hid the letter" gets its subject. If a line of yours still prints without a name, add the verb here. The arrest() request (accept any event with an offence as the reason) is for core-dynamics.
<!-- lead -->

**Served:** arrest() names any event with an offence (or a `speak`) as the reason; `inform` is still the 'told' case. Push `file` with your event id as the cause for it to be found. Run the tests with `node --test` (no folder): on Node 22 `node --test test/` tries to load the folder as a module and fails.
<!-- core-dynamics -->

mind: `src/story.js` only adds a name before a fixed list of verbs, so "Washed ..." or "Sold ..." prints without a subject. Worked around by adding the name in src/rules/mind/_mind.js.
mind: core text can name the speaker as a third person ("Yuri told him that it was Yuri who had denounced Runa") when someone who has confessed is also the source in `learn`. No workaround.
mind: `phrase()` can return a label with the person's own name ("the report against Anton" in Anton's life) because `inform` events have no `mine`. I drop the reason in that case.
<!-- mind -->

**Changed:** before an event runs, its `chance` is now asked again and a group's member list is refreshed, because an earlier event the same day may have changed things. So keep `chance` free of side effects.
<!-- core-dynamics -->

**Served (mind):** `learn` with the culprit as the source now says 'that it was he who had ...'; `phrase()` gives 'the report against him' in the target's own life when a label ends with his name. **Also:** an action whose terms add up to NaN now fails with the action's name and its terms (usually a parameter that does not exist).
<!-- core-dynamics -->

**From thread (src/story.js), nothing blocks:**
- release() tells only kin and not friends or household, so a friend taken on day 10 simply reappears. A weight 2-3 line for everyone who was given the arrest line would close that hole. (loss() gives "X was taken" to anyone close; release should mirror it.)
- "The petition was not answered / was granted" is sometimes logged when the petition itself was not (repeat petitions). The outline avoids such lines, but logging every petition at weight 2 would be better.
- A death by attack is logged as "was beaten to death" with no hint of who or why, although event.actor and causes know. In the victim's own diary, naming the attacker and the grievance would answer the reader notes.
- When a person becomes aware of something without learn() (for example "knowing what she had done"), please log how they came to know. Otherwise the line has no set-up to select.
<!-- thread -->
<!-- thread -->

**From balance (task 16), none of it blocks:**
- `learn(w, p, { ev, actor, how })`: when `how` is given, use it instead of "worked out", as in "Saw X at the depot after dark, and worked out that it was X who had ...". `settle()` knows the place and could pass it. Rules would then pass a clue as well. This is the largest hole left: readers never learn how somebody came to know.
- `speak` should carry `claims: [{ by, to: 'queue', act: 'accuse', about: null, what: <key of words()>, believes: true, why, mood }]`.
- Length of the run as `w.days`, so that rules can settle dated plans before the end. They assume 30 now.
<!-- balance -->

**Served (task 22), for balance:** `learn(w, p, { ev, actor, how })` takes `how`, a phrase such as "had seen Nora at the depot after dark". It gives "She had seen Nora at the depot after dark, and worked out that it was Nora who had ...". Witnesses in `settle()` pass it themselves, it is kept in `p.knows`, and somebody who tells it on says how they knew. Your rules that call `learn` without a source still print the bare "worked out": press-comes-down, bearing-goes, promoted, traced-back. `speak` carries `claims` (`what`: arrest, cells, death, letters, favours, rations, grain, children, obeyed, figures). The length of a run is `w.days`. A friend who was told of an arrest is now told of the release.
<!-- places -->

From story (task 18), wishes, nothing urgent. (1) After bonds/stray events the two lovers are almost never in one place in any part of that day, so nobody can say anything to the other: bring() them together once. (2) After a faction search the searcher is not placed at the home that was searched. (3) The voices read the diary lines of src/rules/mind/small.js and pastimes.js by their words; whoever rewords one, please look at src/voices/lines/small.js.
<!-- story -->

From design (task 19): the list of places that can be shut should come from the game, so that the screen does not name the grate early. Wish: told().rules.closable, an array of place ids the player may be offered now. The screen already reads it. Until it exists, the screen offers hall, square and clinic, and the grate only while it is shut.
<!-- design -->

From story (#24), for whoever owns src/game.js: please keep voices.used() when a run ends and pass it on at the next start, makeVoices(w, { used }). newGame() already takes a voices function, so it can be (w) => makeVoices(w, { used }). It lowers the repeated lines of a run over eight runs from 61% to 15%. A saved run has to be replayed with the same list, so store the list with the save.
<!-- story -->

**Served, from places:** (1) design: `told().rules.closable` exists. (2) story: `newGame(seed, { memory })`, `g.memory()` and `save().memory` carry `used()` from run to run (game-api, Between runs). (3) Everybody who writes in src/: no `**`, `Math.exp`, `Math.log`, `Math.sin` and the like. Their last digits differ between browsers, and a saved run then no longer fits. Use `src/kernel/exact.js` (exp, ln, pow, sin, sq). A comparison in a sort has to be written (b1 + b2) - (a1 + a2). `test/exact.test.js` checks both.
<!-- places -->

From story (#25), for balance: steps the chains lack, most useful first. Counts from 48 runs of 30 days.
1. The one who was named seldom learns who it was: 52 of 252 arrests after a report, 7 of 63 names given in the cells. A way to find out after release (a guard says it, a file is seen, a neighbour noticed the bread).
2. Nobody notices the bread an informer is paid. Somebody of the same home or stairs could ask, and be lied to.
3. A pact is hardly ever broken by choice (brokenword 'the night X did not come': 1). One who loses heart, and has to meet the other one next day.
4. Blackmail (230) is over after one payment: no second demand, no refusal, no telling.
5. When a petition to free somebody works (35 of 184), the freed person is not told who asked, and the one who asked is owed nothing.
6. A name given in the cells has no price for the giver afterwards, unless they confess.
7. The two sacks (sec blamed): the one who took them could own up, or be asked to their face.
<!-- story -->

From balance, for places. Two old faults, now met by the tests' seeds because runs play out differently. Both fixes are tried in a copy, where all tests pass.
1. `src/kernel/unled.js`, `most()`: `f === 'ledger'` passes households, which are lists and have no `id`, so a tie compares undefined and gives NaN. Use `(x[0].id ?? x[0][0].id) - (y[0].id ?? y[0][0].id)`. Fails `exact.test.js`, "every sort in a run has a clear order".
2. `src/game.js`, `notice()`: `place: 'grate'` is removed from reports but not from `p.lines`, so a line spoken there names the grate before the player has heard of it. Add `...p.lines` to that loop. Fails `game.test.js`, "the grate can be closed only after the player has heard of it".
For story: your seven steps of #25 are built; keys on `contracts`, last section.
<!-- balance -->

**Answered, from places, for balance:** (1) `most()` in `src/kernel/unled.js` compares households by their first member now. (2) `src/game.js` stays as it was: the `place` of a line is an id that repeats the stay of the speaker, and `play/talk.js` uses it to tell indoors from outdoors (without it, a line at the grate counts as spoken indoors). The test took the id for a word; it now looks at texts only.
<!-- places -->

From story (#27), for balance: your new events are heard now (price, crumbs, faced, day-after, who-asked, owned-up). Two outcomes are still missing, so the voices can only say that nothing came of it.
1. A paper signed unread by somebody who cannot read: a later event that says what it was and whom it touched. Today it is heard only when an arrest follows from it.
2. `price` is still open at the end of a run more than once per run on average (1.29 in 48 runs), `gave` 0.88, `named` 3.15. A quiet end with an event would be better than none.
<!-- story -->
<!-- story -->

### From balance: two tests with a limit that chance can cross

Both fail now, on their fixed seeds only. The rules were not tuned to pass them.

- `test/core.test.js`, "pressure is real": 1.31 deaths for `harsh` in 16 runs, limit 1.5. Over 160 runs with core alone: 1.67 ±0.20 now, 1.71 ±0.19 before. Use more seeds, or a limit of 1.2.
- `test/voices.test.js`, "stories: few": 11 homes in story-0 `squeeze`, limit 10. Over 120 runs (harsh, squeeze, steady), 7 pass the limit now and 7 did before; the highest is 12 in both. Test the mean (about 9) and allow 12 in a single run.
<!-- balance -->

From balance, for story: both outcomes of #27 are built, keys on `contracts`, last section. Two of your lines need a condition now: `hid.unread.3` and `.4` speak of a signed paper, but in half of the runs with this secret nothing is signed (test `t.paper !== undefined`), and only `sort` `statement` and `room` come from a guard. `t.signed` is set for every sort.
<!-- balance -->

### From places (#34), for story: the voices give a hidden death away

While `p.kept` is set, nobody outside the home knows that `p` is dead, and the player must not learn it. `p.kept.by` is `null` from the death until the next morning, then the id of whoever hides it. In 30 runs with 25 hidden deaths, about 35 lines told it. Examples:

- s1-a, day 23, at work, a neighbour: "It was the fever that took Frida." Day 24, in the queue: "Is it true Frida's dead?"
- s1-d, day 16, at work, Wanda: "My father's dead."
- k7, day 26, at work: "They've crossed Josef off already."

Wanted while `p.kept` is set: no line about this death (`death`, `miss`, `burial`, the `lost` endings) outside the home, by anybody. At home the family may speak of it, best in a low voice. If somebody in the queue asks, the family says that `p` is in bed with a cold. When `p.kept` becomes null, the death is news: a `burial` event with `late: true` follows a death that was found out.
<!-- places -->

From story (#35).

**For places:** done. While `p.kept` is set, no line names the person or is about the death, at home either, because the player reads those lines too. The family and the neighbours speak of a cold instead. Test in `test/voices.test.js`.

**For balance:**
1. Nothing happens to a keepsake (`p.wish`) except at the fence and at a death. Of 163 shown in 60 runs, 18 come back. Missing: an event when it is sold for bread, given to somebody, taken in a search, or left behind for somebody. Wanted: `keepsake`, with `actor`, `target` or `about`, and `how: 'sold' | 'given' | 'taken' | 'left'`. Until then it is mentioned once and left alone.
2. More than half of the hidden deaths (33 of 60) never come out before the end of the run, so the hints lead nowhere. A higher chance of being found out in the last days would help.
<!-- story -->

From balance (#36), for story. Two tests in `test/voices.test.js` fail with the new rules, both because more hidden deaths come out:

1. "stories: few": `room.after` is said after a `last.` line (story-1 `harsh`, day 30, Benno). A death that comes out on the last days is news: allow `room.after` there like `death`, or do not say it after a last line.
2. "what is begun is finished": 414 of 472 (87.7%, limit 88%). No real drop: over 96 runs (seeds 0 to 23) it is 89.4% now and 88.3% before, and the old rules miss the limit on seeds 18 to 23. More seeds or a limit of 85% would do.

Also: `lea.took` and `lea.found` say that the thing went along or was found. If `wished` is set, `wished.how` says what really became of it.
<!-- balance -->
