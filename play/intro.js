import { newGame } from '../src/game.js';
import { makeGround } from './walk.js';
import { makeCrowd } from './crowd.js';
import { makeDay } from './day.js';
import { makeSigns } from './signs.js';
import { makeFaces } from './faces.js';
import { queueAt } from './spots.js';
import { SITES, LOADER } from '../art/layout.js';
// The story before a new month: three short paragraphs, each over the part of the real district it speaks of, and at the end somebody in the
// bread queue who looks up. Nothing goes on by itself: title.js calls next() when the player has read.
// The people are those of the month that is about to begin (same seed), but from a game of their own that is thrown away afterwards.
export const el = (tag, cls = '', ...kids) => { const e = document.createElement(tag); e.className = cls; e.append(...kids.flat(9).filter(k => k !== null && k !== undefined && k !== false)); return e; };

export function company(stage, seed) {
  const before = new Set(stage.scene.children), g = newGame(seed), people = g.told().people, crowd = makeCrowd(stage, people), sheet = makeFaces(stage.renderer, crowd.figs), parts = {}; let quiet = false;
  const day = makeDay({ stage, ground: makeGround(stage.buildings), crowd: { figs: crowd.figs, mesh: crowd.mesh, update: (l, dt) => quiet || crowd.update(l, dt) }, people }), signs = makeSigns({ stage, day });
  for (let i = 0; i < 4; i++) { const p = g.play(); parts[p.part] = p; }
  const run = dt => { const end = day.update(dt); signs.update(dt); return end; };
  return { day, crowd, signs, people, sheet,
    // Shows a part of the day as it looks after so many seconds.
    show(part, after = 0) { day.begin(parts[part], true); signs.begin(parts[part], true); quiet = true; for (let t = 0; t < after; t += 0.1) run(0.1); quiet = false; day.refresh(); run(0.05); },
    // When the part is over it goes on from where everybody stands, so a long look at the title never sees them jump.
    live(dt) { if (run(dt)) { day.begin(day.data); signs.begin(day.data); } },
    leave() { for (const o of [...stage.scene.children]) if (!before.has(o)) { stage.scene.remove(o); o.traverse(m => { m.geometry?.dispose(); m.skeleton?.dispose(); if (m.isInstancedMesh) m.dispose(); }); } stage.torch(null, 1); stage.shade(); } };
}

const [gx, gz] = SITES.gate, [kx, kz] = SITES.kitchen, at = (x, z, zoom) => ({ x, z, zoom });
// The words are section 7 of wiki page first-playtest. from and to: what the camera looks at; it drifts between them, very slowly, and back.
const PARTS = [
  { id: 'machines', from: at(LOADER[0] + 0.7, LOADER[1] + 0.7, 4.3), to: at(LOADER[0] - 0.2, LOADER[1] - 0.1, 4.7), text: ['Machines used to do our thinking.', 'They were better at it than we were, so we stopped checking.', 'Then they began to make mistakes.', 'Small ones, a few at a time.', 'By the time anybody noticed, nobody was left who knew how they worked.'] },
  { id: 'gate', from: at(gx - 1.6, gz + 1.9, 2.7), to: at(gx - 1, gz + 2.7, 2.95), text: ['This district was sealed.', 'Fifty people live behind the wall.', 'The Capital takes most of what they grow and sends fuel in return.', 'When the carts go out half empty, the lamps go dark.'] },
  { id: 'queue', from: at(-4.6, 1.4, 3.7), to: at(-4, 1, 4), text: ['You have been sent to run it for thirty days.', 'You decide how much they eat, where they work, and who is taken away.', 'They will talk about you.', 'They will remember what you did.'] },
  { id: 'you', from: at(-3.6, 1.9, 5.4), to: at(-3.4, 2, 6.1), line: 'Is that them? Up there?' },
];

// again: read once more from "How to play". It then ends with the third part.
export function intro({ stage, cast, root, onNext, still = false, again = false }) {
  const page = el('div', 'page'), S = stage.S, list = cast.day.people, { crowd, sheet } = cast, parts = again ? PARTS.slice(0, 3) : PARTS; root.append(page);
  let n = -1, t = 0, whole = 0, bubble = null;

  // Who stands there: the young man who will look up, near the front, and behind him grown people up to the end of the line.
  const free = list.filter(p => p.info.post !== 'police' && p.info.age > 5), young = free.find(p => p.info.sex === 'm' && p.info.age > 17 && p.info.age < 31) ?? free.find(p => p.info.age > 17), child = free.find(p => p !== young && p.info.age < 13), rest = free.filter(p => p !== young && p.info.age > 15), line = [...rest.splice(0, 4), child, young, ...rest].filter(Boolean).slice(0, 25);
  for (const p of list) { p.hidden = true; p.loaf = p.bucket = p.moving = p.wounded = p.sick = p.bearing = false; p.moved = 0; p.up = 0; p.look = null; p.path = []; }
  line.forEach((p, i) => { const q = queueAt(i * 0.84); Object.assign(p, { hidden: false, x: q.x + Math.sin(p.i * 5) * 0.06, z: q.z + Math.cos(p.i * 7) * 0.06, y: 0.05, ry: q.ry, doing: 'wait' }); }); if (line[0]) line[0].ry = Math.PI;
  const HOMES = [['block-A', 1], ['block-B', 4], ['block-A', 5], ['block-C', 0], ['block-C', 4], ['block-D', 2]], hatch = { x: kx + 0.9, y: 0.2, z: kz + 2.9 };
  for (const id in stage.buildings) if (stage.buildings[id].windows) { stage.setWindow(id, 0); if (id.startsWith('block')) { for (let i = 0; i < 6; i++) stage.setWindow(id, HOMES.some(([b, k]) => b === id && k === i) ? 1 : 0, i); stage.setWindow(id, 0.55, 'stairs'); } } stage.setWindow('police', 1); stage.setWindow('kitchen', 1);

  function next() { // false when there is no more
    const s = parts[++n]; t = 0; bubble?.remove(); bubble = null; if (!s) return false; const last = n === parts.length - 1, key = el('button', 'key on onward', el('span', '', !last ? 'Next' : again ? 'Back' : 'The first morning')); key.type = 'button'; key.onclick = e => { e.stopPropagation(); onNext(); };
    page.className = 'page'; page.dataset.part = s.id; page.replaceChildren(el('div', 'text', s.text ? el('p', '', s.text.map((x, i) => { const e = el('span', '', x + ' '); e.style.animationDelay = `${0.15 + i * 0.16}s`; return e; })) : null, el('div', 'turn', key, el('span', 'pips', parts.map((_, i) => el('i', i <= n ? 'on' : ''))))));
    for (const p of line) { p.look = null; p.hidden = n < 2; } void page.offsetWidth; page.classList.add('cut'); return true;
  }
  // He looks up first, and then he says it.
  function lookUp(dt) {
    if (t < 0.9) return; young.doing = 'stand'; young.look = { x: young.x + 20, z: young.z + 20 }; const off = Math.atan2(Math.sin(Math.PI / 4 - young.ry), Math.cos(Math.PI / 4 - young.ry)); if (Math.abs(off) > 0.5) young.ry += (off - Math.sign(off) * 0.5) * (1 - Math.exp(-dt * 5));
    if (t > 1.7 && !bubble) { const f = el('i', 'face'); f.style.cssText = `--faces:url(${sheet.url});--i:${sheet.at.get(young.id)};--n:${sheet.n};--px:56px;--ground:#39444a`; bubble = el('div', 'say', f, el('span', '', PARTS[3].line)); root.append(bubble); }
  }
  next();
  return { next, get shot() { return parts[n]?.id; }, get since() { return t; },
    frame(dt) {
      t += dt; whole += dt; const s = parts[n]; if (!s) return; for (const p of line) p.t += dt; if (s.id === 'you') lookUp(dt); crowd.update(list, dt); cast.signs.update(dt); stage.torch(hatch, dt); stage.setTime(Math.min(1766, 1700 + whole * 0.3));
      // What is spoken of stands above the text, so the camera looks at a place further down.
      const k = still ? 0 : 0.5 - 0.5 * Math.cos(t * 2 * Math.PI / 80), zoom = s.from.zoom * (s.to.zoom / s.from.zoom) ** k, [w, h] = stage.size(), wide = 95 / zoom * Math.max(1, w / h / 1.78), down = (s.text ? page.firstChild.offsetHeight * 0.46 : 0) * wide / w / Math.sin(Math.atan(Math.SQRT1_2)) * Math.SQRT1_2;
      stage.focus(s.from.x + (s.to.x - s.from.x) * k + down, s.from.z + (s.to.z - s.from.z) * k + down, zoom); if (s.id === 'machines') stage.spot(LOADER[0] + Math.sin(whole * 0.11) * 0.8, LOADER[1] + Math.cos(whole * 0.083) * 0.8, 0.85); else stage.spot(6 + Math.sin(whole * 0.11) * 7, 7 + Math.cos(whole * 0.083) * 6, 0.85);
      if (bubble) { const [x, y] = stage.project(young.x, young.y + crowd.figs[young.i].height + 0.15, young.z), half = bubble.offsetWidth / 2; bubble.style.transform = `translate(${Math.round(Math.max(half + 16, Math.min(w - half - 16, x)))}px, ${Math.round(y)}px) translate(-50%, -100%)`; }
    },
    stop() { bubble?.remove(); page.remove(); } };
}
