// Where everything stands. To move a building, change its line here: standing spots, doors, paths, lamps and light follow.
// SITES: x, z, turn. AREAS: x0, z0, x1, z1 of the ground that belongs to an outdoor place of src/map.js.
// A building hides the ground behind it for about its own height, in all four turns of the view. So every AREA keeps that far away
// from its neighbours: 5.5 from the upper wall of a block, about 4 from anything else. play/sight.mjs checks it.
const Q = Math.PI / 2;
export const BOUNDS = [-32, -24, 32, 27.6]; // inner faces of the outer wall
export const SITES = {
  power: [-27, -18.6, 0], grate: [-17, -23.8, 0], 'block-C': [-6, -20.6, 0], gate: [9.5, -23.7, 0], post: [14.8, -16.6, 0], 'block-D': [24, -20.6, 0],
  'block-A': [-28.4, 5.2, Q], 'block-B': [-28.4, 16.9, Q], police: [-11, -4, 0], kitchen: [-1.5, -4.2, 0], depot: [22.4, -3, 0],
  workshop: [-10.5, 20.4, 0], clinic: [-0.4, 20, 0], hall: [8, 20.2, 0], farm: [23, 9.6, 0], fields: [23, 19, 0],
};
export const AREAS = {
  square: [-9, 6, 6.6, 12.4], queue: [-11, 1.8, 1, 4.6], gate: [6.6, -18.5, 13.6, -8], grate: [-18.4, -21.4, -15.6, -13], fields: [17.8, 16.4, 28.2, 21.6], plantyard: [-29.5, -9.8, -20, -6.2],
  'yard:A': [-22.4, 1.2, -18.4, 9.4], 'yard:B': [-22.4, 12.6, -18.4, 21], 'yard:C': [-11, -14.3, -1, -10.6], 'yard:D': [18.6, -14.8, 29, -10.4],
};
// Painted slabs and tracks on the ground: x, z, width, depth, colour.
export const GROUND = [[9.5, -12.4, 6.4, 21, 'road'], [-1.2, 8.6, 19, 9.4, 'paving'], [-5, 2.2, 14.5, 3, 'paving'], [-20.4, 8.4, 5.4, 32, 'road'], [-5, -12.7, 13.4, 5, 'paving'], [23.8, -12.6, 13.4, 5, 'paving'], [-23.6, -8, 15, 4.6, 'road'], [12.6, 4.4, 8, 3.6, 'road'], [-17, -15.6, 3, 13, 'road'], [1, 15.2, 32, 1.8, 'road'], [-1, 25.4, 30, 3, 'road']];
export const RAIL = { x: 9.5, from: -22.7, turn: -3, to: 17 }; // from the seal south, over the turning plate, east to the depot door
// Lines the machines followed, and the way people really walk.
export const GUIDES = [[[6.4, -20], [6.4, 1.2], [29, 1.2]], [[6.4, -8.4], [-15.6, -8.4], [-31, -8.4]], [[6.4, 1.2], [6.4, 15], [-16.4, 15]]];
export const PATHS = [[[-24.6, 6.6], [-16, 5.6], [-3, 0.6]], [[-24.6, 17.4], [-16.6, 13.6], [-9, 6.4]], [[-7, -16.8], [-5.8, -9], [-5.7, -0.6], [-4, 5]], [[-1, 7], [9, 7.4], [22, 13.6]], [[4, 5.4], [13, 0.8], [15.4, -9], [22, -16.4]], [[-1.6, 12], [1.2, 16.6]]];
// Street lamps: x, z, the direction they lean and throw their light, and whether they work: 0 dead, 1 until curfew, 2 all night.
export const LAMPS = [[-8.8, 5, 0, -1, 2], [7.4, 12.8, -1, 0, 1], [-10.4, 13, 1, 0, 1], [5, -12, 1, 0, 2], [-16.6, 5.4, -1, 0, 2], [-16.8, 17.2, -1, 0, 1], [0.4, -9.6, -1, 0, 1], [16.4, -8.8, 1, 0, 0], [13.8, 14.6, 1, 0, 1], [-18.6, -5.4, -1, 0, 1], [-19.6, -13, 1, 0, 0]];
// Heat pipes from the boiler house to every block. They follow the outer wall, so they never cross the open ground. In front of the gate they go under plates in the floor, and come up again on the other side. Points are x, y, z.
export const HEAT = [[[-22.9, 3.4, -21.4], [-21.6, 6.2, -23.3], [-12, 6.2, -23.3], [4.1, 6.2, -23.3], [4.1, 0.05, -23.3]], [[14.9, 0.05, -23.3], [14.9, 6.2, -23.3], [28.6, 6.2, -23.3]], [[-31.2, 3.4, -14.6], [-31.4, 6.2, -12.6], [-31.4, 6.2, 0], [-31.4, 6.2, 22]]];
export const HEAT_POSTS = [[-20.4, -23.3], [-13, -23.3], [17.4, -23.3], [-31.4, -11], [-31.4, -4.6], [-31.4, 11]];
// Cables between roofs that stand close: two ends and how far they hang through.
export const CABLES = [[[-8, 3.2, -4.6], [-4.2, 3.1, -4.6], 0.4], [[-6.6, 3.2, 21], [-3.4, 3.1, 21], 0.4], [[2.6, 3.1, 20.4], [5.8, 3.2, 20.4], 0.4], [[-28.6, 5.5, 9.4], [-28.6, 5.5, 11.9], 0.3]];
// The bread queue: it starts at the hatch and bends back over the open ground.
export const QUEUE = [[-0.6, -0.95], [-0.6, 0.8], [-1.6, 2.1], [-10, 2.1], [-10.9, 2.9], [-10, 3.7], [-1, 3.7]];
// Bunker, pump house, wash house and the rest of what keeps people alive stand in art/life.js.
export const LOADER = [-14.2, 9.4, 0.5], BENCHES = [[-6.4, 12.6, 0, 2], [-2.2, 12.6, 0, 2]], LETTERS = [4.7, 9.4, Q], PUMP = [6.6, 5.6, Q], FEEDER = [21.75, 20.85, 2.9];
