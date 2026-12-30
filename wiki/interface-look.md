# Interface: issued, and made of the same stuff as the district

The owner, 29 December, first: "The UI needs some work, it's a slick polish and the fonts are too nice... more rough, but still popular." Then, on the rough version: "wow. wow. wow. that's really good! Lets add chamfer and some shadows to the ui elements. I think the font looks amazing, the colors, just a bit too big and not polished. We need them to feel of the game somehow."

So: the font (VT323, files and licence in `art/fonts/`) and the colours stay. Size goes down, finish goes up. Not back to the slick version.

## Rules
- **Same material as the buildings.** A panel is a plate from this district: painted steel with chamfered corners, the pale edge light the roofs have, a few bolts, a worn edge, now and then a rust patch. Keys are pressed-metal keys that sit on the plate and go down when pushed. Paper (letters, the morning slip, spoken lines) is paper: lighter, thinner, taped or clipped on.
- **Chamfers** on plates and keys, one or two fixed sizes, drawn so that the border follows the cut.
- **Shadows** that give weight: short, dark, falling the same way as the light on the map. A plate lies on the picture, a key lies on the plate. No glow, no glass, no large blurred app shadow, no rounded corners.
- **Smaller.** VT323 is drawn for 16 px and is sharpest at multiples of it. Start at 16 for text and 32 for the clock, compare with today's 20 and 40, and keep what is both smaller and easy to read. Panels shrink with it: the map is the main thing.
- **Polish means care:** one spacing grid, aligned baselines, equal key heights, borders that meet, a clear hover, pressed, chosen, disabled and focused state for every key.
- One font. Labels in capitals, people's words in normal case, signature `- Name`, straight quotes.
- Two greys, bone for what matters, red only for the authority and for a deadline.
- Wear is rare and never costs legibility.
- Works from 570 px wide to 1920 px.

## Time and saving
- There is no pause key and no speed key, and no shortcut for them. The day runs at one speed.
- Reading stops the clock and everybody on the map (a card, the orders, the register, the morning slip). The time left for an urgent choice runs on all the same, so a card is no way to stall. An open building does not: it is opened to watch the people in it. The clock also stops while the page is hidden or the window is not in front, urgent choices included, since nobody can answer then.
- Between days the game stops at a plate with two keys: SAVE AND EXIT, KEEP PLAYING. The next day starts only on the second.
- One run, one save, always overwritten. Every order, withdrawal and answer is saved at once, with the time of day and the time left on an urgent choice. Closing or reloading the page returns to the same moment and undoes nothing. There is no load, no copy and no restart of a day. A finished run cannot be reopened.

## Orders, register, questioning

- **The orders are always on screen.** A morning opens with them large (`#desk`), the clock stopped, the district beside them. One key, or Enter, begins the day. After that they stand in a column at the right (`#duty`): what holds now, by icon. A row opens on a click and stops the clock. O shows them large again. While a card is open, or on a narrow screen, the column is a strip of icons.
- **A choice shows what the office can work out**, from `told().stores` only: days of bread, crates short, rations that stay. No chances, no advice, nothing hidden.
- **An order stays in the column until it is carried out**, says when that is, and can be taken back until then.
- **The register** (R) has all fifty by home or by post. Pointing at a face lifts out the family and the workmates, a click opens the card and goes there.
- **Questioning:** whom on the card, then about what (`subjects`), then when it will happen. The person walks to the police; once inside, their face stands over the roof, and the answer is heard there. Only then, or when that part of the day is over, does it stand on the card, and the column points to it once. A lie is never marked.
- Files: `play/orders.js`, `play/register.js`; the card is in `play/ui.js`. Marks for the guide are `data-guide`.
- **Order on the board:** who asks first, with a large face; then what is not as it was yesterday morning; then bread and levy, each with at most four people the office would think of (who gives it out, who is ill, the youngest, the oldest, who loads the carts); the rest folded into one line after day 1. A day with nothing new has a small board.
- **No two options may read the same.** Bread: a loaf with less of it, rations a day, the last evening it lasts to and what is over. Levy: the crates that go up, drawn.

## Somebody wants an answer

- **First a raised hand**, never a plate over the picture: with the face, above the person, over the roof they are under, or at the edge of the picture with an arrow. A row in the column says the same. A click on either (or A) goes there and opens the choice; x and Escape put it off.
- **The choice** has the words, the answers as large keys with the faces they name, and what happens if nothing is said. It never says what an answer is good for.
- **When.** A hand goes up somewhere between a tenth and a bit over half of its part (`rises`), the same after a reload; the first of a run early. Whoever takes part in a scene raises it once there. A house that opened only to show the choice or its outcome closes again by itself; one the player opened stays.
- **Time.** A calm choice (`ask-...`) waits until its part of the day ends, and reading does not use it up. One with `soon` has 40 seconds that nothing stops, and is red. The older urgent choices keep the rule above.
- **After the answer** it stands above whoever asked, then their word. What came of it (`play().came`) shows first as a face at its place, then as a sentence once the place is in the picture, and stays on the asker's card.
- **Five petitions or more:** three are shown, the rest behind one key.
- File: `play/asks.js`.
