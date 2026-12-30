import { company, intro, el } from './intro.js';
import { forget, taught } from './guide.js';
// What stands before a run: the title over the district at night, how to play, and the way into the intro. main.js calls opening() before
// there is a game, calls frame(dt) for every picture while this is open, and gets begin('continue') or begin('new', seed) once.
// Nothing here reads or writes the save. The words are from wiki page opening-words.
//   run: null, or { day, ended } of the saved run
const NAME = 'S\u00f6nderkokt', HOW = [['Morning.', 'Decide on the bread, the levy and the patrols, and answer whoever asks. Then start the day.'], ['Day.', 'It runs by itself. Space stops it, and Space again goes on. A face over a roof means somebody is talking inside. Click it to look in, click a person to meet them.'], ['People.', 'They remember what you did to them and to the ones they love. They also lie.'], ['Numbers.', 'Somebody counted them. That somebody has a name.'], ['The levy.', 'Full carts bring fuel. What you keep can be eaten.'], ['Questions.', 'If somebody needs you, the clock stops by itself. Think as long as you like. Going on without a word is an answer too.'], ['Other work.', "You can leave it running beside something else. It calls you when it needs you, and no new day begins without you."], ['No going back.', 'The month saves itself. You can stop after any day.']];
const still = () => matchMedia('(prefers-reduced-motion: reduce)').matches;

export function opening({ stage, ui, run, begin }) {
  const root = el('div', ''), body = document.body; root.id = 'opening'; body.append(root); body.classList.add('opening');
  const seed = Math.random().toString(36).slice(2, 8), cast = company(stage, seed), menu = el('div', 'menu'), veil = el('div', 'veil'), S = stage.S; let film = null, over = false, t = 0, held = false; const when = Math.max(1, run?.day ?? 1);
  const key = (text, fn, small, cls = '') => { const b = el('button', 'key ' + cls, el('span', '', text), small ? el('small', '', small) : null); b.type = 'button'; b.onclick = fn; return b; };
  const head = el('div', 'name', el('h1', '', NAME));
  function put(name, ...kids) { menu.className = 'menu plate ' + name; menu.replaceChildren(...kids.flat().filter(Boolean)); menu.querySelector('[data-first]')?.focus({ preventScroll: true }); }
  const first = b => { b.dataset.first = ''; return b; };

  function main(back) {
    const go = run && first(key(run.ended ? 'How it ended' : 'Continue', () => leave('continue'), run.ended ? null : `Day ${when}`)), fresh = key('New month', () => run && !run.ended ? ask() : play()), how = key('How to play', () => rules());
    if (!run) first(fresh); if (back) { [go, fresh, how].forEach(b => b && delete b.dataset.first); first({ how, fresh }[back]); } put('main', go, fresh, how);
  }
  // Asked once: the old month is over for good.
  function ask() { put('ask', el('p', '', `Day ${when} will be gone. Start a new month?`), el('div', 'set', first(key('Keep it', () => main('fresh'))), key('Start', () => play(), null, 'office'))); }
  function rules() {
    const cap = (keys, text) => el('span', '', keys.map(k => el('b', 'cap', k)), text), story = key('The story', () => play(true)), again = taught() ? key('Show me round again', () => { forget(); rules(); }) : null;
    story.dataset.story = ''; put('rules', el('h2', '', 'You run a sealed district for thirty days. Fifty people live in it.'), el('dl', '', HOW.map(([a, b]) => [el('dt', '', a), el('dd', '', b)])), el('div', 'caps', cap(['Drag'], 'move'), cap(['Wheel'], 'closer'), cap(['Q', 'E'], 'turn'), cap(['0'], 'all of it'), cap(['Space'], 'stop the clock')), el('div', 'set', first(key('Back', () => main('how'))), story, again));
  }

  // The story. Any key and any click turns the page; only the Skip key or Escape leaves it. again: read once more from "How to play".
  function play(again = false) {
    menu.remove(); head.remove(); root.classList.add('film'); const skip = key(again ? 'Leave' : 'Skip intro', e => { e.stopPropagation(); film.out(); }, 'Esc', 'skip');
    const out = () => { if (!again) return leave('new'); film.stop(); skip.remove(); film = null; root.classList.remove('film'); cast.show('night', 8); root.append(head, menu); rules(); menu.querySelector('[data-story]').focus({ preventScroll: true }); };
    film = Object.assign(intro({ stage, cast, root, still: still(), again, onNext: () => turn() }), { out, skip }); root.append(skip); document.activeElement?.blur();
  }
  // Not at once: whoever pressed twice to get here has not read anything yet.
  const turn = () => { if (film && !over && film.since > 0.5 && !film.next()) film.out(); }, letGo = () => { held = false; }; root.addEventListener('click', turn); addEventListener('keyup', letGo, true);
  const MODS = ['Shift', 'Control', 'Alt', 'AltGraph', 'Meta', 'CapsLock', 'NumLock', 'Tab'], F = /^F\d+$/;
  const onKey = e => { // before anybody else; nothing behind the title may hear it
    e.stopImmediatePropagation(); if (over) { e.preventDefault(); return; } if (film) { if (MODS.includes(e.key) || F.test(e.key) || e.ctrlKey || e.metaKey || e.altKey) return; e.preventDefault(); if (e.repeat) return; held = true; if (e.key === 'Escape' || (document.activeElement === film.skip && ['Enter', ' '].includes(e.key))) film.out(); else turn(); return; }
    if (e.repeat && ['Enter', ' ', 'Escape'].includes(e.key)) { e.preventDefault(); return; } const all = [...menu.querySelectorAll('button')], at = all.indexOf(document.activeElement), d = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 }[e.key];
    if (d) { e.preventDefault(); all[at < 0 ? 0 : (at + d + all.length) % all.length]?.focus(); } else if (e.key === 'Escape' && !menu.classList.contains('main')) { e.preventDefault(); main(menu.classList.contains('ask') ? 'fresh' : 'how'); } };
  addEventListener('keydown', onKey, true);

  function leave(how) {
    if (over) return; over = true; root.append(veil); // dark first, so that the picture never changes in view
    requestAnimationFrame(() => setTimeout(() => {
      film?.stop(); cast.leave(); S.az = Math.PI / 4; stage.open(null); stage.home(); stage.spot(0, 0, 0); body.classList.remove('opening'); [...root.children].forEach(e => e !== veil && e.remove()); removeEventListener('keyup', letGo, true); const done = () => { root.remove(); removeEventListener('keydown', onKey, true); };
      // A key that is still down must not press whatever begin() puts under the focus.
      if (held) { addEventListener('keyup', () => removeEventListener('keydown', onKey, true), { once: true, capture: true }); } else removeEventListener('keydown', onKey, true);
      try { begin(how, how === 'new' ? seed : undefined); } finally { requestAnimationFrame(() => requestAnimationFrame(() => { veil.classList.add('off'); setTimeout(done, 420); })); }
    }, 60));
  }

  function frame(dt) { // the whole picture, drawing included: main.js does nothing else while this is open
    if (over) return; t += dt; const live = Math.min(0.1, dt);
    if (film) { film.frame(live); stage.draw(); return; }
    cast.live(live); stage.setTime(1250); view(still() ? 0.6 : t * 0.045); const a = t * 0.11; stage.spot(1 + Math.sin(a) * 9 + Math.sin(a * 2.3) * 3, 1 + Math.cos(a * 1.31) * 9.5, 0.85); stage.torch(cast.day.torch, live); stage.draw();
  }
  // Slowly round over the roofs. On a wide window the district stands to the right of the menu.
  function view(a) { const [w, h] = stage.size(), wide = w / h > 1.25 && w > 760; const zoom = 1.42 + Math.sin(a * 0.7) * 0.1, span = 95 / zoom * Math.max(1, w / h / 1.78), side = wide ? -span * 0.12 : 0, up = wide ? 0 : 5; stage.focus(-0.6 + Math.sin(a) * 3.4 + side * Math.SQRT1_2 + up, Math.cos(a * 0.8) * 2.6 - side * Math.SQRT1_2 + up, zoom); }

  S.touched = true; cast.show('night', 8); stage.setTime(1250); root.append(head, menu); main(); frame(0);
  return { frame, get film() { return film?.shot; } };
}
