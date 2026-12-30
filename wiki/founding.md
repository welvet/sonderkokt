# Founding: the player rebuilds the town with a few people

The owner, 30 December: it is hard to relate to fifty people who were there before you ("what am I even doing?"). So the player draws people as cards, comes with them to an old, broken town, and rebuilds it. "You randomly get drawn 10 cards, and you can pick 4 or 5"; "some of the buildings are broken, so you will have to rebuild them"; "prioritize"; "spend resource"; "I don't think it matters where you put them"; icons for "what's happening now", "internal influence, external influence"; "5 at start, and then 3 and 3, so it's actually followable".

## Decided by the owner
- Five people at the start, picked from ten cards drawn at random. Later three more, then three more: eleven in all.
- People come from one fixed cast that is made by hand. No game has all of them.
- Broken buildings that cost something to repair, never enough for all. They keep their places on the map.
- Icons on the screen for what is affecting the town now, from inside and from outside.
- Thirty days. The player was sent to rebuild the town; that is why they are new here.

## Set by the lead, to be tried
- The two groups of three come by cart on days 5 and 10. Six cards, pick three.
- A card shows name, face, age, trade, one strength, one flaw. More is learned by living with them.
- At the start only the kitchen and block A work.
- The icons say what, not always why, and never a number.

## The rough version
Twelve days, so that both groups arrive, with a cast of 16. It is there to answer one question: is it fun? It does not have to be complete or pretty.

## How it is kept apart
All of this happens on the branch `founding`, in the folder `district-founding`. The folder `district` stays with the old rules until the next build is out, since running months must go on there.

## What the parts agree on
- `newGame(seed, { crew: [five ids] })`. `src/cast.js` exports `CAST`: `{ id, name, last, sex, age, trade, strength, flaw, traits, past, ties, voice }`.
- `deal(seed, n, without)` gives n cards. When a group comes, `play()` returns `arrivals: [six ids]`, and `arrive([three ids])` answers it.
- `told().buildings`: `{ id, state: broken | repairing | working, cost, days, does }`; order `repair` with building and people.
- `told().effects`: `{ id, from: inside | outside, icon, text, since }`.
