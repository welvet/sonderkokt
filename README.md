# Sönderkokt

You run a sealed district of fifty people. The machines that once kept it going have rotted, and nobody is left who understands them.

A month in the life of the district, in the browser. Nobody tells you the rules. People talk, though.

![The district at night](play/shots/district-night.png)

Early and unfinished.

## Play

Needs [Node.js](https://nodejs.org) 22.

```
npm install
node play/serve.mjs
```

Then open http://127.0.0.1:4330.

To make one HTML file that runs without a server, in `build/`:

```
node tools/build.js
```

## Inside

- `src/` the simulation: people, bonds, secrets and several hundred small rules, one idea per file. Same seed and same orders, same month.
- `art/`, `play/` the district on screen, built in code with [Three.js](https://threejs.org) (MIT).
- `wiki/` how it is designed. It gives away some of the rules.
- `npm test` runs the tests.

Font: [VT323](https://fonts.google.com/specimen/VT323) by Peter Hull, SIL Open Font License, see `art/fonts/`.
