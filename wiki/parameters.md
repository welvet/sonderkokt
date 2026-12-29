# Parameters

Traits `p.t` (fixed, may break once through `turn`): bold, compassion, scruple, conform, greed, ambition, volatile, age (in years). Read them with `eff(p, 'scruple')` when the current state should matter: hunger loosens scruples, grief makes people reckless.

State `p.s` (0..1):
- Body: hunger, reserves (chronic hunger, 1 is starved), fatigue, chill, illness, health
- Feeling: fear, anger, grief, shame, hope, strain, expect (living standard they feel owed)
- Belief: belief (in the regime), trust (in the administrator), blame (0 fate or self, 1 the authorities), efficacy ("acting works"), grievance, militancy, order (0 autonomy, 1 order)
- Social: commitment (to their faction), file (what the police hold against them), standing, repute (others think they inform), numb

Facts on `p`: name, last, sex, household, block, post, rank, skill, stash, faction, informer, held, goal, past, ties, knows, mem, diary.
`p.ties[id] = { kind, warmth -1..1, trust, owes }`. Kinds: spouse, partner, child, parent, sibling, secret child, friend, rival, acquaintance.

City `w`: day, ration, food, bookFood, goods, fuel, condition (of the plant), cold, power, grown, claimed, cover (share of rations served), policies.

**The pain fork** runs every night. Grief, strain and shame form one pool. Blame times efficacy turns it into militancy and grievance; low efficacy turns it into giving up; low blame with conformity turns it into devotion.
