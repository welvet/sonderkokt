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
- Reading stops the clock (a card, the orders, the morning slip), except during an urgent choice. An open building does not: it is opened to watch the people in it. The clock also stops while the page is hidden or the window is not in front, urgent choices included, since nobody can answer then.
- Between days the game stops at a plate with two keys: SAVE AND EXIT, KEEP PLAYING. The next day starts only on the second.
- One run, one save, always overwritten. Every order, withdrawal and answer is saved at once, with the time of day and the time left on an urgent choice. Closing or reloading the page returns to the same moment and undoes nothing. There is no load, no copy and no restart of a day. A finished run cannot be reopened.
