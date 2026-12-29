// The district as a graph of places. links are walking minutes to the neighbours. The simulation says who is where; the screen owns the walking.
// Homes are named after the household. A world uses home:0 up to its last household; block = household % 4.
export const PARTS = ['morning', 'work', 'evening', 'night', 'sleep'];
export const BLOCKS = ['A', 'B', 'C', 'D'];
export const MAX_HOMES = 24; // six flats in each of four blocks
export const PLACES = {};
const put = (id, kind, name, inside, block = null) => { PLACES[id] = { kind, name, inside, block, links: {} }; };
const link = (a, b, minutes) => { PLACES[a].links[b] = minutes; PLACES[b].links[a] = minutes; };

for (const [id, name] of Object.entries({ farm: 'Farm', workshop: 'Workshop', power: 'Power plant', depot: 'Depot', police: 'Police', cells: 'Cells', kitchen: 'Kitchen', clinic: 'Clinic', hall: 'Hall' })) put(id, id, name, true);
for (const [id, name] of Object.entries({ square: 'Square', queue: 'Bread queue', fields: 'Fields', plantyard: 'Plant yard', gate: 'The gate', grate: 'The grate' })) put(id, id, name, false);
for (const b of BLOCKS) { put(`yard:${b}`, 'yard', `Yard ${b}`, false, b); put(`stairs:${b}`, 'stairs', `Stairs, block ${b}`, true, b); link(`yard:${b}`, `stairs:${b}`, 1); }
for (let h = 0; h < MAX_HOMES; h++) { const b = BLOCKS[h % 4]; put(`home:${h}`, 'home', `Home ${h}, block ${b}`, true, b); link(`home:${h}`, `stairs:${b}`, 1); }

for (const [a, near] of Object.entries({
  square: { queue: 1, 'yard:A': 3, 'yard:B': 3, 'yard:C': 3, gate: 4, police: 2, kitchen: 2, workshop: 3, clinic: 2, hall: 2, depot: 3, farm: 3, fields: 4 },
  queue: { kitchen: 1, 'yard:C': 2 }, gate: { grate: 2, 'yard:C': 3, 'yard:D': 2, depot: 2 }, grate: { 'yard:C': 2 }, police: { cells: 1, 'yard:A': 2, 'yard:C': 2 },
  fields: { farm: 1 }, plantyard: { power: 1, 'yard:C': 2, 'yard:A': 2 }, 'yard:A': { 'yard:B': 2 }, workshop: { 'yard:B': 2 }, depot: { 'yard:D': 2 },
})) for (const [b, minutes] of Object.entries(near)) link(a, b, minutes);

// The way from one place to another by the shortest walk: ids, both ends included.
export function route(from, to) {
  const far = { [from]: 0 }, back = {}, open = new Set([from]);
  while (open.size) { let at = null; for (const x of open) if (at === null || far[x] < far[at]) at = x; if (at === to) break; open.delete(at);
    for (const [n, m] of Object.entries(PLACES[at].links)) if (far[at] + m < (far[n] ?? Infinity)) { far[n] = far[at] + m; back[n] = at; open.add(n); } }
  const way = [to]; while (way[0] !== from) way.unshift(back[way[0]]); return way;
}
// The places that exist in one world: the fixed ones and a home for each household.
export const placesOf = w => { const n = 1 + Math.max(...w.people.map(p => p.household)); return Object.fromEntries(Object.entries(PLACES).filter(([id, p]) => p.kind !== 'home' || +id.slice(5) < n)); };
