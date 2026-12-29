// Writes src/packs.js: a fixed list of every rule file, for places without a file system. Run it after adding or removing a rule file.
import { readdirSync, readFileSync, writeFileSync } from 'node:fs'; import { fileURLToPath } from 'node:url';
const root = new URL('../src/rules/', import.meta.url), out = new URL('../src/packs.js', import.meta.url);
export function packList() {
  const L = readdirSync(root, { withFileTypes: true }).filter(d => d.isDirectory()).map(d => d.name).sort().flatMap(p => readdirSync(new URL(p + '/', root)).filter(f => f.endsWith('.js') && !f.startsWith('_')).sort().map(f => [p, f]));
  return `// Written by tools/packs.js. Do not edit.\n${L.map(([p, f], i) => `import r${i} from './rules/${p}/${f}';`).join('\n')}\nexport const DEFS = [${L.map(([p], i) => `['${p}', r${i}]`).join(', ')}].flatMap(([pack, d]) => [d].flat().map(x => ({ ...x, pack })));\n`;
}
export const packsOnDisk = () => readFileSync(out, 'utf8');
if (process.argv[1] === fileURLToPath(import.meta.url)) { writeFileSync(out, packList()); console.log('src/packs.js written'); }
