# Art direction

## Decided by the project owner (29 December)
- Simple 3D models seen in isometric projection, like the management games the project started from (Fallout Shelter, RimWorld, Oxygen Not Included, Frostpunk were named).
- Built in code by agents with Three.js (npm package `three`).
- First round is a concept: the main screen, with the map, a few characters standing still, and the interface around it. No animation yet.
- People should later move from place to place, led by the simulation. How is still being discussed.

## Lead's guidance (not decided)
- Figures are small and simple, recognised by silhouette, coat, posture and what they carry. No detailed faces.
- A real orthographic camera at an isometric angle. Buildings stand with their roofs on; the one the player opens loses its roof and near walls so that the rooms can be seen (owner's decision, see `movement`). All outdoor places are always visible.
- The mood comes from light: dusk, lit windows, a dark block when the power is short.
- The theme shows in things: machines that once ran themselves, now with handwritten notes, tape and manual valves on them.

## First concept (design, 29 December). Waiting for the owner's reaction
Taste known so far: nothing beyond what is decided above. Add each comment the owner makes here, with what it changed.

**Three looks**, same models: `dusk` Blue hour (recommended), `paper` Office model, `poster` Painted tin. All colours, light and materials are in `art/looks.js`; the interface of each look is one file in `art/styles/`.

**Rules the concept follows**
- True isometric camera, quarter turns only. Tall buildings stand along the two back walls, low ones in front, so that the square and the queue stay visible.
- Each building has one sign of its own on the roof or front: letter, cooling tower, loudspeaker mast, chimney and awning, hoist, saw-tooth and cog, cross, glass, bell.
- Closed: roof on, lit windows, sometimes a door ajar where something is going on. Open: roof gone, the two near walls cut low.
- People have no faces. Outline, hat, coat, posture and one thing in the hand.
- Every number on screen carries the name of whoever reported it. A card shows signs only, never a reason or a value.
- The urgent choice is the only thing in its colour, and the clock says that it will not wait.
- Machines carry paper notes on tape.

**Code**: `kit.js` shapes and the Building class; `buildings.js` one function per building; `people.js` one function for a person; `district.js` positions, PLACES (names, doors, links, standing spots) and the ground; `view.js` camera, light, clicks; `ui.js`; `concept.js` the frozen moment (seed 7, squeeze, day 13). The view takes `stays` in the shape of the movement page and gives back only clicks.
**Build**: `node art/build.mjs <folder>` writes the pages, `art/sheets.mjs` takes the pictures. `art/vendor/three.min.js` holds only the parts of Three.js in use; `art/vendor/make-three.mjs` makes it again.
<!-- design -->
<!-- design -->

## Voices on the main screen (design, 29 December)
- The owner wants no walls of text: very short lines in a person's own words, signed. That is the first thing known about their taste; they have not commented on the pictures yet.
- `ui/main-screen` v4 to v6 are the three looks with this change. v1 to v3 stay as they were.
- A line is at most 60 characters (`art/concept.js` stops the build page if one is longer). It hangs over the speaker, or over the roof when the speaker is indoors. At most three at once, one per corner of the district, each for about 9 seconds.
- Lines inside the police are heard only while it is open. Lines that have faded move to a stream of three at the lower left. Clicking a line finds the speaker.
- The card has signs, one line by the person and one about them. Office reports are at most 60 characters and behind one link.
- Numbers are signed too: `Harvest 40 - Bruna`.
- The lines are the design agent's, based on what seed 7 logged up to day 13. The story agent should replace them.
- What the drawing needs from the simulation for each line: speaker, text, place, and whether it is said inside.
<!-- design -->

## Lead's decisions (29 December)
- The owner has removed the review tool and gives direction only. The lead judges details. Older mentions of review items on this page are history.
- Look: Blue hour (concept v6, kept in `art/concepts/`). The owner was asked and has not chosen; they may still overrule this. Keep colours and materials in one place so that it stays easy to change.
- At most two spoken lines on the map at once. The rest pass through the stream in the corner.

## The owner on the running page (29 December)
"I do like the style! But the map is so crowded, it's hard to see things. Let's add some space?"

- The cold, dark, chamfered look is approved.
- More space: a clearly larger ground, open concrete, and outdoor places that can be seen from every side. Readability of people and events comes before detail.

## The owner on the finished screen (29 December)
"wow. wow. wow. that's really good! Lets add chamfer and some shadows to the ui elements. I think the font looks amazing, the colors, just a bit too big and not polished. We need them to feel of the game somehow."

- Done: plates like the buildings (steel, cut corners, pale upper edge, bolts), pressed keys, paper for words, short hard shadows, 16 px text and a 32 px clock. The rules are on `interface-look`.
- No speed keys and no pause: one pace, a stop between days, one save.
- People must be easy to see at every hour. Whoever knocks at a door carries a hand lamp, which lights the door and the people at it.
<!-- design -->
