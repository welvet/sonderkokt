import { SITES } from '../art/layout.js';
// The moments that a report used to tell: somebody falls and is carried away, somebody is hurt, a door has been forced, a child is shown.
// day.js lends its tools (how to choose a place, send somebody there, run a script). Everything here only shows what has already been decided.
export const REST = { x: -21.1, z: -19.2, at: [-19.2, -19.2] }; // the place for the dead beside the plant, and where the bearers stop
export function makeScenes({ D, by, list, spots, choose, take, release, send, script, claim, guards, doorOf, onEvent, pace }) {
  const arrived = p => () => !p.path.length, calm = p => () => !p.busy && !p.path.length && (p.stay?.place !== 'queue' || (p.inLine !== null && p.inLine !== undefined)), d2 = (a, b) => Math.hypot(a.x - b.x, a.z - b.z) + Math.abs(a.y - b.y) * 4;
  const watch = (p, r, sec) => list.filter(q => q !== p && q.stay && !q.hidden && !q.busy && d2(p, q) < r).forEach(q => { q.look = p; q.lookFor = sec; });
  const back = function* (q) { q.pace = q.speed; q.doing = 'stand'; if (!q.stay) return; const place = q.stay.place === 'queue' ? q.info.home : q.stay.place, s = choose(q, place, q.stay.doing); take(q, s); send(q, s); yield arrived(q); q.up = s.pose ? s.up : 0; q.doing = s.pose === 'lie' ? 'lie' : s.pose === 'sit' ? 'sit' : q.stay.doing === 'work' ? 'work' : 'stand'; };
  const leaveLine = p => { const i = D.line?.indexOf(p) ?? -1; if (i >= 0) { D.line.splice(i, 1); p.inLine = null; for (const o of D.line) o.slowly = 1.5; } };
  function* dies(p, when) {
    yield when; yield calm(p); p.busy = true; p.run = null; leaveLine(p); const bed = p.doing === 'lie' ? p.up : 0, from = p.spot; p.up = bed; p.doing = 'lie'; onEvent({ type: 'seen', id: p.id }); watch(p, 6, 9); for (const q of list) if (q !== p && q.group && !q.busy && !q.path.length && d2(p, q) < 3) q.doing = 'mourn'; yield 4.5;
    const body = { id: p.id, x: p.x, y: p.y + bed, z: p.z, ry: p.ry, carried: false, laid: false }; D.bodies.push(body); D.event('dead', p); p.stay = null; p.hidden = true; release(p); if (D.bodies.length > 3) return; yield 1.5;
    const fit = q => q.stay && !q.busy && q.info.age > 16 && q.info.age < 68 && !q.wounded && !q.sick && !['held', 'ill', 'arrest', 'questioned', 'question'].includes(q.stay.doing) && q.stay.place !== 'cells' && !q.inLine, own = q => D.part === 'sleep' && q.info.post !== 'police' ? 40 : 0;
    const two = list.filter(fit).sort((a, b) => d2(a, body) + own(a) - d2(b, body) - own(b)).slice(0, 2); if (two.length < 2) return; for (const q of two) { claim(q); q.pace = q.speed * 1.15; q.doing = 'stand'; q.up = 0; q.face = null; }
    const base = from || spots.free(p.x, p.z, p.ry), end = s => ({ ...base, x: body.x + Math.sin(body.ry) * s, z: body.z + Math.cos(body.ry) * s, y: p.y, ry: body.ry + (s > 0 ? Math.PI : 0), pose: null, up: 0 }); two.forEach((q, i) => send(q, end(i ? -0.95 : 0.95))); yield () => two.every(q => !q.path.length); yield 1.2;
    for (const q of two) { q.doing = 'bear'; q.pace = pace; q.bearing = true; } body.carried = two; const goal = spots.free(...REST.at, -Math.PI / 2), last = spots.free(REST.at[0] + 0.8, REST.at[1] + 1.2, -Math.PI / 2); send(two[0], goal); yield 1.15; send(two[1], last); yield () => two.every(q => !q.path.length); yield 1.4; body.carried = false; body.laid = true; for (const q of two) { q.bearing = false; q.doing = 'mourn'; } yield 3;
    for (const q of two) { script(back(q), () => { q.busy = false; }); }
  }
  // Whoever is hurt goes down, sits up with a bandage, and goes on with what they were doing, slower.
  function* hurts(p, when) { yield when; yield calm(p); if (!p.stay) return; p.busy = true; const was = [p.doing, p.up]; p.up = 0; p.doing = 'lie'; watch(p, 5, 8); D.event('hurt', p, 9); yield 4; p.wounded = true; p.doing = 'floor'; yield 5.5; p.doing = 'stand'; yield 0.8; [p.doing, p.up] = was; p.busy = false; }
  function* shown(mother, others, h, when) {
    const d = spots.door(h), key = doorOf(h); yield when; yield () => [mother, ...others].every(p => !p.path.length); D.held.add(key); yield 0.6; mother.up = 0; mother.pace = mother.speed * 0.7; mother.doing = 'cradle'; send(mother, d.out); others.forEach((p, i) => { p.up = 0; p.doing = 'stand'; send(p, d.watch[i]); }); yield arrived(mother); D.event('birth', mother, 14); others.forEach(p => { p.face = mother; }); yield 13;
    for (const p of [mother, ...others]) { p.face = null; const s = choose(p, 'home:' + h, 'rest'); take(p, s); send(p, s); } yield () => [mother, ...others].every(p => !p.path.length); D.held.delete(key); for (const p of [mother, ...others]) { p.up = p.spot?.up || 0; p.pace = p.speed; p.doing = p.spot?.pose === 'sit' ? 'sit' : 'stand'; }
  }
  function* forced(place, g, when) {
    const h = place.startsWith('home:') ? +place.slice(5) : null, key = h === null ? place : doorOf(h); yield when; if (place !== 'fields') D.wide.add(key); D.event('breakin', null, 1e3, place); if (!g || g.busy) return; claim(g); g.doing = 'stand'; g.pace = g.speed;
    const s = h !== null ? spots.door(h).second : place === 'fields' ? choose(g, place, 'stand') : spots.of(place).front?.[0] ?? choose(g, place, 'stand'); send(g, s); yield arrived(g); g.doing = 'search'; yield 5; g.doing = 'guard'; yield 16; if (h !== null || place === 'fields') D.wide.delete(key); yield* back(g); g.busy = false;
  }
  function* shouts(p, when) { yield () => p.inLine !== null && p.inLine !== undefined; yield when; if (p.busy || !p.stay || p.inLine === null) return; p.doing = 'speak'; D.event('loud', p, 9); for (const q of D.line) if (q !== p) { q.look = p; q.lookFor = 9; } yield 9; if (p.doing === 'speak') p.doing = 'wait'; }
  return {
    begin(part) {
      const L = D.length, S = part.signs ?? [], ps = s => s.people.map(i => by.get(i)).filter(p => p?.stay); for (const p of list) { p.wounded = p.sick = p.bearing = false; p.look = null; }
      let n = 0; for (const s of S) {
        if (s.kind === 'hurt' && !s.fresh) ps(s).forEach(p => { p.wounded = true; }); if (s.kind === 'ill') ps(s).forEach(p => { p.sick = true; if (p.pace > p.speed * 0.7) p.pace = p.speed * 0.7; }); if (!s.fresh) continue;
        if (s.kind === 'dead') ps(s).forEach(p => script(dies(p, D.part === 'sleep' ? 3 + n++ * 4 : L * 0.12 + n++ * 7))); else if (s.kind === 'hurt') ps(s).forEach((p, i) => script(hurts(p, L * 0.2 + i * 1.5)));
        else if (s.kind === 'birth') { const [m, ...o] = ps(s), h = +s.place.slice(5), near = o.filter(p => p.stay.place === s.place && !p.busy).slice(0, 2); if (m && m.stay.place === s.place && !m.busy) { for (const p of [m, ...near]) claim(p); script(shown(m, near, h, 5), () => { for (const p of [m, ...near]) p.busy = false; }); } }
        else if (s.kind === 'breakin') script(forced(s.place, guards({ x: SITES.police[0], z: SITES.police[1], y: 0 }, 1, [])[0], L * 0.15)); else if (s.kind === 'mended') { const p = ps(s)[0]; script((function* () { yield L * 0.3; D.event('mended', null, 1e3, s.place, s.people); })()); if (p) p.proud = true; }
      }
      const loud = new Set([...S.filter(s => s.kind === 'loud').flatMap(s => s.people), ...part.scenes.filter(s => s.kind === 'speak').flatMap(s => s.people)]); [...loud].map(i => by.get(i)).filter(p => p?.stay?.place === 'queue').slice(0, 6).forEach((p, i) => script(shouts(p, 4 + i * 1.3)));
    },
    update(dt) { for (const p of list) if (p.look && (p.lookFor -= dt) < 0) p.look = null; for (const b of D.bodies) if (b.carried) { const [a, c] = b.carried, k = 1 - Math.exp(-dt * 8); b.x += ((a.x + c.x) / 2 - b.x) * k; b.z += ((a.z + c.z) / 2 - b.z) * k; b.y += ((a.y + c.y) / 2 + 1.32 - b.y) * k; if (Math.hypot(a.x - c.x, a.z - c.z) > 0.5) { let t = Math.atan2(a.x - c.x, a.z - c.z) + (b.flip ??= Math.cos(Math.atan2(a.x - c.x, a.z - c.z) - b.ry) < 0 ? Math.PI : 0), e = (t - b.ry) % (2 * Math.PI); if (e > Math.PI) e -= 2 * Math.PI; if (e < -Math.PI) e += 2 * Math.PI; b.ry += e * k; } } },
  };
}
