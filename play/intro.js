import { newGame } from '../src/game.js';
import { makeGround } from './walk.js';
import { makeCrowd } from './crowd.js';
import { makeDay } from './day.js';
import { makeSigns } from './signs.js';
import { makeFaces } from './faces.js';
import { queueAt } from './spots.js';
import { SITES, LOADER, RAIL } from '../art/layout.js';
// The minute before a new month: the bread queue before it gets light, and what they say about whoever has been sent to run the district.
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

const [gx, gz] = SITES.gate, [kx, kz] = SITES.kitchen, [px, pz] = SITES.power, [dx, dz] = SITES.depot, at = (x, z, zoom) => ({ x, z, zoom });
// The words are "Intro, version A" on wiki page opening-words. over: the speaker is in the picture and the line hangs over the head; else it
// lies at the lower edge, as something overheard. The picture of the boiler house has no line, only the name.
const SHOTS = [
  { sec: 4, id: 'gate', from: at(gx - 0.6, gz + 0.6, 3.1), to: at(gx - 0.4, gz + 2, 3.3) },
  { sec: 5, id: 'down', from: null, to: at(-3.6, 1.6, 3.6), who: 'woman', text: "They've sent somebody new to run the district." },
  { sec: 5, id: 'close', from: at(-4.6, 2.2, 5.9), to: at(-3.8, 2, 6.4), who: 'young', text: 'For thirty days. Same as the last one.', over: true },
  { sec: 6, id: 'loader', from: at(LOADER[0] + 2.4, LOADER[1] + 1.2, 4.2), to: at(LOADER[0] + 0.3, LOADER[1] - 0.4, 4.9), who: 'old', text: 'Machines did the thinking here. We only had to sign.' },
  { sec: 6, id: 'belt', from: at(dx + 5.2, dz + 5.4, 6), to: at(dx + 3, dz + 4.6, 5.4), who: 'old', text: 'They went wrong a little at a time. We kept signing.' },
  { sec: 5.5, id: 'boiler', from: at(px + 1.4, pz + 1, 2.9), to: at(px + 0.8, pz + 0.4, 3.3), name: true },
  { sec: 6, id: 'carts', from: at(RAIL.x + 0.6, gz + 12, 4), to: at(RAIL.x + 0.2, gz + 8, 4.5), who: 'young', text: "Now it's full carts for the Capital, or no fuel." },
  { sec: 5.5, id: 'homes', from: at(-25, 13.4, 2.9), to: at(-24.8, 11.2, 3.1), who: 'child', text: 'Who decides how much bread we get?' },
  { sec: 5, id: 'hatch', from: at(-3.4, 1, 5.1), to: at(-2.6, 0.7, 5.6), who: 'woman', text: 'The new one does. For all fifty of us.', over: true },
  { sec: 7, id: 'you', from: at(-4, 1.4, 5), to: at(-4, 1.7, 5.9), who: 'young', text: 'Is that them? Up there?', over: true },
];
export const LASTS = SHOTS.reduce((a, s) => a + s.sec, 0);

export function intro({ stage, cast, root, name, still = false }) {
  const reel = el('div', 'reel', el('i', 'top'), el('i', 'low')), S = stage.S, list = cast.day.people, { crowd, sheet } = cast; root.append(reel);
  let n = -1, t = 0, whole = 0, a = null, b = null, bubble = null, title = null; const mix = (p, q, f) => p + (q - p) * f, soft = f => f * f * (3 - 2 * f);

  // Who stands there: four who talk, near each other, and behind them grown people up to the end of the line.
  const free = list.filter(p => p.info.post !== 'police' && p.info.age > 5), used = new Set(), find = (...tests) => { for (const f of [...tests, () => true]) { const p = free.find(q => !used.has(q) && f(q.info)); if (p) { used.add(p); return p; } } };
  const who = { woman: find(i => i.sex === 'f' && i.age > 30 && i.age < 56, i => i.sex === 'f' && i.age > 20), old: find(i => i.sex === 'm' && i.age > 63, i => i.sex === 'm' && i.age > 50), young: find(i => i.sex === 'm' && i.age > 17 && i.age < 31, i => i.sex === 'm' && i.age < 40 && i.age > 17), child: find(i => i.age > 6 && i.age < 13, i => i.age < 17) };
  const rest = free.filter(p => !used.has(p) && p.info.age > 15), line = [rest.shift(), rest.shift(), rest.shift(), who.woman, who.child, who.young, who.old, ...rest].filter(Boolean).slice(0, 25);
  for (const p of list) { p.hidden = true; p.loaf = p.bucket = p.moving = p.wounded = p.sick = p.bearing = false; p.moved = 0; p.up = 0; p.look = null; p.path = []; }
  line.forEach((p, i) => { const q = queueAt(i * 0.84); Object.assign(p, { hidden: false, x: q.x + Math.sin(p.i * 5) * 0.06, z: q.z + Math.cos(p.i * 7) * 0.06, y: 0.05, ry: q.ry, doing: 'wait' }); }); if (line[0]) line[0].ry = Math.PI;
  for (const id in stage.buildings) if (stage.buildings[id].windows) { stage.setWindow(id, 0); if (id.startsWith('block')) { for (let i = 0; i < 6; i++) stage.setWindow(id, 0, i); stage.setWindow(id, 0.55, 'stairs'); } } stage.setWindow('police', 1);

  const faceOf = p => { const f = el('i', 'face'); f.style.cssText = `--faces:url(${sheet.url});--i:${sheet.at.get(p.id)};--n:${sheet.n};--px:56px;--ground:#39444a`; return f; };
  function next() {
    const s = SHOTS[++n]; t = 0; bubble?.remove(); bubble = null; if (!s) return false; if (s.from && n) { reel.classList.remove('cut'); void reel.offsetWidth; reel.classList.add('cut'); }
    a = s.from ?? at(S.at.x, S.at.z, S.zoom); b = s.to; title?.remove(); title = null; if (s.name) { title = el('h1', 'big', name); root.append(title); }
    for (const p of line) { p.doing = 'wait'; p.look = null; } return true;
  }
  // The line comes a moment after the picture. Over a head, or at the lower edge.
  function speak(s) { const p = who[s.who]; if (!p) return; bubble = el('div', 'say' + (s.over ? '' : ' far'), faceOf(p), el('span', '', s.text)); root.append(bubble); p.doing = 'talk'; if (s.over) for (const q of line) if (q !== p && Math.hypot(q.x - p.x, q.z - p.z) < 2.6) q.look = { x: p.x, z: p.z }; }
  const HOMES = [['block-A', 1], ['block-B', 4], ['block-A', 5], ['block-B', 0], ['block-A', 3], ['block-B', 2]], hatch = { x: kx + 0.9, y: 0.2, z: kz + 2.9 };
  function scene(s, dt) {
    if (s.id === 'homes') HOMES.forEach(([id, i], k) => t > 0.8 + k * 0.62 && stage.setWindow(id, 1, i));
    const light = s.id === 'hatch' ? Math.min(1, Math.max(0, (t - 1.2) / 0.5)) : s.id === 'you' ? 1 : 0; stage.setWindow('kitchen', Math.round(light * 4) / 4); stage.torch(light > 0.4 ? hatch : null, dt);
    // One head after another, from the one who asked, up to whoever is watching.
    if (s.id === 'you') { const from = line.indexOf(who.young); line.forEach((p, i) => { if (t < 1.5 + Math.abs(i - from) * 0.17 + (p.i * 0.37 % 1) * 0.25) return; p.doing = 'stand'; p.look = { x: p.x + 20, z: p.z + 20 }; const off = Math.atan2(Math.sin(Math.PI / 4 - p.ry), Math.cos(Math.PI / 4 - p.ry)); if (Math.abs(off) > 0.8) p.ry += (off - Math.sign(off) * 0.8) * (1 - Math.exp(-dt * 6)); }); }
  }
  next();
  return { get shot() { return SHOTS[n]?.id; }, get time() { return whole; },
    frame(dt) { // seconds that really passed. False when it is over.
      t += dt; whole += dt; if (t >= SHOTS[n].sec && !next()) return false; const s = SHOTS[n], f = Math.min(1, t / s.sec), k = still ? 1 : s.from ? f : soft(f);
      if (s.text && !bubble && t > (n < 2 ? 0.2 : 0.35)) speak(s); const small = Math.min(0.1, dt); for (const p of line) p.t += small; scene(s, small); crowd.update(list, small); cast.signs.update(small);
      stage.setTime(1700 + whole); stage.focus(mix(a.x, b.x, k), mix(a.z, b.z, k), a.zoom * (b.zoom / a.zoom) ** k);
      // The searchlight passes over the gate first, and over the queue later.
      const swing = s.id === 'gate' ? [gx - 7 + f * 12, gz + 6.5] : s.id === 'down' ? [gx + 5 - f * 17, gz + 6.5 + f * 21] : [6 + Math.sin(whole * 0.3) * 7, 8 + Math.cos(whole * 0.23) * 5]; stage.spot(swing[0], swing[1], 0.85); return true;
    },
    // After the picture is drawn: the line follows its speaker.
    after() { if (!bubble || bubble.classList.contains('far')) return; const s = SHOTS[n], p = who[s.who], [w] = stage.size(), [x, y] = stage.project(p.x, p.y + crowd.figs[p.i].height + 0.15, p.z), half = bubble.offsetWidth / 2; bubble.style.transform = `translate(${Math.round(Math.max(half + 16, Math.min(w - half - 16, x)))}px, ${Math.round(y)}px) translate(-50%, -100%)`; },
    stop() { bubble?.remove(); title?.remove(); reel.remove(); } };
}
