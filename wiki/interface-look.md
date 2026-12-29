# Interface: issued, not designed

The owner (29 December): "The UI needs some work, it's a slick polish and the fonts are too nice. Find a good mono open source font, but not nice, like more rough, but still popular."

**Font: VT323** (SIL Open Font License, files and licence in `art/fonts/`). Based on an old text terminal. One font, one weight, everywhere, also in speech over the map. No Bahnschrift or other system fonts, except `monospace` as the fallback.

## Rules
- It should look like equipment made by the lowest bidder and repaired since: a terminal, a stamped plate, a form. Never like an app.
- Flat fills. No gradients, glass, blur, glow, soft shadows, rounded corners or smooth fades. Panels appear at once or in hard steps.
- Lines 2 px, whole pixels. Cut corners only where a plate would be cut, not on every box.
- Few sizes: one for text, one twice as large for the clock. VT323 is drawn for multiples of 16 px; test what is sharp, and let nothing be smaller than about 18 px, because the letters are small for their size.
- Labels in capitals, people's words in normal case. Signature as `- Name`. Straight quotes.
- Two greys, bone for what matters, red only for the authority and for a deadline.
- A little wear, used rarely: a dead segment, a worn key label, a strip of tape with a handwritten correction. It must never cost legibility.
- Rough is not sloppy: aligned to a grid, clear focus, keys that say what they do.
