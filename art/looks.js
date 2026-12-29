// Every colour, light and material of the three looks. Buildings and people only use the role names below.
const same = (keys, v) => Object.fromEntries(keys.split(' ').map(k => [k, v]));

export const LOOKS = {
  // Blue hour. Cold concrete after sunset, and light only where the plant still reaches.
  dusk: {
    id: 'dusk', accent: '#ffd27a', surface: 'matte', shade: 0.68, vary: 0.05, edges: null, exposure: 1.12, shadow: true,
    sky: ['#8fb0d8', '#39404a', 2.15], sun: ['#a9c4ee', 1.65], lamp: ['#ffab52', 15], cool: ['#cfe6ff', 11], pools: 0.55,
    c: { earth: '#232c34', earth2: '#1a2229', ground: '#4c5a65', paving: '#596873', road: '#3b4751', line: '#c9b98d', line2: '#4c5a65', frost: '#8fa3b3',
      wall: '#71818c', wallDark: '#4d5b66', cap: '#1b2329', innerWarm: '#a68d6d', innerGreen: '#73897a', innerBlue: '#647c92', innerWhite: '#b4c0c4', innerGrey: '#7c868c',
      floorHome: '#7d6650', floorWork: '#5d666c', floorClean: '#8fa0a4', floorTile: '#87796a', perimeter: '#5f6f7b', seal: '#8a969c', sealDark: '#424d56',
      wood: '#946f49', woodDark: '#604732', metal: '#8d9ba4', metalDark: '#485660', machine: '#4f7d74', machine2: '#a9573a', rust: '#96553a', copper: '#b9764a', brick: '#8f5142',
      white: '#dde3e2', paper: '#f4ecd2', tape: '#e8c65a', soil: '#4a382c', leaf: '#6f9a58', leaf2: '#94b562', dead: '#7b7468', red: '#b8473a', blue: '#3f6d96', yellow: '#d9a63d', black: '#22282d',
      sack: '#a59372', bread: '#c98d4c', crate: '#a07d52', drum: '#3f6b75', glass: '#a8c8d4', cross: '#5fa984', smoke: '#93a3b1', trim: '#8d9ba4', window: '#ffbf66', windowOff: '#27323c', roof: '#3f4c58', roof2: '#6b4a45', roof3: '#4b6660', snow: '#b9c9d6',
      flame: '#ffb04a', lampOn: '#ffd592', lampCool: '#e2f1ff', grow: '#f3e6b4', alarm: '#ff6a42', police: '#6fb4ff', lampOff: '#39434b',
      skin1: '#dcae8c', skin2: '#c18f6a', skin3: '#efc9ab', hairGrey: '#b9bcbc', hairDark: '#3a2d28', hairFair: '#c39a5a', hairRed: '#99502f',
      coatNavy: '#34506e', coatOlive: '#74764a', coatBrown: '#7c5b42', coatGrey: '#77838b', shirt: '#dfe0d6', uniform: '#2f4d70', coverall: '#c4793a', coverallBlue: '#4a7b98', apron: '#e9e6da', trousers: '#39434d', trousers2: '#57483d', shawl: '#a8483c', childRed: '#c9543f', childYellow: '#dfae45', boots: '#262b2f', scarf: '#c7a03f' },
  },

  // The office's model. White card and ink, and only the people have colour.
  paper: {
    id: 'paper', accent: '#d8341f', surface: 'card', shade: 0.93, vary: 0.0, edges: '#3a4046', exposure: 1, shadow: true,
    sky: ['#ffffff', '#d9dcdc', 2.3], sun: ['#fff8ec', 1.75], lamp: null, cool: null, pools: 0,
    c: { ...same('earth earth2', '#b89b74'), ground: '#e6e6e0', paving: '#efefea', road: '#d3d5d1', line: '#8d9391', line2: '#d9dad5', frost: '#f6f7f5',
      ...same('wall wallDark perimeter innerWarm innerGreen innerBlue innerWhite innerGrey', '#fafaf6'), cap: '#50575c', ...same('floorHome floorWork floorClean floorTile', '#e9e9e3'), seal: '#dfe1de', sealDark: '#b8bdbb',
      ...same('wood metal machine machine2 brick crate copper rust', '#f1f0ea'), ...same('woodDark metalDark drum', '#ced1cd'), white: '#ffffff', paper: '#ffffff', tape: '#f0c53a', soil: '#cfcbc0', leaf: '#dfe6da', leaf2: '#e9eee4', dead: '#bdbab0', red: '#efeee8', blue: '#dfe2e0', yellow: '#efeee8', black: '#565c60',
      sack: '#e4e0d3', bread: '#e6dcc4', glass: '#dbe5e6', cross: '#a9b1ae', smoke: '#ffffff', trim: '#d9dbd8', window: '#fff3c4', windowOff: '#7d868b', ...same('roof roof2 roof3', '#f4f3ee'), snow: '#ffffff',
      ...same('flame lampOn lampCool grow police', '#ffffff'), alarm: '#d8341f', lampOff: '#7a8185',
      skin1: '#e0ae88', skin2: '#bf8a62', skin3: '#efc6a4', hairGrey: '#a9adad', hairDark: '#2f2826', hairFair: '#c4954e', hairRed: '#a04e29',
      coatNavy: '#26497e', coatOlive: '#6e7a34', coatBrown: '#8a5a37', coatGrey: '#6f7d88', shirt: '#7db4c9', uniform: '#1f3f78', coverall: '#e0772b', coverallBlue: '#2f86b0', apron: '#f4d98a', trousers: '#333c47', trousers2: '#5d4a3b', shawl: '#c23a2b', childRed: '#d8402b', childYellow: '#eeb02d', boots: '#23272a', scarf: '#d59b1f' },
  },

  // Late sun. Painted tin in strong flat colours, warm and a little too cheerful.
  poster: {
    id: 'poster', accent: '#fff4dc', surface: 'tin', shade: 0.86, vary: 0.02, edges: null, exposure: 1.02, shadow: true,
    sky: ['#ffe9c9', '#8c6a86', 1.7], sun: ['#ffd9a0', 2.9], lamp: ['#ffd070', 5], cool: ['#ffffff', 3], pools: 0,
    c: { earth: '#7a3b3a', earth2: '#5d2c35', ground: '#e0ad68', paving: '#eabf80', road: '#c98c55', line: '#fff0cb', line2: '#dba865', frost: '#f3d39c',
      wall: '#f1dcb2', wallDark: '#d8b682', cap: '#5d2c35', innerWarm: '#e98d5b', innerGreen: '#5aa58c', innerBlue: '#4b93a8', innerWhite: '#f7ecd3', innerGrey: '#d6b98d',
      floorHome: '#c77a4c', floorWork: '#b7986f', floorClean: '#e6dcc0', floorTile: '#d9b47c', perimeter: '#2f7f86', seal: '#e7583c', sealDark: '#9c3030',
      wood: '#b56d3c', woodDark: '#7c4230', metal: '#8fb2ad', metalDark: '#3d5f68', machine: '#2a8f8a', machine2: '#dd4f35', rust: '#b4552f', copper: '#dc8443', brick: '#c44b34',
      white: '#fff4dc', paper: '#fff8e2', tape: '#ffd04a', soil: '#6d3d30', leaf: '#5d9c4a', leaf2: '#9dbd45', dead: '#a58a62', red: '#dd4330', blue: '#24708e', yellow: '#f2b233', black: '#3b2530',
      sack: '#dbb983', bread: '#d48b3e', crate: '#d9964f', drum: '#1f6f7a', glass: '#a9dcd3', cross: '#2a9472', smoke: '#fff1d6', trim: '#fff1cf', window: '#ffe08a', windowOff: '#4a5b6a', roof: '#b23f36', roof2: '#23707e', roof3: '#e29a3a', snow: '#f7dfae',
      flame: '#ffc34d', lampOn: '#fff0b8', lampCool: '#ffffff', grow: '#fff6c4', alarm: '#ff4a2a', police: '#4fc0e8', lampOff: '#74545a',
      skin1: '#e6a97d', skin2: '#bd7c52', skin3: '#f4c9a2', hairGrey: '#d6cfc4', hairDark: '#3a2329', hairFair: '#dfa347', hairRed: '#a8432a',
      coatNavy: '#234a78', coatOlive: '#6f7d2f', coatBrown: '#8a4a34', coatGrey: '#7c8590', shirt: '#fff6e4', uniform: '#1c4675', coverall: '#ef7b2a', coverallBlue: '#2182a6', apron: '#fff4dc', trousers: '#3c3a4e', trousers2: '#6b3f38', shawl: '#d13b36', childRed: '#e2442f', childYellow: '#f7bd2f', boots: '#33222b', scarf: '#f0b02c' },
  },
};
