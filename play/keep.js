// One run, one save, always overwritten. It holds the game as it was when this part of the day began, everything the player has done
// since, and the time of day, so that closing or reloading the page comes back to the same moment and takes nothing back.
const KEY = 'district-run', TAB = 'district-tab', OLD = 'district-run-old', MEMORY = 'district-memory';
const read = k => { try { return JSON.parse(localStorage.getItem(k)); } catch { return null; } }, write = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); return true; } catch { return false; } }; // a private window may refuse
export function makeKeep({ off = false, onLost }) {
  const me = Math.random().toString(36).slice(2) + Date.now(); let now = null, lost = off; const notes = { heard: [], letters: [] }; // what the player has heard, and post not yet shown
  if (!off) { write(TAB, me); addEventListener('storage', e => { if (!lost && (e.key === TAB || e.key === null) && read(TAB) !== me) { lost = true; onLost(); } }); }
  const put = () => { if (lost || !now) return; const tab = read(TAB); if (tab !== null && tab !== me) { lost = true; onLost(); return; } write(KEY, { ...now, notes }); };
  return {
    get lost() { return lost && !off; }, get data() { return now; }, notes,
    load() { if (off) return null; const s = read(KEY); Object.assign(notes, s?.notes); return !s ? null : s.game || s.ended ? s : s.v ? { game: s, t: 0, acts: [], totals: {} } : null; },
    begin(game) { now = { game, t: 0, acts: [], totals: {}, stop: null }; put(); }, // a part of the day begins
    resume(s) { now = s; },
    act(a) { if (now) { now.acts.push(a); put(); } }, total(id, v) { if (now) { now.totals[id] = v; put(); } }, at(t) { if (now) { now.t = t; put(); } },
    between(game, stop) { now = { game, t: 0, acts: [], totals: {}, stop }; put(); }, // stop: 'between' two days, or 'exit' after saying so
    get memory() { const m = off ? null : read(MEMORY); return Array.isArray(m) ? m : []; }, remember(m) { if (!lost) write(MEMORY, m); }, // lines the player has met, so that a later run says other things
    ended(e) { now = { ended: e }; put(); }, clear() { now = null; if (!lost) try { localStorage.removeItem(KEY); } catch { /* nothing to remove */ } },
    aside(s) { Object.assign(notes, { heard: [], letters: [], board: null, lag: {}, up: {}, asked: [] }); let n = 1; while (read(`${OLD}-${n}`)) n++; write(`${OLD}-${n}`, s); if (!lost) try { localStorage.removeItem(KEY); } catch { /* nothing to remove */ } }, // a run the rules no longer fit is kept, but not played
  };
}
