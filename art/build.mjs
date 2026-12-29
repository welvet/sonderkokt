// Puts each page into one HTML file with everything inside. node art/build.mjs <output folder> [page] [look]
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
const read = f => readFileSync(new URL(f, import.meta.url), 'utf8'), out = process.argv[2]; if (!out) throw new Error('Give an output folder.'); mkdirSync(out, { recursive: true });
const plain = f => read(f).replace(/^import .*$/gm, '').replace(/^export \{.*\};?$/gm, '').replace(/^export (default )?/gm, '');
const shared = ['looks.js', 'kit.js', 'people.js', 'buildings.js', 'district.js', 'view.js', 'concept.js'], pages = { main: ['Main screen', ['ui.js']], buildings: ['Buildings', []], people: ['People', []] };
for (const [page, [title, extra]] of Object.entries(pages)) for (const look of ['dusk', 'paper', 'poster']) { if (process.argv[3] && process.argv[3] !== page || process.argv[4] && process.argv[4] !== look) continue;
  const code = [...shared, ...extra, `pages/${page}.js`].map(plain).join('\n'), names = {}; for (const [, n] of code.matchAll(/^(?:const|let|class|function) (\w+)/gm)) if (names[n]++) throw new Error('Two modules both define ' + n); else names[n] = 1;
  const css = read('styles/base.css') + read(`styles/${look}.css`) + (page === 'main' ? '' : read('styles/show.css'));
  writeFileSync(`${out}/${page}-${look}.html`, `<!DOCTYPE html>\n<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>${title}</title>\n<style>${css}</style></head>\n<body class="${look}"><div id="scene"></div><div id="ui"></div>\n<script>${read('vendor/three.min.js')}</script>\n<script>(() => { 'use strict'; const THREE = globalThis.THREE, LOOK = '${look}';\n${code}\n})();</script></body></html>\n`); }
