# Writing rules

A pack is a folder `src/rules/<pack>/`. Every `.js` file in it default-exports one definition or an array (`_name.js` files are private helpers). Import only from `../../api.js`. Read `src/rules/core/*.js` for working examples and `src/kernel/events.js` for the helpers.

Every definition has `kind` and `id`. `replaces: 'core/steal'` swaps out another rule.

| kind | fields |
|---|---|
| `param` | `base` (number or `p =>`), `tau` (days to drift back), `init(p, r)`, `seen: 'card'\|'sign'\|'never'`. With `trait: true, gen(p, r)` it is fixed and lives in `p.t` |
| `link` | `from, to, weight, over, gain(p), when(w, p)`: nightly push of `weight * (from - over) * gain` |
| `action` | one per person per night. `cd` (cooldown days), `can(w, p) -> ctx \| null`, `terms(w, p, ctx) -> [[value, cause], ...]`, `do(w, p, ctx, r, causes)`. Optional: `place, meet, doing, scene` (see Places) |
| `modifier` | timed effect, attached with `attach(w, target, id, { days, strength, cause })`. Fields: `label, days, push: { state: perDay }, trait: { bold: 0.7 }, utility: { steal: 0.2 }, world: { grown: 0.8 }, stack: 'refresh'\|'stack'\|'ignore', if(w, p, m), start(w, target, m), end(w, target, m)` |
| `event` | things that happen. `scope: 'person'\|'pair'\|'group'\|'city'\|'capital'`, `chance` (per subject per day: number or function), `run`, `cooldown, once, max` (per day, default 1), `weight`, `group: 'block'`. Optional: `part, place, bring, cast, doing, scene` (see Places) |
| `reaction` | `on: 'arrest'` (an event type), `run(w, e, r)`. Runs after the phase in which it happened |
| `hook` | `phase: 'morning'\|'work'\|'evening'\|'night'\|'sleep'\|'end'`, `run(w, r)` or `each(w, p, r)` |
| `line` | a hidden value crossing a threshold becomes a sentence, once per person: `param, above \| below, ok(p, w), text(p, why, w), weight, then(w, p)` |
| `sign` | what the administrator could notice: `when(p, w), text(p, w)`. Behaviour only, never the reason |
| `past` | a buried secret, at most one per adult: `init(w, p, r) -> data \| null, wake(w, p), daily(w, p, r)` |

Event signatures: person `run(w, p, r)`, pair `run(w, p, q, r)`, group `run(w, groupName, members, r)`, city and capital `run(w, r)`. `chance` and `when` get the same subjects without `r`.

Modifier targets: a person object, a group name (`'block:C'`, `'household:3'`, `'post:farm'`, `'faction:door'`), or `'city'`. World factors: `grown, made, power, cold, levy, fuel`.

## Places
Everybody is at one place in each part of the day: `morning, work, evening, night, sleep`. Place ids are on the `movement` page. All fields are optional, and a rule without them works.

**`place`** is a place id, or a word that depends on the person: `home, post, stairs, yard, here`. `'their home'` (and so on) means the second person's. Or a function: `(w, p, ctx)` for actions, the event's own subjects for events. `null` means the rule arranges it itself.

*Actions*
- Without `place`: at the home of `ctx.q` if there is one (or of `ctx` itself if `can` returns a person), and `q` must be able to be there. Otherwise at home.
- With `place`: only the person goes. Add `meet: true` if `q` has to be there too, or `meet: (w, p, ctx) => [people]`.
- An option is dropped if somebody it needs is already somewhere else that night. The very ill leave their bed only for the clinic.

*Events*
- `part` is when it happens. Default `evening`. In `work` people are at their posts and cannot be called away.
- Without `place`: person and household at home, pair at the second one's home, post at work, block in its yard, faction where it meets, city and Capital nowhere.
- While the event runs, the people it names or writes a line for come to the place. `free(w)` and `members(w, g)` give only those who can. `chance` is asked again under that limit, so what `chance` finds, `run` finds too.
- `bring: 'event'` is for news that finds people all over the district: only the actor and target of its records come. `bring: false` moves nobody.
- `cast: w => [people]` puts people on stage for an event without an actor, such as the depot boss at the gate when the convoy loads.

*Both*
- `scene` names the animation (default: the event type or the rule's id). `doing` is the word shown for the person's stay.

*Inside a rule (also in hooks)*
- `meet(w, place, [a, b])` brings people together and from then on the rule runs there. It returns false and moves nobody if one cannot come: `if (!meet(w, 'their home', [p, q])) continue;` tries again tomorrow. Ask it last, after the other conditions.
- `event(w, type, { place })` sets the place of one event. `e.place` and `e.part` are on every record.
- `bring(w, p, place, doing)`, `canBe(w, p, place)`, `whereIs(w, p)`, `present(w, place)`, `homeOf(w, p)`.
- `overnight(w, p, place)`: sleeps there tonight. `lodge(w, household, otherHousehold, untilDay)`: lives there for now.
- Never read `w.today`. It is written for the screen only.

## Numbers
- State values are 0..1. Change them only with `push(p, key, delta, cause)`. It saturates, so 0.1 is a nudge, 0.3 a blow, 0.6 a catastrophe.
- `cause` is an event id, or the name of the state that caused it (its own causes are then inherited). Always give one: this is how "because of her brother's arrest" gets written.
- Action terms are added up. A quiet evening scores about 0.27 and strong motives reach 0.6-0.9. Rare or grave acts start with a negative term. Give the cause as the second item: `[0.5 * p.s.anger, 'anger']`.
- Use the `r()` you are given. Never `Math.random`.

## Events and memory
- `const e = event(w, 'type', { actor, target, about, pub, offence, causes, label, mine, fate, did })` makes a record. `label` completes "because of ...". `fate` completes "her brother ...". `did(name)` completes "had ...". `offence` 0..1 makes it something others can report or use for blackmail.
- `loss(w, e, victim, severity, { office, culprit, mystery })` sends harm along the victim's ties.
- `learn(w, p, { ev, actor }, fromId)` tells someone who did it. The claim can be false. This drives revenge.
- `witnesses(w, p, e, r, base)`: somebody may have seen it. Who is settled when the part of the day ends: people at that place, then whoever sleeps in the same home that night and works beside them the next day. `base` (0.05 to 0.3) is how noticeable it is. An empty place has no witnesses. Do not roll for eyewitnesses yourself. `turn`, `die`, `arrest`, `release` do what they say.
- `p.goal = { kind, who, ev }`: `avenge`, `truth`, `free`, `protect`, `rise`, `leave`, `quiet`. New kinds are fine if your own actions serve them.
- `p.once`, `p.did` and `p.cd` hold flags, counts and last-done days. Prefix your own flags with the pack name.

## Prose
- `say(w, p, text, eventId, weight)` writes to a life. Weight 1 routine, 3 notable, 5 life-changing.
- Past tense, third person, plain and concrete. Start with the verb for the person's own acts ("Hid the letter under the stove."); the name is added. Otherwise write a full sentence.
- One precise detail beats an adjective. No explaining the feeling, no morals.
- Use `he(p) his(p) him(p) call(w, p, id)` ("her brother Tomas") and `phrase(w, p, 'grievance')` for the reason (may be null).

## Taste
- Few, strong, conditional rules beat many random ones. The best rule makes two ordinary things collide.
- A rule should mean different things to different people: use traits, ties, pasts and goals.
- Set-up needs pay-off. If you plant something, make sure it can come back.
- Avoid pure bad luck. Prefer what someone did, or failed to do.
