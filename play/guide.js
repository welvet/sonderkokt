// The first day, with a guard who has been told to show the new one round. One thing at a time, and the next one comes when it has been
// done on the real screen, never by pressing "next". What cannot be done right now waits, and something else comes first; nothing here can
// get stuck, because every step may be left out. If nobody asks for anything on day one, the guard comes back once, when somebody does. It only reads: ui.t, ui.picked, stage.S, and what the player clicks.
// The words are "First day" on wiki page opening-words. main.js calls frame(dt) for every picture.
const KEY = 'district-guide', read = () => { try { return JSON.parse(localStorage.getItem(KEY)); } catch { return null; } }, write = v => { try { v ? localStorage.setItem(KEY, JSON.stringify(v)) : localStorage.removeItem(KEY); } catch { /* a private window may refuse */ } };
export const taught = () => { const s = read(); return !!(s?.end || s?.late); }, forget = () => write(null);
const make = (tag, cls, ...kids) => { const e = document.createElement(tag); e.className = cls; e.append(...kids.flat().filter(Boolean)); return e; };
const touch = () => matchMedia('(pointer: coarse)').matches, shown = e => !!e && e.getClientRects().length > 0 && getComputedStyle(e).visibility !== 'hidden', mark = k => [...document.querySelectorAll(`[data-guide~="${k}"]`)].find(shown) ?? null;

const SAY = {
  offer: ['First day? I can show you round.'], move: ['Drag to look round.', 'Scroll to get closer.'], open: ["Somebody's talking in there. Click the face over the roof."], meet: ['Now click one of them. You should know who they are.'],
  bread: ["Nobody eats until you've said how much. Set the bread."], answer: ["Somebody's waiting for an answer. It's yours to give."], begin: ["That's all of it. Start the day when you're ready."], clock: ['Space stops the clock.', 'If somebody needs you, it stops by itself.'], clock2: ['Space again, and it goes on.'], end: ["That was a day. What's done stays done."], bye: ["I'm back on my round. You know where the post is."],
};

export function guide({ ui, day, stage }) {
  const idle = { frame() {}, stop() {} }; const saved = read(); if (saved?.end || (!saved && ui.t.day > 1)) return idle; const who = ui.t.people.find(p => p.job === 'guard' && p.status === 'free') ?? ui.t.people.find(p => p.post === 'police' && p.status === 'free'); if (!who) return idle;
  const done = new Set(saved?.done ?? []), S = stage.S, cv = stage.renderer.domElement, first = 1; let late = !!saved && (!!saved.late || ui.t.day > 1), step = null, offered = !!saved, target = null, over = false, bye = 0, pause = 0.8, clicked = -9, now = 0, wasOpen = S.open, wasPicked = ui.picked, seenBegin = false, seenEnd = false, person = null;
  const card = make('div', 'guide'), aim = make('div', 'aim', make('i', ''), make('i', ''), make('i', ''), make('i', '')); card.setAttribute('role', 'status'); card.hidden = aim.hidden = true; document.body.append(aim, card); document.body.classList.toggle('guided', !late);
  const save = () => write({ done: [...done], ...(late ? { late: 1 } : {}) }), finish = () => { over = true; card.remove(); aim.remove(); document.body.classList.remove('guided'); write({ end: 1 }); for (const [t, k, f, o] of ears) t.removeEventListener(k, f, o); };
  const did = k => { if (done.has(k)) return; done.add(k); if (late && done.has('answer') && done.has('clock')) return finish(); if (offered) save(); if (step === k) { step = null; pause = 0.7; } };

  // --- What the player does ---
  let held = null, turned = null, stops = 0; const looked = { move: false, near: false }, ears = [];
  const ear = (t, k, f, o) => { t.addEventListener(k, f, o); ears.push([t, k, f, o]); };
  ear(cv, 'pointerdown', () => { held = [S.at.x, S.at.z]; }); ear(window, 'pointerup', () => { clicked = now; held = null; }, true); ear(cv, 'wheel', () => { turned ??= S.zoom; }, { passive: true, capture: true });
  // The clock: Space, or a click on it, once and again. What it does is main.js's affair; here it only counts, and only while it is being asked for.
  const halt = () => { if (step === 'clock' && ++stops === 2) did('clock'); else if (step === 'clock') put('clock2', leave); };
  ear(window, 'keydown', e => { if (e.target.closest?.('input, select, textarea') || ui.modal) return; if (e.key === ' ' && !e.repeat) halt(); if (e.key.startsWith('Arrow')) held ??= [S.at.x, S.at.z]; if ('+=-'.includes(e.key)) turned ??= S.zoom; if (e.key === 'Enter' || e.key === ' ') clicked = now; }, true); ear(window, 'keyup', () => { if (held) setTimeout(() => { held = null; }, 60); }, true);
  ear(document, 'click', e => { const b = e.target.closest?.('button'); if (e.target.closest?.('#clock') && e.detail) halt(); if (!b || card.contains(b)) return; if (about(b, 'bread')) did('bread'); if (b.closest('#urgent .set, [data-guide~="answer"]')) did('answer'); }, true);
  // A row of the orders only opens its drawer; what counts is a key in it. Choosing what holds already is a choice too.
  const about = (b, k) => !b.hasAttribute('aria-expanded') && !!(b.closest(`[data-guide~="${k}"]`) ?? (b.closest('.drawer')?.previousElementSibling?.matches(`[data-guide~="${k}"]`)));
  function watch() {
    if (held && Math.hypot(S.at.x - held[0], S.at.z - held[1]) > 0.6) looked.move = true; if (turned !== null && (Math.abs(S.zoom / turned - 1) > 0.03 || S.zoom <= 1 || S.zoom >= 9)) { looked.near = true; turned = null; } if (looked.move && looked.near) did('move');
    const mine = now - clicked < 0.6; if (S.open !== wasOpen) { if (S.open && mine) did('open'); wasOpen = S.open; } if (ui.picked !== wasPicked) { if (ui.picked !== null && mine) did('meet'); wasPicked = ui.picked; } if (ui.t.orders.some(o => o.type === 'ration')) did('bread');
    if (mark('begin')) seenBegin = true; else if (seenBegin) { did('begin'); seenBegin = false; }
  }

  // --- What there is to point at. null: not now ---
  const drawer = e => e?.getAttribute('aria-expanded') === 'true' && e.nextElementSibling?.matches('.drawer') ? e.nextElementSibling : e, box = e => { const r = e.getBoundingClientRect(); return [r.left, r.top, r.width, r.height]; }, bare = (x, y) => document.elementFromPoint(x, y) === cv;
  // A face that hangs over a roof, not one beside somebody who is out walking. If the roof is outside the picture, the face waits at the edge.
  const roof = e => { const r = e.getBoundingClientRect(), x = r.left + r.width / 2, y = r.bottom; return Object.values(stage.buildings).some(b => { if (!b.box) return false; const [px, py] = stage.project((b.box.min.x + b.box.max.x) / 2, b.box.max.y + 0.3, (b.box.min.z + b.box.max.z) / 2); return Math.abs(px - x) < 14 && Math.abs(py - y) < 60; }); };
  const spot = p => { const [, , u] = stage.size(), [x, y] = stage.project(p.x, p.y, p.z), h = 1.75 * 0.816 / u, w = Math.max(26, h * 0.62); return [x - w / 2, y - h * 1.04, w, h * 1.12]; }, fine = p => { if (!p?.stay || p.hidden) return false; const [x, y, w, h] = spot(p); return bare(x + w / 2, y + h / 2); };
  function someone() { if (fine(person)) return person; const [w, h] = stage.size(), worth = p => { const [x, y] = spot(p); return Math.hypot(x - w / 2, y - h / 2) + (p.path.length ? 260 : 0) - (p.in && p.in === S.open ? 500 : 0); }; return person = day.people.filter(p => p.id !== who.id && fine(p)).sort((a, b) => worth(a) - worth(b))[0] ?? null; }
  // Whoever wants an answer, wherever that is on the screen: the keys if they are there, else what opens them (a row of the orders, a hand on the map).
  const asked = () => { const u = document.querySelector('#urgent'); if (shown(u)) return u; const k = mark('answer'); return k ? k.closest('.asks, .drawer, .plate') ?? k : mark('ask') ?? drawer(mark('petition')); };
  const HAS = {
    move: () => ({}), open: () => { const all = [...document.querySelectorAll('#map .sign')].filter(shown), e = all.find(roof) ?? all.find(e => e.dataset.to); return e && { at: box(e) }; }, meet: () => { const p = someone(); return p && { at: spot(p), round: true }; },
    bread: () => { const e = drawer(mark('bread') ?? mark('orders')); return e && { at: box(e) }; }, answer: () => { const e = asked(); return e && { at: box(e) }; }, begin: () => { const e = mark('begin'); return e && { at: box(e) }; },
    clock: () => { const e = document.querySelector('#clock'); return shown(e) && !mark('begin') ? { at: box(e) } : null; },
    end: () => { const e = mark('end'); return e && { at: box(e) }; },
  };
  function choose() {
    if (late) return ui.modal && !mark('begin') ? [] : done.has('answer') ? ['clock'] : ['answer'];
    if (mark('end') || (ui.modal && !mark('begin'))) return ['end'];
    if (mark('begin')) return ['bread', 'answer', 'begin']; if (ui.reading) return []; if (!done.has('answer') && asked()) return ['answer']; return [...(done.has('answer') ? ['clock'] : []), 'move', 'open', 'meet', 'bread', 'answer', 'clock'];
  }

  // --- What is on the screen ---
  const put = (k, ...keys) => { const parts = SAY[k].map((t, i) => make('span', 'part', touch() ? t.replace(/^Scroll/, 'Pinch').replace(/^Space stops the clock/, 'Tap the clock to stop it').replace(/^Space again/, 'Tap it again') : t + (i < SAY[k].length - 1 ? ' ' : ''))); const f = make('i', 'face'); f.style.cssText = `--i:${ui.atlas?.at.get(who.id) ?? 0};--n:${ui.atlas?.n ?? 1};--px:56px;--ground:#39444a`; const b = keys.map(([t, fn, cls]) => { const e = make('button', 'key ' + (cls ?? ''), t); e.type = 'button'; e.onclick = fn; return e; }); card.replaceChildren(f, make('div', 'talk', make('small', '', who.first), make('p', '', parts), b.length ? make('div', 'set', b) : null)); card.dataset.step = k; card.hidden = false; };
  const leave = ['I\'ll manage', finish];
  function point(at, dt) {
    if (!at) { aim.hidden = true; return; } const [w, h] = [innerWidth, innerHeight], pad = 5; let [x, y, bw, bh] = at; const out = x + bw < 12 || y + bh < 12 || x > w - 12 || y > h - 12; x -= pad; y -= pad; bw += pad * 2; bh += pad * 2; if (out) { aim.hidden = true; return; }
    const x2 = Math.min(w - 4, x + bw), y2 = Math.min(h - 4, y + bh); x = Math.max(4, x); y = Math.max(4, y); if (aim.hidden) { aim.hidden = false; aim.classList.remove('new'); void aim.offsetWidth; aim.classList.add('new'); } aim.style.transform = `translate(${Math.round(x)}px, ${Math.round(y)}px)`; aim.style.width = Math.round(x2 - x) + 'px'; aim.style.height = Math.round(y2 - y) + 'px';
  }

  // At the lower left; if a card or a question lies there, beside or above it.
  let placed = 0;
  function place() {
    if (card.hidden || now - placed < 0.2) return; placed = now; const w = card.offsetWidth, h = card.offsetHeight, W = innerWidth, H = innerHeight, all = [...document.querySelectorAll('#ui .plate')].filter(e => shown(e) && !e.parentElement.closest('.plate')).map(e => e.getBoundingClientRect()), hits = (x, y) => all.some(r => x < r.right + 4 && x + w > r.left - 4 && y < r.bottom + 4 && y + h > r.top - 4), low = H - h - 12;
    const xs = [12, ...all.map(r => r.right + 8)].filter(x => x + w <= W - 8).sort((a, b) => a - b), ys = [low, ...all.map(r => r.top - h - 8)].filter(y => y >= 8).sort((a, b) => b - a); for (const y of ys) for (const x of xs) if (!hits(x, y)) { card.style.translate = `${Math.round(x - 12)}px ${Math.round(y - low)}px`; return; } card.style.translate = '';
  }

  return { stop: () => over || finish(), get step() { return over ? 'over' : bye ? 'bye' : !offered ? 'offer' : step; }, done,
    frame(dt) {
      if (over) return; now += dt; watch(); place(); if (bye) { if ((bye -= dt) <= 0) { bye = 0; if (done.has('answer')) return finish(); late = true; card.hidden = true; document.body.classList.remove('guided'); save(); } return; } if (ui.t.over || document.querySelector('#end')) return finish();
      const bid = () => { bye = 6; step = null; aim.hidden = true; put('bye'); write(done.has('answer') ? { end: 1 } : { done: [...done], late: 1 }); };
      if (!offered) { if (ui.t.day > first) return finish(); if (now > 0.9 && card.dataset.step !== 'offer') put('offer', ['Show me', () => { offered = true; save(); card.hidden = true; pause = 0.3; }, 'on'], leave); return; }
      if (!late && seenEnd && !ui.modal) return bid(); if (ui.modal && choose()[0] === 'end' && mark('end')) seenEnd = true; if (!late && ui.t.day > first && !ui.modal && !seenEnd) return bid();
      if (pause > 0) { pause -= dt; if (!step) { card.hidden = aim.hidden = true; } return; }
      const list = choose().filter(k => !done.has(k) || k === 'end'); if (step && (!list.includes(step) || !HAS[step]())) step = null; if (!step) { step = list.find(k => HAS[k]()) ?? null; aim.hidden = true; if (!step) { card.hidden = true; return; } put(step, leave); }
      target = HAS[step](); if (step === 'move') [...card.querySelectorAll('.part')].forEach((e, i) => e.classList.toggle('ok', i ? looked.near : looked.move)); point(target?.at, dt);
    } };
}
