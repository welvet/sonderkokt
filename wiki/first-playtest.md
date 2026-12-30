# First playtest: from a video to a game

The owner played on 30 December. Good, keep it: the look and feel of the interface, the light, how people move, the bread queue. The main fault, in the owner's words: "the game right now feels more like watching a video because you don't know what to do and there is not many things to interact."

What the owner asked for: a small menu at the start; an intro with a bit of story, maybe a cutscene; a tutorial that can be skipped; orders big and visible, "this is the actual game", with what they will affect; a list of people, to meet them and see how they belong together; questioning that can be understood; people who do not walk through things or into each other, who stand still when the clock stands; no flickering roofs.

Earlier decisions that still hold: seen, not read (no list of messages, no walls of text); reading is free, some things are urgent; no pause or faster button; "save and exit" and "keep playing" between days, no going back; hidden rules stay hidden; empty ground stays empty; nothing about the Capital beyond what theme says; VT323, chamfers, hard shadows.

## 1. Orders are the game (design)
- The orders are always on screen at the right, no longer behind a small button. What holds now can be read at a glance, with icons.
- Each morning opens with the decisions of the day, large, clock stopped: bread, levy, patrols, and whoever is asking for something, with their face. One key begins the day. Later in the day the same things stay at the right, smaller, and open on a click.
- Every choice shows what anybody in the office could work out: whom it touches (faces), what is left ("bread for 3 days at this ration", "levy short by 20"). Never hidden effects, chances or advice.
- An order that was given is visible until it is carried out, and then it can be seen on the map.

## 2. People (design)
- A register: all fifty with faces, grouped by household and block, or by post. Who is ill, in the cells, missing, dead, as far as the player knows. Point at somebody and their family and the people they work with stand out. A click opens the card and moves the camera there.
- It shows only what the office knows. It must not become a table of numbers.

## 3. Questioning (balance: rule and interface of the game; story: words; design: screen)
- The player chooses whom, and about what: at most three subjects, made from what the player already knows (a theft, a missing person, a neighbour, bread).
- The person is seen going to the police. The answer comes in their own words in the same or the next part of the day, on the map and on the card: an answer, a refusal, a lie, a name. A lie is not marked as one.
- It has a price that can be felt: people see who was fetched.

## 4. Opening (opening agent; words by story)
- Title: the district at night behind it. Continue, New month, How to play. Continue only if there is a run.
- Intro, under 60 seconds, skipped with any key: camera moves through the real district, few short lines, no wall of text. Afterwards a new player knows: where this is, who they are, what the Capital wants, that fifty people live by their orders, that it lasts thirty days.
- First day as tutorial, offered and never forced: one thing at a time, by doing it (move the view, open a building with a face over it, meet somebody, set the bread, answer somebody who asks, end the day). Can be left at any moment.

## 5. Movement and picture (places)
- Nobody walks through walls, objects or other people; people step aside, and the queue keeps its distances while it moves.
- When the clock stands, everybody stands: no walking on the spot. Smoke and light may go on.
- No flickering surfaces at any zoom or angle, above all on the roofs.

## Who owns which files
| | |
|---|---|
| design | play/ui.js, play/main.js, play/style.css, play/icons.js, play/faces.js, play/talk.js, new files for orders and register |
| opening | new: play/title.js, play/intro.js, play/guide.js, play/opening.css |
| places | play/day.js, play/walk.js, play/crowd.js, play/spots.js, play/scenes.js, play/signs.js, play/stage.js, art/ |
| balance | src/ except src/voices, test/{core,game,packs}.test.js |
| story | src/voices, test/voices.test.js, wiki page opening-words |

Whoever needs a change in somebody else's file asks that agent on the board, and does not make it.

Between design and opening: main.js calls `opening({ stage, ui, run, begin })` from play/title.js before a run starts, and `guide({ ui, day })` from play/guide.js on day 1. Whatever the tutorial points at carries `data-guide="orders|bread|petition|register|numbers|card|begin"`; design sets these.

## 6. The district comes to you (thread: rules; story: words; design: screen)
Measured on 30 runs: days 1 to 3 bring 0.03 petitions and 0.11 urgent choices a day. A third of all days bring neither. Nearly all petitions arrive at night, in days 11 to 20. After "Begin the day" the player has nothing to do but watch.

Wanted:
- From day 1, two to four times a day somebody wants a decision, at least one of them while the clock runs (work or evening), spread out, never two at once. A day with none is a rare, noticeable exception.
- Every one comes from what is true in the simulation: this person, this trouble, today. Two or three ways to answer, each helps somebody and costs somebody, by name. No right answer. Saying nothing is an answer too.
- It leads somewhere: a later scene, a line, a grudge, a debt, another request. Some answers are remembered for weeks.
- Many kinds, so that a month does not repeat itself: at least 25, none more than twice a run, the first three days with their own gentle ones that show how the place works.
- Most can wait until the part of the day ends; a few are urgent. It stays calm: reading is free, and it is no clicker.
- On the map one sees who is asking (raised hand, face), and afterwards what came of it.
<!-- lead -->

## 7. Second playtest, 30 December
The owner: "when I click on a person - the menu changes, but I'm still clicking the prev menu" and "I think the intro should be more of a story, maybe a paragraph. Otherwise it's hard to follow".

**Menus stay where they are (design).** The orders column at the right keeps its place, size and order whatever else is open; it no longer shrinks to a row of icons. Cards of people and buildings open at the left, below the clock and the figures. Nothing that can be clicked may move, or be replaced by something else, because of a click somewhere else.

**The intro tells a story (opening).** Instead of overheard lines: one short story in three parts, each over one view of the district, read at the player's own pace. Text, to be used as it is:

1. (the still machines, workshop and gauge) "Machines used to do our thinking. They were better at it than we were, so we stopped checking. Then they began to make mistakes. Small ones, a few at a time. By the time anybody noticed, nobody was left who knew how they worked."
2. (wall, gate, carts on the rails, lamps) "This district was sealed. Fifty people live behind the wall. The Capital takes most of what they grow and sends fuel in return. When the carts go out half empty, the lamps go dark."
3. (the bread queue, seen from above) "You have been sent to run it for thirty days. You decide how much they eat, where they work, and who is taken away. They will talk about you. They will remember what you did."
Last: one person in the queue looks up. "Is that them? Up there?" Then the first morning.
<!-- lead -->

## 8. A game between meetings
The owner, 30 December: "I don't think we should pause when I click on a person, but I do think we should pause with the space. And I think maybe we shouldn't have fast decisions. I think maybe it can be in-between meetings game? Like you check on it, and I think it can pause when important event comes and flash the notification".

This replaces the earlier rules "no pause", "reading stops the clock", "some things are urgent" and "the clock stops when nobody is at the window". No going back in time still holds.

**The clock stops in three cases only:**
1. The player presses Space (or the clock itself). Space again goes on.
2. Somebody needs an answer. The game stops by itself and says who. It goes on after the answer, or with Space: then the hand stays up until its part of the day ends, and saying nothing is the answer, as before.
3. In the morning before the day begins, and between two days.

Cards, register and buildings do not stop it. What they show may change while they are open, but nothing changes its place.

**No decision runs against a clock.** The 40 seconds for `soon`, the shrinking bar and the red hand go. The rules keep the key; the screen ignores it.

**It goes on in the background.** With the window behind others or the tab hidden, the day runs on at the same speed until one of the three cases. It never runs past somebody who is asking, nor into the next day, so nobody loses anything by being away.

**It calls:** "They ask" and the face flash in the game, a few times and then stay lit; the name of the tab changes ("Paula is asking - Sönderkokt") and so does its icon. A desktop notification only if the player has turned it on, by a key in the game that says what it does; the browser is asked for permission at that moment and never before. No sound for now.
<!-- lead -->

**Watching is a choice.** The owner: "you can observe and look if you want, then you will learn more, but you are kinda busy with your job."
- Everything the game asks can be answered without having watched. Nobody loses a month because of a meeting.
- Whoever watches knows more: who whispers with whom, who carries home a whole loaf, who coughs. That helps with the next answer, and nobody says so.
- What was not seen stays unseen. No list of what was missed, no "while you were away". At most the district shows the traces: an empty bench, a dark window.
- What is said while the window is in the background was not heard, and is not on the card.
<!-- lead -->

## 9. Every building is a place of its own (places)
The owner, 30 December: "every building should have a distinct look and be unique. It's a static map game, so it should be interesting to look at and easy mentally to navigate."

Found: all twelve buildings except the blocks are 3.2 high. Police, kitchen, clinic, depot and power station share one flat black roof with a light rim and the same vents. The four blocks are copies.

Every building is told apart by four things, in this order: outline, one large object that no other has, how light or dark it is and of what it is made, its own light at night. Signs and letters only come after that. What it is for can be guessed from outside.

| | Direction (to be bettered) |
|---|---|
| Power station | the tallest: a cooling tower or two unequal chimneys, thick pipes that leave it towards the others, a glow from the furnace |
| Police | a closed block that leans inward, almost no windows, a turret with a lamp, aerials; the only red |
| Kitchen | small, low and warm; a great round boiler through the roof, steam, the lit counter |
| Clinic | the only pale one: worn tiles, a round water tank, cold white light from a roof window |
| Depot | long, with a barrel roof, a crane arm over the rails, large numbered doors |
| Workshop | keeps the jagged roof; a machine too large for it sticks out of one side |
| Hall | older than all the rest: steep roof, a bell frame with a loudspeaker in it, tall windows |
| Farm | keeps the glass; a silo beside it, violet-white growing lamps at night |
| Blocks A to D | one family, four characters: A patched and lived in, huts on the roof; B with an outside stair tower; C with a burnt, boarded-up corner; D the newest and barest. A letter as high as a storey |

What holds: dark, cold, rough, industrial, chamfered edges, nothing taken from elsewhere. Open ground stays open. Ground plans, doors, rooms and ways stay as they are, so that the simulation, the movement and running months are not touched. Nothing tall may hide a door, a queue or people behind it, from any of the four sides one can turn to. No flickering surfaces.
<!-- lead -->

**Silence explains nothing.** The owner on the choice: "the bottom text is revealing too much". The line "If you say nothing: ..." and the time left are gone. A choice shows who asks, what they say and the options. What silence led to is seen afterwards, like any answer.
<!-- lead -->
