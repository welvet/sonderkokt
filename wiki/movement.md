# Locations and movement

## Decided by the project owner (29 December)
- Location is part of the simulation. The map is a graph of locations, and outdoor places are locations of their own.
- The simulation says at which location a person is during each part of the day, and they go there and do things. Daily life is a fixed cycle.
- The simulation says which events should be shown.
- **One direction only: simulation to screen.** Nothing the screen does may flow back into the simulation. Small random variation on screen is for the eye only.
- "One at a time" means one building. Opening a housing block shows all its flats and the stairs.
- Looking inside is free and costs no time on the clock.
- Effort goes into polishing chosen moments with animation instead.
- **What the player sees:** all outdoor places, all the time. Buildings keep their roofs on. The player can look inside one building at a time.

## What follows from it (lead's guidance)
- The player's orders are the only input. They are given to the simulation, not read from the picture.
- Who meets, overhears and witnesses is decided in the simulation, by who shares a location in the same part of the day. People passing each other while walking on screen means nothing.
- The screen owns: the path along the graph, walking speed, the exact minute, where someone stands, idle gestures. It uses its own random numbers, never the simulation's.
- A run must give the same result with the screen on, off, paused or sped up.

## Contract
**Parts of the day:** `morning`, `work`, `evening`, `night`, `sleep` (the kernel's phases).

**Places:** `src/map.js` exports `PLACES = { id: { kind, name, inside, block, links: { otherId: minutes } } }`. The graph is connected. Nearly every link is 1 to 2 minutes. Yard D has a direct way to the square (2 minutes). The simulation does not read them; only the screen does.
- Inside: `home:<household>` (0 to 23, block = number % 4), `farm`, `workshop`, `power`, `depot`, `police`, `cells`, `kitchen`, `clinic`, and `hall` for meetings.
- Shared inside each block: `stairs:<A-D>`.
- Outside: `yard:<A-D>`, `square`, `queue`, `fields`, `plantyard`, `gate` (where the convoy loads) and `grate` (the drainage tunnel, in a corner behind the plant yard and yard C, out of sight of the gate).

**What the simulation gives for each day:** `w.today = { stays, scenes }`
- `stays`: `{ person, part, place, doing, with: [ids] }`, exactly one per living person per part. `doing` is a short fixed word such as `work`, `queue`, `eat`, `sleep`, `visit`, `mourn`, `steal`, `held`.
- The place in a stay is where the person spent that part. Someone who goes out in the evening has the other place for the whole part.
- `doing` from the daily cycle: `wake, water, work, idle, learn, play, rest, talk, queue, eat, sleep, guard, ill, mourn, held, strike`. Otherwise it is the id of the action (`steal, visit, share, quarrel, ...`), or `post` (at the letter box), `speak, arrest, release`.
- Somebody arrested keeps the place where it happened for that part and is in `cells` from the next. Somebody released is in `cells` with `doing: 'release'` for that part. The dead and the escaped still have a stay in the part in which it happened.
- `dark`: `{ part: ['D'] }`, the blocks without light in that part.
- `scenes`: `{ id, part, place, people, kind, event, weight }`, for the moments worth showing. `event` points to the event record, `kind` names the animation. A screen that does not know a `kind` shows the people standing together.
- `weight` runs from 2 to 5. Over 30 days a middling day has 5 to 11 scenes of weight 4 or 5, a quiet one 2 to 4. Several people doing the same at one place are one scene, under the event of the first. `event` may be null.
- `route(from, to)` in `src/map.js` gives the way as a list of ids. `placesOf(w)` gives the places that exist in one world.
- The simulation lists every scene. The screen shows the outdoor ones and those in the open building, and gives the others at most an outside sign (a lit window, a raised voice, a door opening).
- Which building was open changes nothing in the simulation. An unseen scene still happened, and may reach the player later through reports, signs and rumours.
