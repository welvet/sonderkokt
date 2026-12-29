# How a day plays

## Decided by the project owner (29 December)
- No real-time daily limit any more. Play as many days in a sitting as you like.
- Not a fast clicker. Days take time to play out, later helped by animation.
- The player sees what happens during the day and can explore the people while it happens.
- The day runs on a clock, like Stardew Valley. Decisions come up at certain times. Some days are calm, some have more going on than anyone can handle.
- Normally the clock stops while the player reads. Some moments are time-sensitive: the clock keeps running and pushes the player to decide.

## Lead's suggestions (not decided)
- A day lasts about 5 minutes: about 2.5 hours for a 30-day run and 20 hours for eight runs.
- Acting costs time on the clock: visiting a block, questioning someone, checking a store. Pressure comes from choosing, not from reading fast.
- Time-sensitive moments are rare and look different at once. Their text is short enough to read in a few seconds.
- Not answering is also an answer: the people involved act on their own, following their usual rules.
- They grow out of what the player already knew about, so having explored people on calm days is what helps.
- A setting makes the timers longer, or turns them off, for people who read slowly.

## What it asks of the kernel
- Done (task 14): `stepPart(w, orders)` runs one part of the day and takes orders at its start. `step()` still runs the whole day. The same seed and the same orders at the same parts give the same result.
- Done (task 14): every event has a `part`. The exact minute within it is up to the screen.
- An urgent choice has a deadline in a later part of the same day, and a stated option that happens if nobody answers. The kinds are in `src/kernel/urgent.js`, see `game-api`.
