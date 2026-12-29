// Node loader: every .js file in src/rules/<pack>/ is loaded. Files starting with _ are helpers and are skipped.
import { readdirSync } from 'node:fs'; import { buildRules } from './kernel/rules.js';
const root = new URL('./rules/', import.meta.url);
export const packs = () => readdirSync(root, { withFileTypes: true }).filter(d => d.isDirectory()).map(d => d.name).sort();
export async function load(names = packs(), opts) { const defs = []; for (const pack of names) for (const f of readdirSync(new URL(pack + '/', root)).filter(f => f.endsWith('.js') && !f.startsWith('_')).sort()) { const m = await import(new URL(`${pack}/${f}`, root)); if (!m.default) throw new Error(`${pack}/${f} has no default export`); for (const d of [m.default].flat()) defs.push({ ...d, pack }); } return buildRules(defs, opts); }
