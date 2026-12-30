// Every colour and every light in one place. Buildings and people only use the role names in c.
// The rule of this look: steel, soot and wet concrete. Warm light is rare and small. One sharp colour, signal, belongs to the office: seal, police, urgent orders.
export const LOOK = {
  id: 'soot', accent: '#e9e2cc', shade: 0.55, vary: 0.09, lamp: ['#f0b478', 1.3], cool: ['#a9c6d6', 1.15],
  c: { signal: '#d2402b', signalDark: '#6e2a22', signalLight: '#ff5a3c',
    earth: '#14191d', earth2: '#0c1013', ground: '#535e63', paving: '#626d71', road: '#465055', seam: '#333b3f', line: '#8e8a74', track: '#6f7a7c', path: '#5a6468', drain: '#171c1f',
    wall: '#667277', wallDark: '#414c51', wallPale: '#737c7c', patch: '#6c706a', rib: '#465156', cap: '#4c585e', plate: '#566266', plateDark: '#333d42', perimeter: '#4c585e', seal: '#7d8a8f', sealDark: '#39444a',
    innerWarm: '#6f6a5e', innerGreen: '#5a6a62', innerBlue: '#56646d', innerWhite: '#8b9490', innerGrey: '#60696c', floorHome: '#4f4a42', floorWork: '#454d50', floorClean: '#69736f', floorTile: '#59564e',
    wood: '#6e6151', woodDark: '#443d35', metal: '#7f8b8f', metalDark: '#3a454a', machine: '#4b615e', machine2: '#6b564a', rust: '#744b38', copper: '#7f6047', brick: '#574b47', lag: '#7b7c72',
    white: '#a9aea6', linen: '#d9d6c8', paper: '#d8d0b4', tape: '#b59d55', soil: '#2f2925', leaf: '#55704a', leaf2: '#728553', dead: '#57544c', yellow: '#a98c48', black: '#14181b', coal: '#1b1d1f',
    sack: '#7d735f', bread: '#a5794a', crate: '#75695a', drum: '#435257', glass: '#7f9ba0', smoke: '#59666d', trim: '#4a555a', window: '#f0a852', windowCool: '#9fb9c4', windowOff: '#151c21', edge: '#a9bcc6', roof: '#2b353b', roof2: '#2f373a', roof3: '#2c3838', wet: '#6d7a80',
    flame: '#ff9a3c', lampOn: '#ffc77c', lampCool: '#c4dde8', grow: '#d6e2c0', lampOff: '#262e33',
    skin1: '#b58f76', skin2: '#8c6a53', skin3: '#c7a68e', hairGrey: '#8f918d', hairDark: '#272321', hairFair: '#86714f', hairRed: '#6b4230',
    coatNavy: '#4a5a69', coatOlive: '#686b50', coatBrown: '#6f5d4d', coatGrey: '#747c7f', coatBone: '#97917f', shawl: '#7b5a50', scarf: '#8d8055', shirt: '#a6a89c', uniform: '#3a464e', coverall: '#76644a', coverallBlue: '#566d78', medic: '#a3aca6', apron: '#8d8a7a', leather: '#4b3f35', trousers: '#353d42', trousers2: '#463f38', childA: '#8c6f52', childB: '#a08c4c', childC: '#5f7a80', boots: '#1d2123', glove: '#393a38' },
};
// The light of one day, by the clock in minutes. Between two entries everything is mixed. sky and ground light the shadows;
// sun is colour, strength, direction (0 from the south, positive from the east) and height; fog is what the edges and the wall fade into; lamps 0 to 1.
export const LIGHT = [
  { t: 330, sky: '#8fb0c8', ground: '#1f2932', fill: 1.15, sun: ['#a9cbe4', 2.2, 1.15, 0.55], fog: '#131d25', lamps: 0.7 },
  { t: 365, sky: '#a9c0ce', ground: '#2a3640', fill: 1.4, sun: ['#c9dce6', 2.9, 1.1, 0.55], fog: '#24323b', lamps: 0.3 },
  { t: 410, sky: '#a9bac4', ground: '#2f3940', fill: 1.4, sun: ['#e2d9cc', 3.1, 1.1, 0.6], fog: '#2f3d45', lamps: 0.04 },
  { t: 480, sky: '#8fa1ae', ground: '#2c3338', fill: 1.25, sun: ['#d6dfe1', 2.9, 0.95, 0.68], fog: '#303c43', lamps: 0 },
  { t: 720, sky: '#8b9ca6', ground: '#2f3539', fill: 1.25, sun: ['#dde5e4', 3.2, 0.4, 0.85], fog: '#35424a', lamps: 0 },
  { t: 900, sky: '#8f9eab', ground: '#30363a', fill: 1.3, sun: ['#dccfb8', 3.0, -0.6, 0.6], fog: '#2d383f', lamps: 0 },
  { t: 965, sky: '#7690ab', ground: '#222a32', fill: 1.15, sun: ['#a9bed4', 2.1, -0.8, 0.6], fog: '#151e26', lamps: 0.85 },
  { t: 1000, sky: '#6b88a6', ground: '#1e2730', fill: 1.12, sun: ['#9ab8d4', 1.95, -0.6, 0.65], fog: '#111a22', lamps: 1.05 },
  { t: 1110, sky: '#6283a4', ground: '#1b232c', fill: 1.05, sun: ['#8fb2d2', 1.8, -0.3, 0.7], fog: '#0e161e', lamps: 1.05 },
  { t: 1230, sky: '#4f6b88', ground: '#141a21', fill: 0.9, sun: ['#84a9cb', 1.5, 0.35, 0.74], fog: '#0a1017', lamps: 1 },
  { t: 1320, sky: '#4e6a87', ground: '#13191f', fill: 0.89, sun: ['#80a5c9', 1.48, 0.85, 0.68], fog: '#090f16', lamps: 1 },
  { t: 1716, sky: '#4c6886', ground: '#12181f', fill: 0.88, sun: ['#7c9fc4', 1.45, 1.12, 0.57], fog: '#080d13', lamps: 1 },
];
LIGHT.push({ ...LIGHT[0], t: LIGHT[0].t + 1440 }); // a night ends in the light the morning starts with
