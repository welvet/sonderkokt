// Where everything stands. To move a building, change its line here: standing spots, doors, paths, lamps and light follow.
// SITES: x, z, turn. AREAS: x0, z0, x1, z1 of the ground that belongs to an outdoor place of src/map.js.
const Q = Math.PI / 2;
export const BOUNDS = [-21, -16.5, 21, 16]; // inner faces of the outer wall
export const SITES = {
  power: [-16.6, -11.2, 0], 'block-C': [-5.9, -12.8, 0], gate: [4.9, -16.2, 0], grate: [-11.3, -16.3, 0], 'block-D': [14.7, -12.8, 0], post: [8.4, -12.7, 0],
  'block-A': [-17.8, 0.3, Q], 'block-B': [-17.8, 11.1, Q], police: [-9.2, -4.6, 0], kitchen: [-0.9, -5, 0], depot: [14.8, -4.4, 0],
  workshop: [-8.7, 10.8, 0], clinic: [-0.8, 10.6, 0], hall: [5.7, 11.2, 0], farm: [14.6, 4.9, 0], fields: [14.6, 11.9, 0],
};
export const AREAS = {
  square: [-11.5, 1.2, 7, 6.2], queue: [-8.5, -1.9, 0.6, 1], gate: [2.4, -14.4, 8.8, -7.4], grate: [-12, -15.4, -10.6, -10.8], fields: [9.6, 9.4, 19.8, 14.9], plantyard: [-16.6, -7.2, -11, -5],
  'yard:A': [-14.8, -4.2, -12.9, 4.6], 'yard:B': [-14.9, 7.2, -13.1, 15.2], 'yard:C': [-10.2, -9.9, -1.6, -7.7], 'yard:D': [10.2, -9.9, 19.6, -7.9],
};
// Painted slabs and tracks on the ground: x, z, width, depth, colour.
export const GROUND = [[4.9, -8, 4.6, 16, 'road'], [-2.6, 2.6, 20, 6.6, 'paving'], [-13.6, 4.9, 2.6, 21, 'road'], [-3, 15, 21, 1.4, 'road'], [-6, -8.8, 11.4, 2.3, 'paving'], [14.6, -8.8, 11.6, 2.2, 'paving'], [-14, -6.1, 9, 2.4, 'road'], [8.2, 1.2, 4.4, 2.4, 'road'], [-11.3, -12.6, 2, 6, 'road']];
export const RAIL = { x: 4.9, from: -15.2, turn: -4.4, to: 9.4 }; // from the seal south, over the turning plate, east to the depot door
// Lines the machines followed, and the way people really walk.
export const GUIDES = [[[2.9, -14], [2.9, -2.6], [8.6, -2.6], [8.6, -1], [19.4, -1]], [[2.9, -8.2], [-10.4, -8.2], [-12.4, -6.1], [-19, -6.1]], [[2.9, 0.4], [2.9, 7.3], [-3.9, 7.3], [-12.4, 7.3]]];
export const PATHS = [[[-14, 1.5], [-5, 1.4], [-1.2, -0.9]], [[-13.9, 11], [-10.5, 5.6], [-3, 0.6]], [[-7, -8.6], [-4.6, -6.6], [-4.4, -1]], [[-3, 1.6], [6, 3.4], [10.2, 8.6]], [[4, 2], [9, -1.2], [11, -8.4]]];
// Street lamps: x, z, the direction they lean and throw their light, and whether they still work.
export const LAMPS = [[-6.3, 1.9, 0, -1, 1], [2.1, -8.6, 1, 0, 1], [1.9, 7, 0, -1, 1], [-12.2, 5.9, -1, 0, 1], [2.3, -13.2, 1, 0, 1], [9.7, -9.9, 0, 1, 0], [8.5, 7.9, -1, 0, 1], [-10.6, -6.9, -1, 0, 0], [-12.6, -8.4, -1, 0, 0], [10.2, -0.6, -1, 0, 0], [-12.6, 14.6, -1, 0, 0]];
// Heat pipes from the boiler house to every block, on posts. Points are x, y, z.
export const HEAT = [[[-13, 3.6, -9.9], [-11.6, 5.45, -9.9], [-1.4, 5.45, -9.9], [-0.2, 6.1, -9.9], [9.6, 6.1, -9.9], [10.4, 5.45, -9.9], [18.6, 5.45, -9.9]], [[-14.9, 3.5, -8.4], [-14.9, 5.45, -6.6], [-14.9, 5.45, 4.6], [-14.9, 5.45, 15]]];
export const HEAT_POSTS = [[-10.4, -9.9], [-1.4, -9.9], [2.1, -9.9], [9.6, -9.9], [19.3, -9.9], [-14.9, -5.4], [-14.9, 5.4], [-14.9, 15.3]];
// The bread queue: it starts at the hatch and bends back over the square.
export const QUEUE = [[0, -1.75], [-0.75, -0.95], [-1.9, -0.5], [-7.4, -0.5], [-8.1, 0.1], [-7.6, 0.75], [-1.5, 0.85], [-0.8, 1.4], [-1.4, 2], [-7, 2.1]];
export const LETTERS = [3.4, 4.3, Q], PUMP = [6.5, 1.4, Q], FEEDER = [13.35, 13.75, 2.9];
