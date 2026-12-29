# Map check: does the district make sense as a real place?

Asked for by the owner (29 December). Two fresh readers, a production designer and a settlement engineer, were told that a film is being made here. They saw the v6 scene without interface, from two sides, and a site plan. Never tell such readers what it is really for.

**Scores:** layout 7 and 6, daily life 6, believability 5, scale 4, control and security 4. First impression: "about 60% cosy, 40% threatening. That is the wrong way round." and "Christmas village".

**Works, keep it:** the huge gate that dwarfs people; the bread queue beside the police; galleries where everyone sees everyone; depot near the gate; farm, fields and water together.

## Lead's decisions
**Must**
1. **Control is visible.** A manned guard post that covers gate and rails, a watch post over the square, searchlight, camera brackets (mostly dead).
2. **The plant is real.** No cooling tower. A boiler house with a plain square stack, a fuel heap or tanks, an entrance to the plant yard, and heat pipes from there to every block. Take the chimneys off the flats: heat comes from the plant, which is why a dark block is cold.
3. **The grate is a secret.** Move it away from the gate into a neglected corner by the plant yard and yard C: low, half hidden, unlit.
4. **Traces of the machines.** Guide tracks in the ground from gate to depot, a stopped conveyor and empty charging bays at the depot, a seized picking arm on a rail in the greenhouse, hand wheels on motorised valves, dead door readers, signs at machine height, and worn human paths that cross the guide lines.
5. **Food depends on the Capital.** Convoy crates stacked at depot and kitchen. The farm becomes stacked racks and more beds, and is still visibly too small.
6. **Rails reach the depot door,** with the hoist over the track. The outside of the gate must never look like a blank panel: fog or the wall's outer face hides it.
7. **Less charming.** No striped awning, no gear sign, no red postbox (a plain steel slot), fewer lit windows. Soot, damp, boarded panes, patches.

**If time allows:** a ration list on a board at the queue, latrines and a wash house as part of the yards, a waste heap with compost by the fields, a small cold room for the dead behind the clinic, fire buckets, a chalk game on the ground where children play.

**No:** new places in the simulation tonight. The items above are scenery. No second cell block, since the plan's "two or three cells" can be one cage divided by bars.

## Distances
The picture is under 100 metres across, while the plan speaks of four minutes. "design" sets the final layout; "places" then sets the link minutes in src/map.js to match it, 1 to 2 for nearly everything, with the grate farther from the gate. On screen the walking pace belongs to the screen.

## Second check, 29 December: the larger map

Two new blind readers, same film framing. Layout 7 and 7 (was 7 and 6). Film reader: scale 5 (4), daily life 5 (6), control 6 (4), believability 6 (5), 75% threatening (was "60% cosy"). Different readers, so a difference of one point means little.

**Keep:** the space, gate-rails-crane-depot, police beside the queue, the plant in a corner, the watchtower.

### Decisions by the lead
The space stays open. New things stand in groups at walls and buildings, never on the walking routes or in front of standing spots. Run `node play/sight.mjs` afterwards; hidden spots must not rise above today's 5.9%.

**Must**
1. Fuel: a large bunker or heap at the plant, and a worn cart track to it from the rails.
2. Water: a pump house or wellhead with a pipe to the tank.
3. The heating pipe crosses the gate, so that block D is heated.
4. Food: more beds and stacked trays, grow lamps, convoy crates at the depot. The greenhouse is a supplement; the convoy feeds people.
5. Homes: curtains, stovepipes, door numbers, shoes, repairs. No two blocks alike.
6. Light by time of day: cold dawn for the morning queue, few lamps and empty streets at night. Both readers took the queue for a night scene.
7. A washhouse with latrines, and a place for the dead by the plant.
8. The grate: a visible hint in the plant corner, with the channel from the square leading towards it.

**Should**
9. Machine traces: charging bays with cut cables, machine-height hatches beside human doors, floor codes, a stripped machine, hand tools beside it.
10. Inspection area inside the gate, loudspeakers, scrap sorting, fire sand and hoses, a chimney above the wall.
11. Signs that tell the clinic and the hall apart.

**Simulation (places):** yard D has no direct way to the square although the ground is open: add a link of 2 minutes. Walking times include checks and queues.

**Not now:** larger housing blocks, a morgue interior, quarantine.
<!-- lead -->
