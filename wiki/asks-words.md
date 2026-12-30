# Words for what the district asks

For whoever builds the rules (#44) and the screen. The words are in `src/voices/lines/asks.js`, tested in `test/voices-asks.test.js`. This page only lists what they need.

## Calls
All take `{ kind, who, data }`, `kind` with or without `ask-`, `data: { x, y, z, n, m, post, ypost, job, thing, b }` as the table says. x, y and z are ids. Numbers are numbers. post, ypost and job are post ids.
- `voices.urgent(w, q)` gives `{ speaker, text, options: { id: words } }`. A request has up to 100 characters, a key up to 32.
- `voices.asked(w, { ...q, option })` gives `{ speaker, text }`: a word from the one who asked. Up to 60.
- `voices.came(w, { ...q, option })` gives `{ text }`: what is seen of it soon after. With `how` it is what became of it days later, and says what the player answered. Up to 100.
- null means there are no words for it (a slot is missing, or a `how` nobody knows): then the plain line.

Send a `how` only when it has happened: every one of them states a fact. If only one of them can happen in the rules, the others are simply not used. New ones: tell story.

For the gauge, the scale, the slip and the pills, do not send which side is right. The words do not ask for it.

| kind | who is who | options | how |
|---|---|---|---|
| `ask-queue-old` | x the old one, y a young neighbour | `front` `fetch` `stand` | `front.sour` `fetch.friends` `fetch.tired` `stand.fall` `stand.neighbour` |
| `ask-child-work` | the child asks (x), y a grown-up at home, n the child's age, job the place | `work` `learn` `half` | `work.good` `work.silent` `work.hurt` `learn.reads` `learn.hungry` `half.asleep` |
| `ask-near` | the one who asks is posted far from home. x is ill or small and at home, y has the post near home, post the asker's post, ypost y's post | `swap` `stay` `days` | `swap.sour` `swap.better` `stay.worse` `stay.stairs` `days.turns` |
| `ask-new-hand` | the foreman asks. x the new one, y the one who could teach, post the place | `teach` `sweep` `try` | `teach.alone` `teach.worn` `sweep.name` `sweep.short` `try.alone` |
| `ask-noise` | the one who asks cannot sleep. x the neighbour, thing: accordion or sewing machine. | `early` `stop` `let` | `early.evening` `stop.silent` `let.asleep` `let.sings` |
| `ask-last-loaf` | the cook asks. x and y are from two homes | `a` `b` `half` | `a.grudge` `a.thanks` `b.grudge` `b.thanks` `half.both` |
| `ask-old-hand` | the old one asks. n the asker's age, post the place, x somebody in the same crew | `rest` `half` `stay` | `rest.missed` `rest.better` `half.taught` `stay.fall` `stay.saved` |
| `ask-room` | the asker's whole home would move in. x lives alone in two rooms in the same block, n people in the asker's home | `share` `table` `leave` | `share.company` `share.landing` `table.company` `leave.wall` |
| `ask-coal` | the engineer asks. One cart. x a child in the hall, y somebody ill in the clinic | `hall` `clinic` `boiler` | `hall.ill` `hall.sings` `clinic.up` `clinic.empty` `boiler.gone` |
| `ask-guard-off` | the foreman asks. x works at the press, n crates short | `run` `keep` `other` | `run.hurt` `run.nothing` `keep.short` `other.hurt` `other.whole` |
| `ask-double` | x is at home and hungry. post the asker's post | `more` `no` `hour` | `more.asleep` `more.fed` `no.took` `hour.lamp` |
| `ask-asleep` | the foreman asks. x fell asleep, post the place | `sleep` `dock` `home` | `sleep.works` `sleep.three` `dock.awake` `dock.grudge` `home.ill` |
| `ask-count` | the farm foreman asks. n sacks short | `true` `quota` `middle` | `true.blamed` `true.known` `quota.search` `quota.empty` `middle.search` |
| `ask-seed` | the farm foreman asks. n sacks of seed potatoes | `eat` `plant` `half` | `eat.bare` `eat.held` `plant.dug` `plant.green` `half.rows` |
| `ask-belt` | the technician asks. x runs the farm and has the pump, y runs the workshop and has the press. The list says x, the asker says y | `farm` `workshop` `wait` | `farm.stops` `farm.holds` `workshop.stops` `workshop.holds` `wait.asked` |
| `ask-gauge` | the engineer asks. x works at the boiler and has listened to it. The gauge says it is fine, x says it is not | `gauge` `hand` `night` | `gauge.right` `gauge.wrong` `hand.right` `hand.wrong` `night.sat` |
| `ask-scale` | the customer asks. x is the clerk at the counter. The scale says a pound, the asker says less | `scale` `hand` `more` | `scale.right` `scale.wrong` `hand.right` `hand.wrong` `hand.evenings` `more.others` |
| `ask-slip` | a grower asks. n what the printed slip says, m what the asker would give. In sacks | `slip` `less` `none` | `slip.right` `slip.wrong` `less.right` `less.wrong` `none.hands` |
| `ask-pills` | the nurse asks. x is the patient, n what the pill machine gives, m what the nurse would give | `printed` `nurse` `none` | `printed.right` `printed.wrong` `nurse.right` `nurse.wrong` `none.night` |
| `ask-late` | the foreman asks. x came late because of y, who is ill or small and at home | `dock` `let` `late` | `dock.locked` `let.others` `late.others` `late.longer` |
| `ask-apart` | x and y share a post and cannot stand each other. post the place | `apart` `together` `talk` | `apart.tired` `apart.quiet` `together.fight` `together.peace` `talk.slipped` `talk.laughed` |
| `ask-coat` | x and y are cold. The one at the depot asks | `a` `b` `lots` | `a.cough` `a.lent` `b.cough` `b.lent` `lots.cough` |
| `ask-saw` | a guard asks. x is somebody the guard knows, seen at something forbidden. When, and at what, is not said | `saw` `not` `talk` | `saw.cut` `not.debt` `talk.back` `talk.warned` |
| `ask-lamp` | somebody who is afraid at night asks. x is a guard who stands at the depot, b the asker's block | `stairs` `both` `depot` | `stairs.theft` `both.asleep` `depot.steps` |
| `ask-bed` | the nurse asks. x and y are both ill | `a` `b` `floor` | `a.home` `a.up` `b.home` `b.up` `floor.nurse` |
| `ask-note` | the doctor asks. x is worn out | `sign` `no` `day` | `sign.back` `sign.queue` `no.fell` `no.goes` `day.back` |
| `ask-cough` | x is ill and at work. post the place | `home` `stay` `paid` | `home.hungry` `home.safe` `stay.others` `stay.dust` `paid.others` |
| `ask-burial` | a relative of the dead asks, on the morning itself. x has died, y works with the asker | `half` `all` `after` | `half.count` `all.signed` `after.earth` |
| `ask-cell-visit` | x is in the cells. Somebody close asks | `visit` `parcel` `no` | `visit.word` `parcel.cloth` `no.step` |
| `ask-hall` | thing an accordion, or nothing | `light` `dark` `no` | `light.power` `light.hum` `dark.closer` `no.home` |
| `ask-names` | x is the asker's dead. n names | `square` `hall` `no` | `square.wall` `square.calm` `hall.again` `no.wall` |
| `ask-window` | somebody from the depot asks. x threw the stone, n the child's age | `work` `pay` `let` | `work.stays` `work.stone` `pay.home` `let.again` `let.board` |
| `ask-teach` | an old hand asks. x is a child, post what the asker knows | `yes` `no` `sunday` | `yes.mends` `yes.thumb` `no.secret` `no.lost` `sunday.hears` |
| `ask-stash` | x cooks well every night. A neighbour from the same stairs asks | `search` `share` `nothing` | `search.told` `share.empty` `nothing.loud` |
| `ask-debt` | the lender asks. x borrowed, n loaves | `pay` `wait` `office` | `pay.hungry` `pay.friends` `wait.paid` `wait.never` `office.more` |
| `ask-coat-back` | x bought it from the asker's home for bread. thing without "my": winter coat, good boots, father's watch, grandmother's silver spoons. Never "it" or "them" for it | `back` `lend` `kept` | `back.market` `lend.tea` `kept.window` |
| `ask-alone` | a child with no grown-up at home asks. x and y are grown-ups who would take the child in | `a` `b` `home` | `a.shoes` `b.shoes` `home.bread` |
| `ask-swap-back` | the one who was moved asks. x has the post now. post where the asker is, ypost where the asker was | `back` `stay` `month` | `back.alone` `stay.sour` `month.brick` |
| `ask-owes` | the one who was let off asks. x is the guard who saw it | `guard` `pay` `stop` | `guard.told` `pay.more` `stop.ends` `stop.book` |
| `ask-light-post` | the one who lost two fingers at the press asks. x counts sacks at the depot | `door` `bread` `press` | `door.counts` `bread.window` `press.glove` |
| `ask-gift` | somebody who was helped asks. thing the present, with its article: a jar of beets | `take` `depot` `return` | `take.seen` `take.asks` `depot.proud` `return.hurt` |
| `ask-again` | somebody who came off worse in an earlier decision asks. thing is what it was about: the coat, the post, the hour, the bed | `bread` `word` `no` | `bread.others` `word.asks` `no.tells` |

## Those who come back (src/rules/asks/back.js)
Their words are in `src/voices/lines/back.js`. The rule's own request goes along as `plain` and is one of the versions; keys and `came` are the rule's. `was` is the earlier answer: a version marked `a:floor` is only said if that was it. The voices add one or two more versions and a word to every answer.

## Sentences of the rules (`came`) that a player may trip over (not urgent)
- guard-off: "guard" is also the police; the words say "cover".
- coat-back: "the grandmother's silver spoons", "brought it back" (spoons, boots).
- burial half: the first sentence never reaches the screen, because it is in `LATE`.
- People nobody has introduced: who coughs next (cough, bed), who asks at the clinic (note), the clerk (again), the engineer (hall, dark).
