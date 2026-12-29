// Shows the game on this computer only: node play/serve.mjs [port], then open http://127.0.0.1:4330/
import { createServer } from 'node:http'; import { readFile, stat } from 'node:fs/promises'; import { fileURLToPath } from 'node:url'; import { resolve, sep, extname } from 'node:path';
const root = resolve(fileURLToPath(new URL('..', import.meta.url))), port = +(process.argv[2] || process.env.PORT || 4330), open = ['play', 'art', 'src', 'node_modules' + sep + 'three' + sep + 'build'];
const type = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8', '.json': 'application/json; charset=utf-8', '.png': 'image/png', '.jpg': 'image/jpeg', '.woff2': 'font/woff2' };
createServer(async (q, a) => {
  const no = (code, t) => { a.writeHead(code, { 'content-type': 'text/plain' }); a.end(t); };
  try { if (!/^(127\.0\.0\.1|localhost)(:\d+)?$/.test(q.headers.host || '')) return no(403, 'Only from this computer.'); if (q.method !== 'GET' && q.method !== 'HEAD') return no(405, 'Read only.'); let path = decodeURIComponent(new URL(q.url, 'http://x').pathname); if (path === '/') { a.writeHead(302, { location: '/play/' }); return a.end(); } if (path.endsWith('/')) path += 'index.html';
    const file = resolve(root, '.' + path), rel = file.slice(root.length + 1); if (!file.startsWith(root + sep) || !open.some(o => rel.startsWith(o + sep)) || rel.split(sep).some(s => s.startsWith('.')) || !type[extname(file)] || !(await stat(file)).isFile()) return no(404, 'Not here.');
    a.writeHead(200, { 'content-type': type[extname(file)], 'cache-control': 'no-cache', 'x-content-type-options': 'nosniff' }); a.end(q.method === 'HEAD' ? undefined : await readFile(file)); } catch { no(404, 'Not here.'); }
}).listen(port, '127.0.0.1', () => console.log(`http://127.0.0.1:${port}/`));
