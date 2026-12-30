# Contracts

Things other packs can react to or use.

**Places and parts (task 14, kernel).**
- `stepPart(w, orders)` runs the next part of the day, `nextPart(w)` names it, `step(w, orders)` runs what is left of the day. Orders are taken at the start of any part. Petitions not answered in the morning round count as refused; at other parts they stay open.
- `w.at[id] = { place, doing, pin, bed }`: the simulation's own record for the current part. Read it with `whereIs`, `present`, `canBe`; change it with `bring` or `meet`.
- `w.today = { day, stays, scenes, dark }`: output only. See `movement`.
- Every event has `part`, and `place` when it has one.
- Factions meet at `meetingPlace(f)`: Ledger `depot`, Wards `hall`, Vigil `gate`, Door `power`.
- `NOTICE` in `src/kernel/events.js` is the one dial for how much people see: `there`, `home`, `work`. More of it gives more reports, arrests and blackmail.
- At most 24 households (`MAX_HOMES`).

**Event types from core and the kernel:** ration, shortage, claim (propaganda), arrest, release, petition, ignored, strike, accident, falsify, death, theft, inform, attack, sabotage, join, blackmail, shield, gift, escape, speak, betrayal, papers.

**Parameter `doubt`** (0..1, hidden): how sure someone is that nobody is left in the Capital. Defined by the factions pack. See the Capital section of the theme page for how to read and change it.
<!-- lead -->

**From core-dynamics (first delivery of task 1).**
- Event types: `granted` (a petition paid in depot bread; actor is who got it, neighbours grudge it), `speak` now really happens, and `p.open` is true while a person speaks openly.
- `w.grip` 0..1: how watched the district feels. Arrests and searches raise it, it wears off about 10% a day. Low grip means more slacking, theft and less informing.
- World factor `count` (use `post:farm` or city): what the harvest counter prints against what was grown. Books go wrong with no `falsify` event and no guilty person; the foreman's own lie comes on top.
- `event.reported[actorId]` is set once somebody has reported that offence; the police do not pay for it twice. `p.told[eventId]` still works. `p.lied[id]`: has already lied to the police for that person.
- `p.job_`: what the person did at work today (work, slack, home, double). `p.mem` of a robbed person has `blamed: 'unknown'`, so `learn` can point them at the thief.
- Any event with an `offence`, once it is a cause of someone's `file`, is now named as the reason for the arrest.
<!-- core-dynamics -->

factions: `doubt` is defined in src/rules/factions/levy.js (person-dependent start in p.s0.doubt, drifts back over 60 days). Mind currently defines another param `doubt` ("what a believer has explained away"), which cannot load together with it; mind should rename its own (for example `denial`).
factions: hidden state `torn` (0..1): what a member's cause and private life pull apart. Read as (p.s.torn ?? 0).
factions: event types fac-meeting, fac-ultimatum, fac-sides, fac-order (order, obeyed), fac-plan, fac-move (faction, move, actor, target), fac-leak, fac-quit, fac-split, fac-pact, fac-leader, fac-martyr, fac-queue, fac-levy (goods had been held back; fuel came short), fac-doubt (someone said nobody is in the Capital). Most carry .faction.
factions: modifiers fac-schedule (posts), fac-patrol (block), fac-martyr (faction). Facts: p.facWas (faction left), p.facKept (guarded for what they know), p.facPapers. City: w.facHold (levy being held back now), w.facError (error in the printed schedule, grows daily).
factions: every faction move has rule.move = { faction, does, can(w, f), make(w, r, f) }. faction '*' means any faction. List them with Object.values(w.rules.all).filter(d => d.move?.make). `pact` is a pair event and has only faction and does.
<!-- factions -->

**work** (being built; names are fixed)
Params: `craft` (state, pride in one's work). `grasp` (trait 0..1, rare above 0.55: understands WHY a machine works, as opposed to `p.skill`, which is following the procedure well. Teaching can raise p.t.grasp).
Machine error: `w.work.dials = { scale, dispenser, gauge, feeder }`, each `{ err 0..0.6, keeper, ev }`. err compounds slowly every day. keeper = id of the person who quietly corrects it by hand; when they die or are arrested the error returns. Read freely; to worsen a machine from outside use `w.work.dials.scale.err += 0.05` (guard with `w.work?.dials`).
Machine event types: misreading (a trusted wrong number hurt target; actor = who followed it, dial = which), understood (actor worked out a reading is wrong), disbelieved (actor said so and was not believed), mended (a repair that holds; actor), lastkeeper (the only one who knew is gone; about), bluff (actor explained something they do not understand).
Other event types: triage, nodose, certificate, sicknote, doorstep, refusal, cellmercy, questioning, leak, ladle, spoiled, binned, sickness, shortfall, crooked-book, audit, blight, burning, rot, testify, silence, repair, dark, sidejob, press, stoodup, false-report, covered, docked, promotion, taught.
State: `w.work.meds` = doses in the clinic. Modifiers: signed-off, thick-soup, thin-soup, blight, plant-limping, unlit, warm-stove, bare-press, half-bread, new-desk, learning.
<!-- work -->

**From mind**
- Event types: `outburst` (someone obedient breaks over a trifle; at work it has offence 0.3, `target` is the foreman, a relative or nobody), `amends` (bread left unsigned; the receiver credits someone else), `pawn` (a treasured thing sold for bread; actor sells, target buys).
- State params, all hidden: `unwept` (grief put away), `swallowed` (anger never shown), `excused` (evidence a believer has explained away), `envy` (of the person in `p.mind.envied`).
- Modifiers you can attach to a person: `mind-raw` (open to others after late weeping), `mind-zeal` (a believer who reports people), `mind-insolent`, `mind-counting-heads` (visits and shares more), `mind-light-fingers` (steals from habit). `mind-loose` and `mind-glad` are internal.
- Pushing `swallowed` for a humiliation, or `excused` for a contradiction with the official version, is enough: the outcome is handled here. A `gift` event to someone with `p.mind.loss` releases their grief.
- `p.mind.pastime = { kind, has, on }`, `p.mind.ritual = { kind: 'lamp'|'boots'|'latch', who, n }`, `p.mind.owe = { who, ev }` (a secret debt they will repay with bread), `p.mind.letters` (writing to the Capital; never answered, never settled).
<!-- mind -->

home, params: guarded (trait, hides trouble from the household), burden (care load), unsaid (weight of a secret kept from the household).
home, event types: hoard (offence 0.25, food hidden from one's own table), going-without, favour, hidden-cough, caught (actor gave target the fever), refusal (clinic turned someone away), printed-dose, said (cruel words), sale (keepsake; target = owner if sold behind their back), burial (about = the dead), unreported (offence 0.55, kept a dead person's card), scavenge, taken-in (children left alone), birth, lost-child, infant-death, feeding-chart. A child's letter is an ordinary petition with child: true.
home, modifiers you can attach: on a person no-coat, unburied, expecting, nursing; on 'household:n' lit, one-stove, bark-soup, ruler, dead-card.
home, facts on p: keep (a treasured object, string or null), bought[], cache {n, for: self|road|other|kin, who, where}, preg, baby {name, day, end}. Children left alone may change p.household; p.oldHome holds the old one until a parent is released.
<!-- home -->

**bonds**
- Traits: `constancy` (keeps their word when it costs), `unbending` (cannot bear to ask or be helped). State: `credit` (is their word believed; base about 0.35-0.7), `beholden` (weight of help received; sours the unbending), `solitude` (rises when few warm ties are within reach).
- Event types: loan, refusal, brokenword (actor broke their word to target), entrust, letter, hush, pact, standin (actor took target's place in the cells), affair (actor, target = the betrayed spouse), mercy, passedby, lesson, crutch (covers for someone who does not understand the job), kept-back (refused to explain), childbread. A tin eaten by its keeper is an ordinary `theft` with offence 0.15.
- `w.bonds` is the list of open business between two people: `{ k, a, b, day, due, ev, shut }`; `shut` is undefined while open. `a` owes or keeps, `b` is owed: loan, unpaid, slight, tin, letter, hush, ward (a looks after `who` for prisoner b), cover, mercy, stairs. Read it freely; please do not edit it.
<!-- bonds -->

**From pack city.** Event types: requisition, quota, strange-order, comes-due, oranges, inspection, interview, verdict, photograph, recognised, labour-list, transfer (someone sent north: `target`, sets `gone`), amnesty, founders-day, letter (`target` receives, `about` wrote), no-convoy, convoy, small-sign, outage, fever, burst-pipe, found, writing (words on the depot wall, has `actor` and `offence`), depot-doors, crush, stranger, bribe, profiteer, false-trade, off-the-sheet.
Modifiers (use `has(w, target, id)`): city: higher-quota, eased-levy, inspection, no-convoy, dark. Block: quarantine, heat-off. Household: crowded, hidden-guest. Person: on-the-list.
The inspector is a man with a printed letter of appointment who has never seen the Capital. Please keep him that way: it leaves both readings open.
<!-- city -->

home: the clinic event is 'turned-away', not 'refusal' (work already uses that name). home/medicine now draws on w.work.meds when pack work is loaded, and is unavailable when that is below 1.
<!-- home -->

**Coming later, no action needed now:** events will be able to carry a time of day and a deadline. See `day-structure`.
<!-- lead -->

work, additions: event types light-crate (actor kept back part of the levy; not the same as factions' w.facHold), receipt (what came back from the Capital: .full, or two drums of fuel short), lighter quota after an audit. Modifiers short-drums, lighter-quota, yellow-rows, thick/thin-soup. `misreading`, `bluff` and `covered` carry no offence. `p.workHarm = { ev, day }` marks someone made ill by a decision: if they die within 12 days, the death gets that event as its source. Read `(p.skill ?? 0.3)` if you give someone a post.
<!-- work -->

**From secrets.**
- Hidden state `secrecy` (0..1): the weight of something unspoken. Costs sleep. Read as `(p.s.secrecy ?? 0)`.
- `w.sec`: list of open secrets `{ kind, who, other, ev, heard: { personId: day }, done }`. Kinds: letters, credit, radio, cuckoo, reporter, buried, unread, steps, margin, cells, blamed, words. Read only. If your rule lets someone learn one, call `learn(w, q, { ev: t.ev, actor: t.who }, from)`; the consequence follows the same night.
- Event types: `secret` (with `.secret` = kind; not public, never announce it), `claimed` (the real rescuer speaks up), `remains` (bones found; `source` is the killing), `blamed` (someone is held responsible for another's theft; `source` is the theft), `correction` (`.accepted`: the printed table is changed or not). `inform` with `unread: true` was signed by someone who cannot read.
- City modifiers: sec-noted, sec-overlooked (levy), sec-corrected (harvest). Pasts limited to one per world: buried, credit, radio, reporter, lamp, unread, steps, margin.
<!-- secrets -->

## Added while balancing (task 9)
- `say(w, p, text, ev, weight)` decides what reaches the story. Weight 5 always stays. Weight 4 is lowered if the same rule already wrote the same sentence in that life. Weights 2-3 are also lowered when two other lines stand from the last three days. A weight 1 line is raised to 2, once, if the person has had nothing for more than three days. Use weight 1 for routine lines and 4 or 5 only for what a life would be poorer without.
- `loss()` always tells the family about an arrest, death or disappearance, even when they had grown apart.
- `w.wrecked`: day of the last sabotage; the plant is watched for a week. `p.priced[eventId]`: this person has already sold silence about that event. `p.hurt[personId]`: already denounced or beaten by this person.
- `test/packs.test.js` runs all packs together. Core alone must stay lively enough for `test/core.test.js`, so check both after changing core or the kernel.

## Added with motives and pay-offs (task 16)
- **Claims.** An event may carry `claims`: `{ by, to, act, about, what, ev, believes, why, mood, reason? }`, in the order of speaking. `act`: accuse, deny, confess, excuse, ask, promise, agree, refuse, warn, threaten, tell, thank, name, part. `believes: false` is a lie and always has a `why`. Carried by inform (core, vigil table), shield, theft that was seen, petition, attack, blackmail, confession, join, pact, loan, refusal, turned-away, said, hidden-cough, hush, armband, reprimand and small.
- `src/rules/core/_why.js`: `grudge(w, p, q)` says what p holds against q, `motive([[weight, key, sentence]])` picks the heaviest motive, `manner(p, { 'bold+': '...', 'bold-': '...' })` shows the act through the strongest trait that has a sentence.
- `p.wish`: the thing somebody who wants to leave has kept since before day 1. Its event is `p.goal.ev`.
- Event types: `failing` (`.how`: hunger, fever, grief, cell, worn; always comes before a death by illness, hunger or the cells), `armband` (a guard loses the post and becomes a grower; `p.demoted`), `reprimand`, `confession`, `cough`, `sheet`, `wish`, `small`.
- `src/rules/mind/small.js`: a person's own small matter in a quiet week, chosen by trait, five steps on one event, ended by the other person's trait. Add one as an entry in `SMALL`. No month has all of them, and none happens twice in a month. `mind(p).small` is the state.
- A plan made for a day must be settled by day 29 and leave a line for everyone alive in it. `test/packs.test.js` checks pacts.
<!-- balance -->

### From balance: harsh rule and ages
New in `work/breaking.js`. Modifiers: `crank` (made x1.15, 5 days), `shorter-list` (levy x0.88, 8 days). Event types: `called-up` (actor takes the place of the arrested target), `by-hand`, `shorter-list`, `cell-fever`, `long-strike` (claim: ask, `stay-home`). A family leaving uses the ordinary `escape`.
Ages: a new leader is 25 or over, unless nobody is. A line that says "years ago" needs a speaker old enough; a past sets its own limit in `init`, a small matter with `from`. Tested in `test/packs.test.js`.
<!-- balance -->

### From balance: after a betrayal (`src/rules/after/`)
Open matters are in `w.after`: `{ k, a, b, ev, day, due, shut }`. `ev` is the deed, `shut` how it ended, empty while open. Every event has `causes`, most have `claims` and `end`.
- `named` (v was arrested on b's word): events `slip` (a guard says it), `told-name` (a neighbour), `paper`, `face` (the informer gives it away), `mistaken` (the wrong person is believed). `t.known`, `t.who`.
- `faced`: the one who knows asks to their face. `end`: let-go, cut, unmoved, denied, lied-to, innocent, not-believed.
- `crumbs` (b's bread is noticed by `t.n`): event `noticed`, with `how` (ask, face, share, envy, report) and `end` (told, lied, shared, refused, envied, reported, laughed-at). A lie ends in `seen-through` or `swallowed`.
- `price` (b pays a for silence): event `demand` with `n` and `how`, then `price-ends`: confessed, told-on, refused, beaten, went-in, let-be, payer-gone, dead, gone.
- `heart` (a did not come, b waited): `day-after`, `end`: forgiven, cut, believed, seen-through. Shut without an event: went-alone, took-the-blame, avoided. A pact has `cold`, the id of the one who lost heart.
- `asked` (a signed for b's release): `who-asked`, `called-due`. Ends: kin, repaid, unpaid, thanked, resented.
- `gave` (a gave b's name in the cells): `penance` (bread to b's family), `warned`, `end`: forgiven, cut. Ends without an event: kept, too-late, known.
- Two sacks, kept in `w.sec`: `owned-up` (desk, kept-between-them, cut), `asked-to-face` (admitted, lied).
New keys of claims (`what`): informer, bread, cousin, shift, found, card, over, did-not-come, fever, patrol, slept, petition, thanks, only-a-friend, your-name, sacks.
<!-- balance -->

### From balance: after a betrayal, second version

Fewer and heavier: about 1.4 blackmails and 2.2 noticed loaves a run.

- `blackmail` needs a deed the blackmailer saw himself, less than 8 days ago, serious and not public, a target with something to give, no warmth, and want or greed. Nobody does it twice.
- `crumbs`: the owner is fed and the one who notices is hungry. `noticed` may also close as `sold`, `gave`, `said-aloud`, `passed-on`, `lapsed` or `cells`.
- New event `still-hungry` (actor noticed the bread, target owns it), a few days after `shared`, `refused` or `envied`. `end`: `gave`, `said-aloud`.
- New event `told-name`: the one who noticed tells the victim whose bread it was. Its claim `name` has `what`: `informer` or `thief`.
<!-- balance -->

### From balance: the unread paper (`after/unread`), and quiet ends

About one paper in every second or third run. The hidden thread (`w.sec`, kind `unread`) now has `paper` (event), `sort`, `signed` (whom it touches) and `known` (day the signer found out). The thread in `w.after` has k `unread`: a signer, b touched, c the one with the pen.

- `sort`: `statement` (event `inform`, by a guard), or event `signed`: `shift` (foreman), `card` and `debt` (depot), `room` (guard).
- `paper-lands` (actor b, target a), 2 to 3 days later. `end`: `owned`, `not-believed`, `lied` (says he had read it), `read-out` (b knew already). Claims: accuse, confess `cannot-read`, tell `had-read-it` (a lie).
- `paper-owned`: the lie is taken back. `paper-ends`: `torn`, `stands`, `understood`, `kept`, `too-late`.
- Quiet ends: `price-ends` with `dried-up`; `kept-quiet` (gave); `stops-asking` (named; `end`: `unknown` or `sure-of-the-wrong-one`).
<!-- balance -->

### From balance: keepsakes and hidden deaths (#36)

**Event `keepsake`** (`after/keepsake`), at most two a run. Always `how`, `thing` and `owner`. After it `owner.wish` is null and `owner.wished` is `{ thing, how, ev }`; the one who has it now keeps `{ thing, from, ev }` in `holds`.

- `sold`: actor owner, target buyer. Hunger at home. The owner gives up the plan to leave.
- `given`: actor owner, target receiver. The owner is ill, or leaves within two days.
- `taken`: actor guard, target owner. The first cause is the `wish`, the second is `searched` or `arrest`.
- `left`: actor the finder, no target, about the owner. After an `escape` (which then has `keeps`, the finder) or a `burial`, so a hidden death is not given away.

**Event `found-out`** (`home/death`): actor the finder, target whoever hid it, about the dead, `source` the `unreported` event, `days`. `p.kept` is null by then, and a late `burial` follows.

- `how`: `work`, `child`, `bowls`, `patrol` (only with patrols), `smell` (from the third day), `clerk`, `search`.
- `end`: `let-off`, `written-down`, `charged`. Milder if hunger was the reason, and if the ration is full and there are no patrols.
- Without this event it was reported by the one who hid it, or that person was no longer at home.
<!-- balance -->

### From balance, for story: answers to a question (#43)

`game.js` asks `voices.answer?.(w, a)` once for each answer, right after `stepPart`. Return `{ text }`, or null: then a plain line is used. `a` is what the screen gets (game-api, "Questioning about something") without `line`, and besides:

- `a.lie`: true if they know better than what they say. Stays inside: a lie must not sound different in a way that can be learned.
- `a.ev`: the event `questioned` (target `who`, now with `subject`, `kind`, `says`). If somebody was named, `a.report` is the event `inform` (`invented` or `wrong` if it is not true).
- `a.again`: how often this person has been fetched before.

Words are needed for each pair of subject and `says`:

| subject | `says` |
|---|---|
| `theft` | `did`, `self`, `home`, `refuses`, `nothing` |
| `missing` | `left`, `refuses`, `nothing` |
| `person` | `did`, `well`, `refuses`, `nothing` |
| `bread` | `did`, `self`, `hungry`, `little`, `refuses`, `nothing` |

`deed` with `did`: `theft`, `hoard`, or any other event type with an `offence`; take the words from the event's `did()` if there are none. Neighbours who saw the person fetched keep away for a while; the one who was named may hear of it.
<!-- balance -->

#### Changes while building (#43)

- An invented accusation is now `theft` or `hoard` at random, or uses a real deed of somebody else (`source` is that event, `invented` is still true). So no deed is proof of the truth.
- `unreported` never comes up in an answer. Whoever hides a death says something else, and nothing gives it away.
- When asked about a theft, somebody may name a thief of another theft of the last days.
<!-- balance -->

### From thread: the district asks (#44, `src/rules/asks/`)

An ask is an urgent choice (same shape in `play().urgent` and `told().urgent`, same `g.answer`), from day 1, one at a time. `kind` is `ask-...`. New keys, once #43 has the hook:
- `soon`: true for the few that do not wait for the end of the part. The screen gives them a shorter clock.
- `play().came`: `[{ ask, kind, day, place, person, people, text }]`: what came of an answer, at once or days later. `ask` is the id of the choice. One plain sentence, 100 characters at most. It is not in `reports`.

Words: the plain lines are in the rules and name whoever the options name. `voices.urgent` may replace them; `kind` is the key. Every settled answer leaves an event with `asks: kind`, `option`, `helped: [ids]`, `cost: [ids]`; its `label` completes "because of ...". Silence is one of the options, marked *.

| kind | who asks, what must be true | options: whom it helps / costs | later |
|---|---|---|---|
| `ask-queue-old` | cook; somebody over 64 lives here (days 1-6) | `front` the old one / those behind; `fetch` the old one / a young neighbour's evenings; `stand`* the queue / the old one | neighbour and old one become friends; or a fall |
| `ask-child-work` | child of 12 to 15 at school (1-9) | `work` the household's bread / the child; `learn`* the child / the household | the child is good at it, or stops talking at table |
| `ask-near` | somebody with a small child or an ill relative, posted far from home; another at the kitchen or clinic (1+) | `swap` / `stay`* | whoever was moved asks to go back |
| `ask-new-hand` | foreman; the least skilled of a crew (1-10) | `teach` the new one / the teacher's strength; `sweep`* the crew / the new one's name | the pupil does the work alone |
| `ask-noise` | somebody tired; a neighbour owns an accordion or a sewing machine (1+) | `early` a little of both; `stop` the sleeper / the owner; `let`* the owner / the sleeper | silence on the stairs, or an evening of music |
| `ask-last-loaf` | cook; two households with a child, an old or a hungry person (1+) | `a` / `b` / `half`* | the house that got none remembers; the other brings something back |
| `ask-old-hand` | somebody over 60 still at work (1+) | `rest` the old one / the crew; `half`; `stay`* the crew / the old one | a crew without the one who knew how |
| `ask-room` | a household of four or more under somebody who lives alone (1+) | `share` the family / the one alone; `leave`* | company, or a chair on the landing |
| `ask-coal` | engineer; one cart of coal, hall or clinic (2+) | `hall` children / the ill; `clinic` the ill / children; `boiler`* all a little | |
| `ask-guard-off` | foreman; the workshop is short of the levy | `run` the levy / the one at the press; `keep`* the hand / the levy | the press takes a hand, or nothing happens |
| `ask-double` | somebody tired whose household is hungry | `more` the household / the worker; `less`; `no`* | falls asleep at work |
| `ask-asleep` | foreman; somebody fell asleep at the post | `sleep` / `dock`* / `home` | |
| `ask-count` | farm foreman; less came in than the quota | `true` the books / the foreman; `quota`* the foreman / whoever counts on it | the depot looks for sacks that never were |
| `ask-seed` | farm foreman; the depot is low, seed potatoes | `eat` now / later; `plant`* | bare rows |
| `ask-belt` | technician; one belt, two machines | `farm` / `workshop` / `wait`* | |
| `ask-gauge` | engineer; the gauge and an old hand disagree | `gauge`* / `hand` | who was right |
| `ask-scale` | somebody at the counter; scale and hand disagree | `scale`* the clerk / the customer; `hand` the customer / the clerk's evenings | who was right |
| `ask-slip` | grower; the printed feeding slip looks wrong | `slip`* / `less` | what grew |
| `ask-pills` | nurse; the dispenser gives other than she would | `printed`* / `nurse` | how the patient does |
| `ask-late` | foreman; somebody late because of an ill or hungry child | `dock` the crew's patience / the family; `let`* | |
| `ask-apart` | two at one post who cannot stand each other | `apart` them / the crew's shifts; `together`* | a fight, or an odd peace |
| `ask-coat` | one coat in the depot, two cold people (cold days) | `a` / `b` / `lots`* | the other one coughs |
| `ask-saw` | a guard; somebody he likes did something last night | `saw` / `not` / `talk`* | the guard is in somebody's debt |
| `ask-lamp` | somebody afraid; something was stolen | `stairs` the block / the depot; `depot`* | |
| `ask-bed` | nurse; one bed, two ill | `a` / `b` / `floor`* | the house of the other one falls ill |
| `ask-note` | doctor; somebody healthy and worn out wants a note | `sign` / `no`* | |
| `ask-cough` | cook; somebody ill at the pots or in a crew | `home` the crew / the ill one's bread; `stay`* | others cough |
| `ask-burial` | the family; a death, work tomorrow | `half` / `after`* / `all` | |
| `ask-cell-visit` | family of a prisoner | `visit` / `parcel` / `no`* | |
| `ask-hall` | somebody with an accordion or a good mood; a cold evening | `light` / `dark` / `no`* | |
| `ask-names` | somebody grieving wants to read the names of the dead aloud | `square` / `hall` / `no`* | |
| `ask-window` | depot; a child threw a stone | `work` / `pay` / `let`* | |
| `ask-teach` | an old hand wants to show children what the teaching machine does not | `yes` / `no`* | a child who can mend something |
| `ask-stash` | a neighbour; somebody has much food at home | `search` / `share` / `nothing`* | who told |
| `ask-debt` | a lender and a borrower, bread overdue | `pay` / `wait`* / `office` | |
| `ask-coat-back` | somebody sees what they sold on somebody else | `back` / `kept`* | |
| `ask-alone` | a child whose grown-ups are held, dead or gone | `a` / `b` / `hall`* | |

Requests that follow an earlier answer (they name it):
| kind | after | options |
|---|---|---|
| `ask-swap-back` | `ask-near`: `swap` | `back` / `stay`* |
| `ask-owes` | `ask-saw`: `not` | the one let off says the guard now wants bread for it: `guard` / `pay`* / `stop` |
| `ask-light-post` | `ask-guard-off`: hurt | `door` / `press`* |
| `ask-gift` | somebody helped brings a present to the office | `take` / `depot` / `return`* |
| `ask-again` | somebody who got nothing asks once more, days later | `give` / `no`* |
<!-- thread -->
<!-- thread -->

### The district asks, as built (#44)
Changes to the table above: every ask has three options. Third ones: child-work `half`, near `days`, new-hand `try`, room `table`, guard-off `other`, double `hour` (no `less`), seed `half`, gauge `night`, scale `more`, slip and pills `none`, late `late`, apart `talk`, lamp `both` (it is about a guard on the stairs, not a lamp), note `day`, cough `paid`, teach `sunday`, coat-back `lend`, swap-back `month`, light-post `bread`, alone `home` (no `hall`), again `bread` / `word` / `no`.
- `words` on a raised ask: who x, y, z are for story's request, keys and reply; null or missing: the plain text of the rule. `own`: options that keep the rule's text. Plain on purpose because story's words say something else than the rule does: lamp, stash, slip, belt, room, burial, alone, light-post, again. What came of an answer always has the rule's own sentence.
- Events are `ask-<scene>`. `w.asks.spots`: who is held in a scene in this part.
<!-- thread -->

#### Lies, final (#43)

`a.lie` also covers small untruths of somebody with nothing to hide: "home" although they were out, "well" of somebody they hardly know, less or more hunger than there is. `says: self` can be a lie too. How often each is said is set in `FIT` in `src/kernel/asking.js`, fitted to true answers. Whoever changes what people do, and turns `test/asking.test.js` red, asks balance to fit it again.
<!-- balance -->

Asks, follow-ups (src/rules/asks/back.js): `back(id, after, raise, answers, later)` with `after: { 'ask-<earlier kind>': [answers], days }` is asked some days after that answer. An average of 2.8 asks a day, each kind at most twice a run and never within 8 days. A place in `came` is never the grate.
<!-- thread -->
