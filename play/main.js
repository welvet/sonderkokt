import { newGame, restore } from '../src/game.js';
import { createStage } from './stage.js'; import { makeGround } from './walk.js'; import { makeCrowd } from './crowd.js'; import { makeDay, LENGTH, CLOCK } from './day.js'; import { makeUi } from './ui.js';
import { BLOCKS, PARTS } from '../src/map.js'; import { AREAS, SITES } from '../art/layout.js'; import { buildingOf } from './spots.js'; import { makeKeep } from './keep.js';
// Ties the parts together: the game says what happens, day.js shows it, ui.js talks to the player. Only orders and answers go back.
// Address options: ?seed=7 a certain run, ?day=12 start there, ?watch no slips to read, ?clean no interface.
const Qs = new URLSearchParams(location.search), $ = id => document.getElementById(id), watch = Qs.has('watch') || Qs.has('clean'); if (Qs.has('clean')) document.body.classList.add('clean');
const keep = makeKeep({ off: Qs.has('seed'), onLost: () => ui.plate('Open elsewhere', ['This run has been opened in another window. This one has stopped.'], []) }), start = () => newGame(Qs.get('seed') ?? Math.random().toString(36).slice(2, 8));
let g = null, back = keep.load(), changed = false; if (back?.game) try { g = restore(back.game); } catch { keep.aside(back); back = null; changed = true; } g ??= start();
for (let i = 0; i < (+Qs.get('day') - 1) * 5; i++) g.play();
const stage = createStage($('stage')), ground = makeGround(stage.buildings), C = { quiet: false, urgent: null, says: [], due: [], clock: 0, over: null, totals: { ...back?.totals } }; let crowd, day, people;
const ui = makeUi($('ui'), $('map'), { order: o => { const r = g.order(o); if (r.ok) keep.act(['order', o]); tell(); return r; }, can: o => g.can(o), cancel: id => { const i = g.told().orders.findIndex(o => o.id === id); if (g.cancel(id).ok) keep.act(['cancel', i]); tell(); }, pick, building, orders(v) { ui.orders = v; if (v) ui.picked = null; ui.why = ''; ui.drawSide(); } });
const tell = () => ui.told(g.told());
function pick(id) { ui.picked = id; ui.why = ''; if (id !== null) ui.orders = false; ui.drawSide(); const p = day.by.get(id); if (p?.in && p.in !== stage.S.open && p.in !== 'farm') building(p.in, false); if (p?.stay) near(p.x, p.z); }
function building(id, toggle = true) { if (toggle && id === stage.S.open) id = null; stage.open(id); ui.place = id ? { id, name: stage.buildings[id].name } : null; day.refresh(); ui.drawSide(); }
const near = (x, z) => { const [w, h] = stage.size(), [px, py] = stage.project(x, 0, z); if (px < Math.min(260, w * 0.2) || py < 120 || px > w - Math.min(330, w * 0.25) || py > h - 160) glide = { x, z }; }; let glide = null;
const placeAt = p => { const b = p.startsWith('stairs') ? 'block-' + p.slice(7) : buildingOf(p); if (b) return SITES[b]; const a = AREAS[p] || AREAS.square; return [(a[0] + a[2]) / 2, (a[1] + a[3]) / 2]; };

// --- The day ---
function next(first, saved) {
  if (g.told().day > 1) ui.learned(); if (C.over) return; const base = g.save(), t0 = g.told(), before = t0.reports, part = g.play(); if (!part) return finish();
  if (saved) { for (const [type, a, b] of saved.acts) if (type === 'order') g.order(a); else if (type === 'cancel') g.cancel(g.told().orders[a]?.id); else g.answer(a, b); keep.resume(saved); } else keep.begin(base);
  tell(); part.crowd = part.part === 'evening' && (part.over?.kind === 'stormed' || g.told().warnings.some(x => x.kind === 'stormed')); day.begin(part, first); C.clock = 0; C.due = []; if (C.urgent && (part.part === C.urgent.until || !g.told().urgent.some(u => u.id === C.urgent.id))) { C.urgent = null; ui.urgent(null); }
  const at = (t, fn) => C.due.push({ t, fn }), L = day.length;
  const lines = part.lines.filter(l => l.text).slice(0, 14); lines.forEach((l, i) => at(L * (0.16 + 0.7 * (i + 0.5) / lines.length), () => speak(l))); part.reports.forEach((r, i) => at(L * (0.45 + 0.4 * i / part.reports.length), () => ui.report(r, () => r.person !== null ? pick(r.person) : r.place && go(r.place))));
  for (const u of part.urgent) at(L * 0.14, () => ask(u)); const old = g.told().urgent.find(u => !u.answer && !part.urgent.some(x => x.id === u.id)); if (old && !C.urgent) ask(old); C.over = part.over; if (part.part === 'morning' && !saved?.t) { if (watch || part.day === 1) ui.dawn(`Day ${part.day}`); else ui.slip(part.day, before.filter(r => r.day === part.day - 1 && !['morning', 'work'].includes(r.part) || r.day === part.day - 1).slice(-5), t0.warnings, () => {}); }
  if (saved?.t) { C.quiet = true; run(Math.min(saved.t, day.length - 0.1)); C.quiet = false; C.says.slice().forEach(drop); } // the same moment as when the page was closed
}
// Lets the district live for so many seconds. Returns true when this part of the day is over.
function run(sec) { for (let left = sec; left > 1e-5;) { const s = Math.min(left, 0.05); left -= s; C.clock += s; for (const d of C.due.slice()) if (d.t <= C.clock) { C.due.splice(C.due.indexOf(d), 1); d.fn(); } if (day.update(s)) return true; } return false; }
// Between two days nothing moves until the player says so.
function between() { keep.between(g.save(), 'between'); ui.plate(`Day ${day.day} is over`, ['Everything is saved.'], [['Save and exit', () => { keep.between(g.save(), 'exit'); away(); }], ['Keep playing', () => { ui.plate(null); next(); }]]); }
function away() { ui.plate('S\u00f6nderkokt', [`The run is saved. Day ${g.told().day} is over.`, 'You can close this window.'], [['Continue', () => { ui.plate(null); next(!day.data); }]], true); }
const go = (place, who) => { const p = who !== undefined ? day.by.get(who) : null, [x, z] = placeAt(place); glide = p?.stay && !p.hidden ? { x: p.x, z: p.z } : { x, z }; if (stage.S.zoom < stage.S.home * 1.2) glide.k = stage.S.home * 1.4; let at = [glide.x, 1, glide.z], own = null; if (place.startsWith('home')) { const d = day.spots.door(+place.slice(5)); at = [d.knock.x, d.knock.y + 1, d.knock.z]; own = d.id; Object.assign(glide, { x: d.knock.x, z: d.knock.z }); } const b = stage.hides(...at, own); if (b && b !== 'farm') building(b, false); };
// An urgent choice runs against the clock, from now to the start of the part in which it is too late.
const remaining = until => { let t = day.length - day.t, i = PARTS.indexOf(day.part); while (PARTS[i = (i + 1) % 5] !== until) t += LENGTH[PARTS[i]]; return t; };
function ask(u) { if (C.urgent || g.told().urgent.find(x => x.id === u.id)?.answer) return; const total = keep.data?.totals[u.id] ?? C.totals[u.id] ?? remaining(u.until); if (C.totals[u.id] === undefined) { C.totals[u.id] = total; keep.total(u.id, total); } C.urgent = { ...u, total }; ui.urgent(u, id => { g.answer(u.id, id); keep.act(['answer', u.id, id]); C.urgent = null; ui.urgent(null); tell(); }); if (!C.quiet) go(u.place, u.line.who); }
function finish() { const e = g.end(); keep.ended(e); ending(e); }
function ending(e) { C.over = e.over; C.done = true; ui.end(e, () => { keep.clear(); location.reload(); }); }

// --- Speech ---
function speak(l, office = false) { const p = day.by.get(l.who); if (l.who !== null && !p?.stay) return; if (!office) ui.line(l, () => l.who !== null && pick(l.who)); if (!p) return; while (C.says.length > 1) drop(C.says[0]); const s = { p, text: l.text, until: C.clock + 3.2 + l.text.length * 0.06, e: null, far: null, office }; C.says.push(s); } const drop = s => { s.e?.remove(); C.says.splice(C.says.indexOf(s), 1); };
function onEvent(e) { if (C.quiet) return; if (e.type === 'say') speak(e, true); if (e.type === 'knock') { const b = 'block-' + BLOCKS[e.home % 4]; raps = { e: ui.raps(), ...e, until: performance.now() + 3600, b }; } } let raps = null;
const move = (e, x, y, up = 1) => { e.style.transform = `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px) translate(-50%, ${up * -100}%)`; };
function labels() {
  const [w, h] = stage.size(), boxes = []; for (const s of C.says.slice()) { if (C.clock > s.until) { drop(s); continue; } const p = s.p, far = p.hidden; if (far !== s.far) { s.e?.remove(); s.far = far; s.out = undefined; s.e = ui.say((s.office ? 'office ' : '') + (far ? 'far' : ''), far ? '...' : s.text); if (far) s.e.onclick = () => { if (p.in) building(p.in, false); }; }
    let [x, y] = stage.project(p.x, p.y + (far ? 2.6 : crowd.figs[p.i].height + 0.12), p.z); const out = x < 0 || x > w || y < 30 || y > h + 10; if (out !== s.out) { s.out = out; s.e.classList.toggle('edge', out); s.e.textContent = out ? '...' : far ? '...' : s.text; s.e.onclick = out ? () => pick(p.id) : far ? () => { if (p.in) building(p.in, false); } : null; s.e.style.pointerEvents = out || far ? 'auto' : 'none'; } // somebody speaks outside the picture: a mark at the edge leads there
    const bw = s.e.offsetWidth / 2, bh = s.e.offsetHeight; x = Math.max(bw + 8, Math.min(w - bw - 8, x)); y = Math.max(bh + 8, Math.min(h - 8, y)); for (const b of boxes) if (Math.abs(b.x - x) < b.w + bw + 6 && y > b.y - b.h - 4 && y - bh < b.y + 4) y = b.y - b.h - 6; boxes.push({ x, y, w: bw, h: bh }); move(s.e, x, y); }
  const put = (name, id, cls) => { const p = id !== null && id !== undefined ? day.by.get(id) : null; if (!p?.stay || p.hidden) { ui.tag(name, '', null); return; } const busy = C.says.some(s => s.p === p && !s.p.hidden), e = ui.tag(name, cls, p.info.first), [x, y] = stage.project(p.x, p.y + (busy ? -0.15 : crowd.figs[p.i].height + 0.15), p.z); move(e, x, y, busy ? 0 : 1); }; put('picked', ui.picked, 'tag picked'); put('hover', C.hover?.person !== ui.picked ? C.hover?.person : null, 'tag'); const b = C.hover?.building; if (b && !C.drag) { const e = ui.tag('place', 'tag', stage.buildings[b].name); move(e, C.hover.x, C.hover.y - 14); } else ui.tag('place', '', null);
  if (raps) { if (performance.now() > raps.until) raps = null; else { const [x, y] = stage.project(raps.x, raps.y + 1.6, raps.z); raps.e.style.transform = `translate(${x}px, ${y}px)`; } }
}

// --- Mouse, touch and keys ---
const used = new Set(), learn = what => { if (used.add(what).size === 3) ui.learned(); }; // three controls tried: the help line has done its work
function hit(x, y) { const [, , u] = stage.size(); let best = null, bd = 1e9; for (const p of day.people) { if (p.hidden) continue; const h = crowd.figs[p.i].height, [px, py] = stage.project(p.x, p.y + h * 0.5, p.z), d = Math.hypot((px - x) * 1.4, py - y), size = Math.max(13, h / u * 0.42); if (d < size && d < bd) { bd = d; best = { person: p.id }; } } if (best) return best; const b = stage.buildingAt(x, y); return b ? { building: b } : null; }
const cv = stage.renderer.domElement, down = new Map(); let moved = 0, pinch = 0; cv.style.touchAction = 'none';
cv.addEventListener('pointerdown', e => { down.set(e.pointerId, [e.offsetX, e.offsetY]); if (down.size === 1) moved = 0; cv.setPointerCapture(e.pointerId); glide = null; });
cv.addEventListener('pointermove', e => { const p = down.get(e.pointerId), x = e.offsetX, y = e.offsetY; if (!p) { const o = hit(x, y); C.hover = o && { ...o, x, y }; cv.style.cursor = o ? 'pointer' : 'grab'; return; } const dx = x - p[0], dy = y - p[1]; down.set(e.pointerId, [x, y]); moved += Math.abs(dx) + Math.abs(dy); if (down.size === 2) { const [a, b] = [...down.values()], d = Math.hypot(a[0] - b[0], a[1] - b[1]); if (pinch) stage.zoom(d / pinch, (a[0] + b[0]) / 2, (a[1] + b[1]) / 2); pinch = d; } else if (moved > 5) { C.hover = null; learn('drag'); stage.pan(dx, dy); } });
const up = e => { const was = down.delete(e.pointerId); pinch = 0; if (!was || e.type !== 'pointerup' || moved > 5 || down.size) return; const o = hit(e.offsetX, e.offsetY); if (o?.person !== undefined) pick(o.person); else { if (ui.picked !== null) pick(null); building(o?.building ?? null); } }; cv.addEventListener('pointerup', up); cv.addEventListener('pointercancel', up); cv.addEventListener('pointerleave', () => { C.hover = null; });
cv.addEventListener('wheel', e => { e.preventDefault(); glide = null; learn('wheel'); stage.zoom(Math.exp(-e.deltaY * 0.0012), e.offsetX, e.offsetY); }, { passive: false });
addEventListener('keydown', e => { if (e.target.closest('input, select, textarea')) return; const k = e.key.toLowerCase(); if (ui.modal) return; if ('qe0'.includes(k)) learn(k); if (k === 'q') stage.turn(-1); else if (k === 'e') stage.turn(1); else if (k === '+' || k === '=') stage.zoom(1.2); else if (k === '-') stage.zoom(1 / 1.2); else if (k === '0') stage.whole(); else if (k === 'o') { ui.orders = !ui.orders; ui.drawSide(); } else if (k === 'escape') { if (ui.reading) ui.closeSlip(); else if (ui.picked !== null) pick(null); else if (ui.orders) { ui.orders = false; ui.drawSide(); } else building(null); } else if (k.startsWith('arrow')) stage.pan({ arrowleft: 60, arrowright: -60 }[k] || 0, { arrowup: 60, arrowdown: -60 }[k] || 0); });

// --- Every frame ---
const absent = () => !Qs.has('step') && (document.hidden || !document.hasFocus()); let since = 0;
function tick(dt) { // dt: seconds at the player's desk. Reading stops the clock, except during an urgent choice; nobody at the window stops it always.
  const reading = ui.reading || ui.picked !== null || ui.orders, held = C.done || ui.modal || absent() || (reading && !C.urgent), lived = held ? 0 : dt;
  if (day.data) { if (lived) { if (run(lived)) { if (C.over) finish(); else if (day.part === 'sleep' && !watch) between(); else next(); } since += dt; if (since > 1) { since = 0; keep.at(day.t); } } else day.update(0); }
  if (C.urgent) ui.left(Math.max(0, remaining(C.urgent.until) / C.urgent.total)); if (glide) { const S = stage.S, f = 1 - Math.exp(-dt * 5); stage.focus(S.at.x + (glide.x - S.at.x) * f, S.at.z + (glide.z - S.at.z) * f, glide.k ? S.zoom + (glide.k - S.zoom) * f : 0); if (Math.hypot(S.at.x - glide.x, S.at.z - glide.z) < 0.1) glide = null; }
  sweep += lived; const night = Math.max(0, stage.S.lamps - 0.6) / 0.4, a = sweep * 0.11; stage.spot(1 + Math.sin(a) * 9 + Math.sin(a * 2.3) * 3, 1 + Math.cos(a * 1.31) * 9.5, night * 0.85); stage.setTime(day.minute); stage.step(dt); ui.time(day.minute, day.day, day.part || 'morning', day.t / day.length, held); stage.draw(); labels(); } let sweep = 0;
let last = 0; const loop = now => { const ms = now - last; last = now; if (ms > 0 && ms < 1000) { if (!Qs.has('step')) { stage.pace(ms); tick(Math.min(0.1, ms / 1000)); } C.fps = C.fps ? C.fps * 0.95 + 50 / ms : 1000 / ms; } requestAnimationFrame(loop); };
function build() {
  people = g.told().people; crowd = makeCrowd(stage, people); day = makeDay({ stage, ground, crowd, people, onEvent }); tell();
  if (back?.ended) { next(true); keep.ended(back.ended); ui.plate(null); return ending(back.ended); }
  if (back?.stop) { keep.resume(back); day.day = g.told().day; day.part = 'sleep'; day.minute = CLOCK.sleep[1]; return back.stop === 'exit' ? away() : between(); }
  next(true, back); if (changed) ui.plate('The district has changed', ['Your last run was saved under older rules and cannot go on.', 'It is kept, but a new one has to begin.'], [['Begin', () => ui.plate(null)]]);
}
addEventListener('pagehide', () => { if (day.data && !C.done && !ui.modal) keep.at(day.t); }); addEventListener('pageshow', e => { if (e.persisted) location.reload(); });
build(); requestAnimationFrame(loop); window.district = { ground, stage, C, tick, next, ui, get day() { return day; }, get game() { return g; }, crowd }; window.ready = 1;
