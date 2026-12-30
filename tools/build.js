// node tools/build.js [page] [output]    Puts the page and everything it imports into one HTML file that opens with a double click.
// A page opened from a file may not load modules, so they are joined into one script. Every module keeps a scope of its own; what it
// exports is handed to whoever imports it. Anything this cannot do stops the build with a reason.
import { readFileSync, writeFileSync, mkdirSync, existsSync, readdirSync } from 'node:fs'; import { resolve, dirname, relative, sep } from 'node:path'; import { fileURLToPath } from 'node:url'; import vm from 'node:vm';
const ROOT = resolve(fileURLToPath(new URL('..', import.meta.url))), short = f => relative(ROOT, f).split(sep).join('/');
const stop = (f, m) => { throw new Error(`${f ? short(f) + ': ' : ''}${m}`); };

// Splits a source into code, comments, strings and patterns, and calls word(name, start, depth, before) for each word of code. Returns the source without comments.
// A worker whose url was made from a blob in the same file works from disk too. Any other one does not.
const fromBlob = code => { const urls = [...code.matchAll(/(?:const|let)\s+(\w+)\s*=\s*URL\.createObjectURL\(\s*new\s+Blob\(/g)].map(x => x[1]); return urls.reduce((c, u) => c.replace(new RegExp(`new\\s+Worker\\s*\\(\\s*${u}\\s*\\)`, 'g'), ''), code); };
const BEFORE_PATTERN = new Set(['return', 'typeof', 'case', 'in', 'of', 'delete', 'void', 'throw', 'new', 'else', 'do', 'yield', 'await']);
export function scan(file, s, word) {
  const cut = [], stack = []; let i = 0, last = ';', lastWord = ''; const token = c => { last = c; lastWord = ''; };
  const quoted = q => { i++; while (s[i] !== q) { if (i >= s.length || s[i] === '\n') stop(file, `a string does not end near "${s.slice(Math.max(0, i - 40), i).trim()}"`); i += s[i] === '\\' ? 2 : 1; } i++; token('"'); };
  const template = () => { for (;;) { if (i >= s.length) stop(file, 'a template text does not end'); if (s[i] === '\\') i += 2; else if (s[i] === '`') { i++; token('"'); return; } else if (s[i] === '$' && s[i + 1] === '{') { i += 2; stack.push('${'); token('{'); return; } else i++; } };
  while (i < s.length) { const c = s[i], d = s[i + 1];
    if (/\s/.test(c)) i++;
    else if (c === '/' && (d === '/' || d === '*')) { const a = i, e = d === '/' ? s.indexOf('\n', i) : s.indexOf('*/', i + 2); if (e < 0 && d === '*') stop(file, 'a comment does not end'); i = e < 0 ? s.length : d === '/' ? e : e + 2; if (!/@license/.test(s.slice(a, i))) cut.push([a, i, /\n/.test(s.slice(a, i)) ? '\n' : ' ']); }
    else if (c === '"' || c === "'") quoted(c); else if (c === '`') { i++; template(); }
    else if (c === '/' && (lastWord ? BEFORE_PATTERN.has(lastWord) : !/[)\]"\w$}]/.test(last))) { let set = false; for (i++; s[i] !== '/' || set; i++) { if (i >= s.length || s[i] === '\n') stop(file, 'a pattern does not end'); if (s[i] === '\\') i++; else if (s[i] === '[') set = true; else if (s[i] === ']') set = false; } i++; while (/\w/.test(s[i] ?? '')) i++; token('"'); }
    else if (/[\w$\u0080-\uffff]/.test(c)) { const a = i; while (i < s.length && /[\w$\u0080-\uffff]/.test(s[i])) i++; const x = s.slice(a, i); word(x, a, stack.length, last); last = 'a'; lastWord = x; }
    else if ('([{'.includes(c)) { stack.push(c); i++; token(c); } else if (')]}'.includes(c)) { const o = stack.pop(); i++; if (c === '}' && o === '${') template(); else { if (o === undefined || '([{'.indexOf(o) !== ')]}'.indexOf(c)) stop(file, `"${c}" closes nothing near "${s.slice(Math.max(0, i - 40), i).trim()}"`); token(c); } }
    else { i++; token(c); if (stack.length === 0 && (c === ',' || c === ';')) word(c, i - 1, 0, ''); } }
  if (stack.length) stop(file, `"${stack.at(-1)}" is never closed`); return cut;
}
const MIME = { woff2: 'font/woff2', woff: 'font/woff', ttf: 'font/ttf', png: 'image/png', jpg: 'image/jpeg', webp: 'image/webp', svg: 'image/svg+xml' };
const pairs = t => t.split(',').map(x => x.trim()).filter(Boolean).map(x => { const [a, b] = x.split(/\s+as\s+/); return [a, b ?? a]; }), ID = '[\\w$\\u0080-\\uffff]+';

function parse(file, source) {
  const m = { file, imports: [], exports: new Map(), from: [], stars: [], functions: new Set(), lets: new Set() }, edits = []; let names = null, want = false, kind = '';
  const at = (re, i) => { re.lastIndex = i; return re.exec(source); }, give = (out, inner) => { if (m.exports.has(out)) stop(file, `exports "${out}" twice`); m.exports.set(out, inner); };
  const depthless = /^await\s+import\(\s*(['"])([^'"\n]+)\1\s*\)/; let skip = -1; const cut = scan(file, source, (x, i, depth, before) => {
    if (i < skip) return;
    if (names) { if (x === ';' && depth === 0) { names = null; return; } if (depth === 0 && x === ',') { want = true; return; } if (depth === 0 && want && x !== ',') { give(x, x); want = false; } if (names && depth > 0 && want) stop(file, 'cannot export a destructured value'); return; }
    // await import('./x.js') names its file, so the file can come along. Its content is ready before this module runs.
    if (x === 'await' && depthless.test(source.slice(i))) { const r = source.slice(i).match(depthless); m.imports.push({ from: r[2], names: [] }); edits.push([i, i + r[0].length, () => `$all($out[${m.ids[r[2]]}].x)`]); skip = i + r[0].length; return; }
    if (x === 'import' && before !== '.') { const rest = source.slice(i + 6).match(/^\s*(.)/)?.[1]; if (rest === '.') stop(file, 'import.meta does not exist in a page opened from a file'); if (rest === '(') stop(file, 'import() cannot load anything from a file. Use a plain import at the top, or await import() with the name of the file'); }
    if (x === 'await' && depth === 0) stop(file, 'await outside a function would hold up the whole page');
    if (depth || !/[;}"]/.test(before)) return; // only the start of a statement
    if (x === 'function') { const f = at(new RegExp(`function\\s*\\*?\\s*(${ID})`, 'y'), i); if (f) m.functions.add(f[1]); } if (x === 'let' || x === 'var') { const l = at(new RegExp(`(?:let|var)\\s+(${ID})`, 'y'), i); if (l) m.lets.add(l[1]); }
    if (x === 'import') { const r = at(new RegExp(`import\\s*(?:(${ID})\\s*,?\\s*)?(?:\\*\\s*as\\s+(${ID})|\\{([^}]*)\\})?\\s*(?:from\\s*)?(['"])([^'"\\n]+)\\4\\s*;?`, 'y'), i); if (!r) stop(file, `an import that cannot be read: ${source.slice(i, i + 60)}`); m.imports.push({ from: r[5], names: [...(r[1] ? [['default', r[1]]] : []), ...pairs(r[3] ?? '')], all: r[2] }); edits.push([i, i + r[0].length, '']); skip = i + r[0].length; }
    if (x === 'export') { let r;
      if (r = at(new RegExp(`export\\s*\\*\\s*(?:as\\s+(${ID})\\s*)?from\\s*(['"])([^'"\\n]+)\\2\\s*;?`, 'y'), i)) { if (r[1]) { m.from.push({ from: r[3], names: [['*', r[1]]] }); give(r[1], null); } else m.stars.push(r[3]); edits.push([i, i + r[0].length, '']); skip = i + r[0].length; }
      else if (r = at(/export\s*\{([^}]*)\}\s*(?:from\s*(['"])([^'"\n]+)\2)?\s*;?/y, i)) { if (r[3]) { m.from.push({ from: r[3], names: pairs(r[1]) }); for (const [, b] of pairs(r[1])) give(b, null); } else for (const [a, b] of pairs(r[1])) give(b, a); edits.push([i, i + r[0].length, '']); skip = i + r[0].length; }
      else if (r = at(/export\s+default\s+/y, i)) { if (at(new RegExp(`(?:async\\s+)?(?:function|class)\\s*\\*?\\s+(?!extends)${ID}`, 'y'), i + r[0].length)) stop(file, 'export default with a name of its own: export it first and name it afterwards'); give('default', '$default'); edits.push([i, i + r[0].length, 'const $default = ']); }
      else if (r = at(new RegExp(`export\\s+(?=(?:async\\s+)?(function|class)\\s*\\*?\\s*(${ID}))`, 'y'), i)) { give(r[2], r[2]); if (r[1] === 'function') m.functions.add(r[2]); edits.push([i, i + r[0].length, '']); skip = i + r[0].length + r[1].length; }
      else if (r = at(/export\s+(?=(const|let|var)\s)/y, i)) { if (r[1] !== 'const') stop(file, `export ${r[1]}: a value that changes after it was exported cannot be handed on`); edits.push([i, i + r[0].length, '']); names = true; want = true; skip = i + r[0].length + 5; }
      else stop(file, `an export that cannot be read: ${source.slice(i, i + 60)}`); }
  });
  for (const [, a] of m.exports) if (a && m.lets.has(a)) { const n = source.match(new RegExp(`(?<![\\w$.])${a.replace(/\$/g, '\\$')}\\s*(?:=(?!=)|\\+\\+|[-+*/|&]=)`, 'g'))?.length ?? 0; if (n > 1) stop(file, `"${a}" is exported and changes later`); }
  m.ids = {}; m.render = () => { let out = '', p = 0; for (const [a, b, t] of [...edits, ...cut].sort((x, y) => x[0] - y[0])) { if (a < p) continue; out += source.slice(p, a) + (typeof t === 'function' ? t() : t); p = b; } return (out + source.slice(p)).replace(/[ \t]+$/gm, '').replace(/\n{2,}/g, '\n').trim(); }; m.code = m.render(); return m;
}

export function bundle(entry, map = {}, virtual = {}) {
  const mods = new Map(), order = [], lower = new Map(), read = f => virtual[f] ?? readFileSync(f, 'utf8');
  const find = (from, spec) => { const f = map[spec] ?? (/^\.\.?\//.test(spec) ? resolve(dirname(from), spec) : null); if (!f) stop(from, `imports "${spec}", which is neither a file nor in the page's import map`); if (!(f in virtual) && !existsSync(f)) stop(from, `imports "${spec}", which does not exist`); if (!f.endsWith('.js') && !(f in virtual)) stop(from, `imports "${spec}", which is not a script`); return f; };
  (function visit(f) { if (mods.has(f)) return; const low = f.toLowerCase(); if (lower.has(low)) stop(f, `has the same name as ${short(lower.get(low))} except for capitals`); lower.set(low, f);
    const m = parse(f, read(f)); mods.set(f, m); if (!f.includes(`${sep}node_modules${sep}`) && /(?<![\w.$])(?:fetch\s*\(|new\s+(?:Shared)?Worker\s*\(|importScripts\s*\()/.test(fromBlob(m.code))) stop(f, 'uses fetch or a worker, which a page opened from a file may not');
    for (const x of [...m.imports, ...m.from]) x.file = find(f, x.from); m.stars = m.stars.map(s => find(f, s)); 
    // In the order in which they are written, like a browser.
    for (const g of [...new Set([...m.imports, ...m.from].map(x => x.file).concat(m.stars))].sort((a, b) => pos(m, f, a) - pos(m, f, b))) visit(g); m.id = order.push(m) - 1; })(entry);
  function pos(m, f, g) { const x = [...m.imports, ...m.from].find(x => x.file === g); return x ? read(f).indexOf(x.from) : 1e9; }
  const names = (f, seen = new Set()) => { if (seen.has(f)) return new Map(); seen.add(f); const m = mods.get(f), out = new Map(); for (const s of m.stars) for (const [k, v] of names(s, seen)) if (k !== 'default') { if (out.has(k) && out.get(k) !== v) stop(f, `gets "${k}" from both ${short(out.get(k))} and ${short(v)}`); out.set(k, v); } for (const [k, v] of m.exports) { const x = v === null && m.from.find(x => x.names.some(n => n[1] === k)); out.set(k, x ? x.names.find(n => n[1] === k)[0] === '*' ? f : names(x.file).get(x.names.find(n => n[1] === k)[0]) : f); } return out; };
  for (const m of order) for (const x of [...m.imports, ...m.from]) { const has = names(x.file); for (const [a] of x.names) if (a !== '*' && !has.has(a)) stop(m.file, `imports "${a}" from ${short(x.file)}, which does not export it`); }
  const key = k => JSON.stringify(k), obj = L => `{ ${L.map(([a, b]) => `${key(a)}: ${b}`).join(', ')} }`;
  for (const m of order) { for (const x of m.imports) m.ids[x.from] = mods.get(x.file).id; m.code = m.render(); }
  const parts = order.map(m => { const taken = new Set(), locals = []; for (const x of m.imports) for (const n of [...x.names.map(n => n[1]), ...(x.all ? [x.all] : [])]) { if (taken.has(n)) stop(m.file, `imports two things called "${n}"`); taken.add(n); locals.push(n); }
    const id = f => mods.get(f).id, own = [...m.exports].filter(([, a]) => a), early = own.filter(([, a]) => m.functions.has(a)), late = own.filter(([, a]) => !m.functions.has(a)), head = [];
    if (locals.length) head.push(`let ${locals.join(', ')};`); for (const x of m.imports) if (x.names.length || x.all) head.push(`$on(${id(x.file)}, $x => { ${x.names.map(([a, b]) => `${b} = $x[${key(a)}];`).join(' ')}${x.all ? ` ${x.all} = $all($x);` : ''} });`);
    for (const x of m.from) head.push(`$on(${id(x.file)}, $x => $give(${m.id}, ${obj(x.names.map(([a, b]) => [b, a === '*' ? '$all($x)' : `$x[${key(a)}]`]))}));`); for (const s of m.stars) head.push(`$on(${id(s)}, $x => { const { default: $_, ...$r } = $x; $give(${m.id}, $r); });`);
    if (early.length) head.push(`$give(${m.id}, ${obj(early)});`);
    const code = `// ${short(m.file)}\n$mods.push(function* () {\n${head.join('\n')}\nyield;\n${m.code}\n${late.length ? `;$give(${m.id}, ${obj(late)});\n` : ''}});`;
    try { new vm.Script(`'use strict'; const $mods = [];\n${code}`); } catch (e) { stop(m.file, `after joining: ${e.message}. Two things in this file may have the same name`); } return code; });
  const js = `'use strict';\n(() => {\nconst $mods = [], $out = Array.from({ length: ${order.length} }, () => ({ x: {}, on: [] }));
// Browsers list what "import * as" gives in alphabetical order, and code may rely on it.
const $all = x => Object.freeze(Object.assign(Object.create(null), Object.fromEntries(Object.keys(x).sort().map(k => [k, x[k]]))));
const $on = (i, f) => { $out[i].on.push(f); f($out[i].x); }, $give = (i, o) => { let n = 0; for (const k in o) if (o[k] !== undefined && $out[i].x[k] !== o[k]) { $out[i].x[k] = o[k]; n++; } if (n) for (const f of $out[i].on) f($out[i].x); };
${parts.join('\n')}\nconst $run = $mods.map(m => m()); for (const r of $run) r.next(); for (const r of $run) r.next();\n})();`;
  return { js: js.replace(/<\/(script)/gi, '<\\/$1').replace(/<!--/g, '<\\!--'), files: order.map(m => short(m.file)) };
}

export function page(file) {
  let html = readFileSync(file, 'utf8'), files = []; const dir = dirname(file), attr = (t, k) => t.match(new RegExp(`\\b${k}\\s*=\\s*(?:"([^"]*)"|'([^']*)'|([^\\s>]+))`))?.slice(1).find(x => x !== undefined), map = {}, scripts = [], fonts = new Set();
  const three = () => { const f = resolve(ROOT, 'node_modules/three/LICENSE'); return existsSync(f) ? `<!--\nthree.js\n${readFileSync(f, 'utf8').trim().replace(/--+/g, m => m.split('').join(' '))}\n-->\n` : stop(f, 'the licence of three.js is missing'); };
  const local = u => resolve(u.startsWith('/') ? ROOT : dir, u.replace(/^\//, ''));
  html = html.replace(/<script\b([^>]*)>([\s\S]*?)<\/script>/gi, (_, a, body) => { const type = attr(a, 'type'), src = attr(a, 'src');
    if (type === 'importmap') { for (const [k, v] of Object.entries(JSON.parse(body).imports)) map[k] = local(v); return ''; } if (type !== 'module') stop(file, 'has a script that is not a module'); if (src && /^[a-z]+:/i.test(src)) stop(file, `loads ${src} from elsewhere`);
    scripts.push(src ? { file: local(src) } : { file: resolve(dir, '$page.js'), body }); return '\u0000'; });
  if (scripts.length !== 1) stop(file, `has ${scripts.length} module scripts, and needs exactly one`);
  html = html.replace(/<link\b[^>]*>/gi, t => { const href = attr(t, 'href') ?? ''; if (href.startsWith('data:')) return t; if (attr(t, 'rel') !== 'stylesheet') stop(file, `links to ${href}`); const f = local(href); if (!existsSync(f)) stop(file, `links to ${href}, which does not exist`); if (/@import/.test(readFileSync(f, 'utf8'))) stop(f, 'uses @import'); files.push(short(f));
    const css = readFileSync(f, 'utf8').replace(/url\(\s*(['"]?)([^'")]+)\1\s*\)/g, (t, _, u) => { if (/^(data:|#)/.test(u)) return t; const g = resolve(dirname(f), u), kind = MIME[u.split('.').pop()]; if (/^[a-z]+:|^\/\//i.test(u) || !kind) stop(f, `loads ${u}, which cannot be put into the page`); if (!existsSync(g)) stop(f, `loads ${u}, which does not exist`); files.push(short(g)); if (kind.startsWith('font')) fonts.add(dirname(g)); return `url(data:${kind};base64,${readFileSync(g).toString('base64')})`; }); return `<style>\n${css}\n</style>`; });
  const other = html.match(/<[^>]*\b(?:src|srcset)\s*=\s*["']?(?!data:)[^>]*>/i); if (other) stop(file, `loads something else: ${other[0].slice(0, 80)}`);
  const s = scripts[0], b = bundle(s.file, map, s.body !== undefined ? { [s.file]: s.body } : {}); if (!existsSync(s.file) && s.body === undefined) stop(file, 'its script does not exist');
  html = html.replace('\u0000', () => `<script>\n${b.js}\n</script>`); if (b.files.some(f => f.includes('three'))) html = html.replace(/(<!doctype[^>]*>\s*)/i, (_, d) => d + three());
  // A font travels with its licence.
  for (const d of fonts) { const L = readdirSync(d).filter(x => /licen[cs]e|\bofl\b/i.test(x)); if (!L.length) stop(d, 'has fonts and no licence file'); html = html.replace(/(<!doctype[^>]*>\s*)/i, (_, t) => `${t}<!--\n${L.map(x => readFileSync(resolve(d, x), 'utf8').trim().replace(/--+/g, m => m.split('').join(' '))).join('\n\n')}\n-->\n`); }
  if (/\bfile:\/\/|[A-Z]:[\\/]Users[\\/]|\/home\/\w+\//.test(html)) stop(file, 'a path of this computer ended up in the page'); return { html, files: [...files, ...b.files] };
}

if (process.argv[1] === fileURLToPath(import.meta.url)) { const from = resolve(process.argv[2] ?? resolve(ROOT, 'play/index.html')), to = resolve(process.argv[3] ?? resolve(ROOT, 'build/sonderkokt.html'));
  try { const { html, files } = page(from); mkdirSync(dirname(to), { recursive: true }); writeFileSync(to, html); console.log(`${short(to)}: ${files.length} files, ${(html.length / 1e6).toFixed(1)} MB. Open it with a double click.`); } catch (e) { console.error('No build. ' + e.message); process.exit(1); } }
