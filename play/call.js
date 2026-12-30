// The game runs beside other work. This file keeps its time while the tab is hidden, and calls the player: by the name and the icon of the
// tab, and by a notice on the desktop if that has been switched on.
import { icon } from './icons.js';
const NAME = 'S\u00f6nderkokt', KEY = 'district-notices', remembered = () => { try { return localStorage.getItem(KEY) === '1'; } catch { return false; } };

// A hidden page gets no pictures, and its own timers are slowed down; those of a worker hardly are. beat() is called four times a second
// while the page is hidden. How much time has passed is for the caller to measure.
export function makeBeat(beat) {
  let worker = null, timer = 0; const start = () => { if (timer) return; timer = -1; try { const url = URL.createObjectURL(new Blob(['let t = 0; onmessage = e => { clearInterval(t); if (e.data) t = setInterval(() => postMessage(0), 250); };'], { type: 'text/javascript' })); worker ??= new Worker(url); worker.onmessage = beat; worker.onerror = () => { worker = null; if (timer) { clearInterval(timer); timer = setInterval(beat, 1000); } }; worker.postMessage(1); } catch { worker = null; timer = setInterval(beat, 1000); } };
  const stop = () => { if (!timer) return; if (timer !== -1) clearInterval(timer); timer = 0; worker?.postMessage(0); };
  const turn = () => { beat(); document.hidden ? start() : stop(); }; document.addEventListener('visibilitychange', turn); if (document.hidden) start();
}

// The icon of the tab: a lit window in a dark wall; a raised hand on paper while somebody waits.
function draw(asks) { const c = document.createElement('canvas'), x = c.getContext('2d'); c.width = c.height = 32; const box = (f, ...r) => { x.fillStyle = f; x.fillRect(...r); }; if (asks) { box('#d2cdb9', 0, 0, 32, 32); box('#d8432e', 0, 27, 32, 5); const i = new Image(); return new Promise(done => { i.onload = () => { x.imageSmoothingEnabled = false; const h = document.createElement('canvas'); h.width = h.height = 12; const y = h.getContext('2d'); y.drawImage(i, 0, 0); y.globalCompositeOperation = 'source-in'; y.fillStyle = '#160f0a'; y.fillRect(0, 0, 12, 12); x.drawImage(h, 4, 1, 24, 24); done(c.toDataURL()); }; i.onerror = () => done(c.toDataURL()); i.src = icon('ask').style.backgroundImage.slice(5, -2); }); }
  box('#1b2326', 0, 0, 32, 32); box('#93a5ab', 0, 0, 32, 3); box('#0c1012', 6, 9, 20, 18); box('#e0a04a', 8, 11, 7, 14); box('#c98a45', 17, 11, 7, 14); return Promise.resolve(c.toDataURL()); }

export function makeCall() {
  const link = document.querySelector('link[rel~="icon"]') ?? document.head.appendChild(Object.assign(document.createElement('link'), { rel: 'icon' })), icons = {}; let now = null, on = false, notice = null, last = '';
  // A file that was opened with a double click has no right to notices, and some browsers have none.
  const able = () => typeof Notification === 'function' && isSecureContext && location.protocol !== 'file:', allowed = () => able() && Notification.permission === 'granted'; on = remembered() && allowed();
  const paint = async k => { icons[k] ??= draw(k === 'asks'); const url = await icons[k]; if (now?.kind === k || (k === 'plain' && now?.kind !== 'asks')) link.href = url; }; paint('plain');
  const drop = () => { try { notice?.close(); } catch { /* gone already */ } notice = null; };
  return {
    // kind: 'asks' (who, text), 'over' (day), or null while there is nothing to say
    say(kind, { who = '', text = '', day = 0 } = {}) { const key = kind + who + text + day; if (key === last) return; last = key; now = { kind }; document.title = kind === 'asks' ? `${who} is asking - ${NAME}` : kind === 'over' ? `Day ${day} is over - ${NAME}` : NAME; paint(kind === 'asks' ? 'asks' : 'plain'); drop();
      if (kind === 'asks' && on && allowed() && (document.hidden || !document.hasFocus())) icons.asks.then(url => { if (last !== key) return; try { notice = new Notification(`${who} is asking`, { body: text, icon: url, tag: 'district' }); notice.onclick = () => { window.focus(); drop(); }; } catch { notice = null; } }); },
    get able() { return able(); }, get on() { return on; }, get refused() { return able() && Notification.permission === 'denied'; },
    // The browser is asked only here, on a click.
    async toggle() { if (!able()) return; if (!on && Notification.permission === 'default') await Notification.requestPermission(); on = !on && allowed(); try { localStorage.setItem(KEY, on ? '1' : '0'); } catch { /* a private window may refuse */ } },
  };
}
