// Shared task board and wiki. Every agent uses this; safe to run from many processes at once.
import { readFileSync, writeFileSync, readdirSync, mkdirSync, rmdirSync, existsSync, statSync } from 'node:fs'; import { createHash } from 'node:crypto'; import { fileURLToPath } from 'node:url';
const root = fileURLToPath(new URL('..', import.meta.url)).replace(/[\\/]$/, ''), T = root + '/board/tasks/', W = root + '/wiki/', LOG = root + '/board/log.md';
const [cmd, ...a] = process.argv.slice(2), opt = k => { const i = a.indexOf(k); if (i < 0) return; const v = a[i + 1]; a.splice(i, 2); return v; };
const as = opt('--as'), owns = opt('--owns'), needs = opt('--needs'), body = opt('--body'), file = opt('--file'), base = opt('--base');
const die = m => { console.error('ERROR ' + m); process.exit(1); }, me = () => as || die('say who you are: --as <name>');
const text = () => file ? readFileSync(file, 'utf8') : body ?? (a.length ? a.splice(0).join(' ') : readFileSync(0, 'utf8'));
const lock = f => { const L = root + '/board/.lock', t = Date.now(); for (;;) { try { mkdirSync(L); break; } catch { try { if (Date.now() - statSync(L).mtimeMs > 10000) rmdirSync(L); } catch {} if (Date.now() - t > 20000) die('board is busy, try again'); Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, 40); } } try { return f(); } finally { rmdirSync(L); } };
const log = m => writeFileSync(LOG, `- ${new Date().toISOString().slice(0, 19)} ${m}\n`, { flag: 'a' });
const all = () => readdirSync(T).filter(f => f.endsWith('.json')).map(f => JSON.parse(readFileSync(T + f, 'utf8'))).sort((x, y) => x.id - y.id);
const get = id => { const f = T + String(id).padStart(3, '0') + '.json'; return existsSync(f) ? JSON.parse(readFileSync(f, 'utf8')) : die('no task ' + id); }, put = t => writeFileSync(T + String(t.id).padStart(3, '0') + '.json', JSON.stringify(t, null, 2) + '\n');
const page = n => /^[a-z0-9-]+$/.test(n || '') ? W + n + '.md' : die('page names are lower-case-with-dashes'), hash = s => createHash('sha1').update(s).digest('hex').slice(0, 8), rd = f => existsSync(f) ? readFileSync(f, 'utf8') : '';
const show = t => `#${t.id} [${t.status}] ${t.title}${t.owner ? ` (${t.owner})` : ''}${t.owns.length ? `\n    owns: ${t.owns.join(', ')}` : ''}`;
const C = {
  new() { me(); const title = a.shift() || die('title?'), b = body || file ? text() : ''; lock(() => { const ts = all(), id = Math.max(0, ...ts.map(t => t.id)) + 1, o = owns ? owns.split(',') : []; for (const t of ts) if (t.status !== 'done') for (const x of o) if (t.owns.some(y => x.startsWith(y) || y.startsWith(x))) die(`${x} is owned by #${t.id}`); put({ id, title, status: 'open', owner: null, owns: o, needs: needs ? needs.split(',').map(Number) : [], body: b, notes: [] }); log(`${as} created #${id} ${title}`); console.log('created #' + id); }); },
  list() { const s = a[0]; console.log(all().filter(t => !s || t.status === s).map(show).join('\n') || 'no tasks'); },
  show() { const t = get(a[0]); console.log(show(t) + (t.needs.length ? `\n    needs: ${t.needs.map(n => '#' + n).join(' ')}` : '') + '\n\n' + t.body + '\n' + t.notes.map(n => `\n--- ${n.by}\n${n.text}`).join('')); },
  claim() { me(); lock(() => { const t = get(a[0]); if (t.owner && t.owner !== as) die(`#${t.id} belongs to ${t.owner}`); if (t.status === 'done') die('already done'); const w = t.needs.filter(n => get(n).status !== 'done'); if (w.length) die(`waiting for ${w.map(n => '#' + n).join(' ')}`); t.owner = as; t.status = 'doing'; put(t); log(`${as} claimed #${t.id}`); console.log('claimed #' + t.id); }); },
  note() { me(); const id = a.shift(), s = text(); lock(() => { const t = get(id); t.notes.push({ by: as, text: s }); put(t); log(`${as} noted on #${id}`); }); console.log('noted'); },
  done() { me(); const id = a.shift(), s = text(); if (!s.trim()) die('say what you did and what the check showed'); lock(() => { const t = get(id); if (t.owner !== as) die(`#${id} is not yours`); t.status = 'done'; t.notes.push({ by: as, text: s }); put(t); log(`${as} finished #${id}`); }); console.log('done #' + id); },
  release() { me(); lock(() => { const t = get(a[0]); t.owner = null; t.status = 'open'; put(t); log(`${as} released #${t.id}`); }); console.log('released'); },
  pages() { for (const f of readdirSync(W).filter(f => f.endsWith('.md')).sort()) { const s = rd(W + f); console.log(`${f.slice(0, -3).padEnd(18)} ${(s.match(/^# (.*)/m) || [])[1] || ''}`); } },
  read() { const s = rd(page(a[0])); if (!s) die('no such page'); console.log(`(base ${hash(s)})\n${s}`); },
  append() { me(); const f = page(a.shift()), s = text(); lock(() => { writeFileSync(f, rd(f).replace(/\n*$/, '\n\n') + s.trim() + `\n<!-- ${as} -->\n`); log(`${as} added to wiki/${f.split('/').pop()}`); }); console.log('added'); },
  write() { me(); const f = page(a.shift()), s = text(); lock(() => { const old = rd(f); if (old && base !== hash(old)) die(`page changed or --base missing; current base is ${hash(old)}. Read it again first.`); writeFileSync(f, s.trim() + '\n'); log(`${as} wrote wiki/${f.split('/').pop()}`); }); console.log('written'); },
  search() { const q = a.join(' ').toLowerCase(); for (const f of readdirSync(W)) rd(W + f).split('\n').forEach((l, i) => l.toLowerCase().includes(q) && console.log(`${f}:${i + 1}: ${l.slice(0, 200)}`)); for (const t of all()) if (JSON.stringify(t).toLowerCase().includes(q)) console.log(`task #${t.id}: ${t.title}`); },
  log() { console.log(rd(LOG).split('\n').slice(-(+a[0] || 25)).join('\n')); },
};
if (!C[cmd]) { console.log(`node tools/board.js <command> --as <name>
  list [open|doing|done] | show <id> | claim <id> | note <id> <text> | done <id> <text> | release <id>
  new <title> --owns path,path --needs 1,2 --body <text>
  pages | read <page> | append <page> <text> | write <page> --base <hash> --file <path> | search <words> | log [n]
  long text: --file <path>, or pipe it in`); process.exit(cmd ? 1 : 0); } C[cmd]();
