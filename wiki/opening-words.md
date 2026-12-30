# Words for the opening

For the title, the intro and the first day (`first-playtest`, section 4). Quoted text goes on the screen exactly as it stands. Nothing else needs to be written on the screen.

What everybody in the district believes, and all that may be said here: the Capital wants the levy every day, and fuel comes when it has been paid. What the Capital is, and how long ago the machines failed, stays open.

## Intro, version A: "The queue" (favourite)

Idea: the player overhears people waiting for bread in the dark. They are talking about whoever has been sent to run the district. At the end they look up, and the player understands who is meant. It uses what the whole game uses: short lines over people's heads.

| s | Speaker | Line | The camera sees |
|---|---|---|---|
| 0 | | (no words) | Night. The wall, the closed gate, the searchlight passing over it |
| 4 | a woman | "They've sent somebody new to run the district." | From the gate down to the square: the queue in front of the dark kitchen |
| 9 | a young man | "For thirty days. Same as the last one." | The queue, close |
| 14 | an old man | "Machines did the thinking here. We only had to sign." | The seized loader in the square, the guide lines in the ground |
| 20 | the old man | "They went wrong a little at a time. We kept signing." | The stopped conveyor and the empty charging bays at the depot |
| 26 | | (no words) | The boiler house, its stack, one lamp. The title appears, large, and stays 3 s. Nobody explains it |
| 33 | the young man | "Now it's full carts for the Capital, or no fuel." | The rails from the gate, the carts, the heap of fuel |
| 39 | a child | "Who decides how much bread we get?" | The blocks: a few windows light up one after another |
| 44 | the woman | "The new one does. For all fifty of us." | Back to the queue. The hatch opens, light falls on the faces |
| 49 | the young man | "Is that them? Up there?" | One head after another turns to the camera. Hold for 2 s. First morning |

- The people can be the ones already standing in the queue. Only the ages have to fit. No names yet: meeting them is the game.
- If heads cannot be turned: they stop talking and stand still.
- Lines disappear with the next one. Any key skips everything.

## Intro, version B: "The desk"

Idea: whoever sat here before has left a note for the next one. It speaks to the player directly, and is easier to build: handwriting over a moving picture, nobody has to act. It is clearer about the task and colder about the people.

| s | Line | The camera sees |
|---|---|---|
| 0 | "To whoever gets this desk next." | Night. The wall and the gate from inside |
| 5 | "Machines ran this place. Nobody had to know how." | The conveyor, the charging bays, the seized loader |
| 11 | "They went wrong slowly. Nobody here could tell." | The guide lines, and the worn paths that cross them |
| 17 | (no words) | The boiler house. The title appears: SÖNDERKOKT |
| 24 | "Fill the Capital's carts every day. Fuel comes for it." | Rails, carts, the heap of fuel |
| 30 | "Fifty people. You set their bread and hold the cell key." | The blocks, then the police with its lamp |
| 36 | "You have the desk for thirty days. I had it for nineteen." | The watchtower, the searchlight passes over the camera |
| 43 | "They queue before it gets light. Go and look at them." | Dawn, the queue. First morning |

What became of the writer is told nowhere.

## First day

Said by a guard who has been told to show the new one round. Take a living guard with name and face from `told().people` (`job: 'guard'`). One line per step. The next one comes when it has been done.

| Step | `data-guide` | Line |
|---|---|---|
| offer | | "First day? I can show you round." Buttons: `Show me` / `I'll manage` |
| move the view | | "Drag to look round. Scroll to get closer." |
| open a building | | "Somebody's talking in there. Click the face over the roof." |
| meet somebody | `card` | "Now click one of them. You should know who they are." |
| set the bread | `bread` | "Nobody eats until you've said how much. Set the bread." |
| answer who asks | `petition` | "Somebody's asking you for something. Yes or no?" |
| begin the day | `begin` | "That's all of it. Start the day, they're waiting." |
| end the day | | "That was a day. What's done stays done." |
| finished | | "I'm back on my round. You know where the post is." |

- Any step can be left with `I'll manage`. The guard then says nothing more.
- If nobody asks for anything on the first day, leave out that step. It comes on the first day somebody does.
- The order may follow the screen: decisions first and the view afterwards also works, every line stands alone.
- With touch: "Drag to look round. Pinch to get closer."

## Title

- `Continue` with `Day 12` beside it (only if there is a run)
- `New month`. If there is a run: "Day 12 will be gone. Start a new month?" Buttons: `Start` / `Keep it`
- `How to play`

### How to play (the whole page)

**You run a sealed district for thirty days. Fifty people live in it.**

- **Morning.** Decide on the bread, the levy and the patrols, and answer whoever asks. Then start the day.
- **Day.** Watch. A face over a roof means somebody is talking inside. Click it to look in, click a person to meet them.
- **People.** They remember what you did to them and to the ones they love. They also lie.
- **Numbers.** Somebody counted them. That somebody has a name.
- **The levy.** Full carts bring fuel. What you keep can be eaten.
- **Urgent.** If the clock is running on a question, it won't wait. Saying nothing is an answer too.
- **No going back.** The month saves itself. You can stop after any day.

`Back`
