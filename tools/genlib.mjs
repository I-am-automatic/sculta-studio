import { evalPipe } from 'sculta-3d';
import fs from 'fs';

const files = ['p1', 'p2', 'p3', 'p4', 'p5', 'p6'];
let ALL = [];
for (const f of files) {
  try {
    const m = await import(`./lib/${f}.mjs`);
    const key = Object.keys(m)[0];
    ALL = ALL.concat(m[key] || []);
  } catch (e) {
    if (!/Cannot find module/.test(String(e.message))) console.log('IMPORT FAIL', f, e.message);
  }
}
const only = process.argv[2] && !process.argv[2].startsWith('--') ? process.argv[2] : null;
const set = only ? ALL.filter((o) => o.cat.toLowerCase().includes(only.toLowerCase())) : ALL;

const seen = new Set();
const fails = [];
const rows = [];
for (const o of set) {
  if (seen.has(o.cat + '/' + o.name)) { fails.push([o.cat, o.name, 'DUPLICATE NAME']); continue; }
  seen.add(o.cat + '/' + o.name);
  const src = 'units("mm")\n' + o.code.join('\n');
  try {
    const r = await evalPipe(src);
    const parts = Object.entries(r.parts || {});
    const bad = parts.filter(([, p]) => !p.watertight);
    const nm = parts.filter(([, p]) => p.non_manifold_edges > 0);
    const sizes = parts.map(([, p]) => Math.max(...p.size));
    const big = Math.max(...sizes);
    if (!parts.length) fails.push([o.cat, o.name, 'NO PARTS']);
    else if (bad.length) fails.push([o.cat, o.name, 'NOT WATERTIGHT: ' + bad.map(([n]) => n).join(',')]);
    else if (nm.length) fails.push([o.cat, o.name, 'NM EDGES: ' + nm.map(([n]) => n).join(',')]);
    else if (big > 400) fails.push([o.cat, o.name, 'TOO BIG ' + Math.round(big) + 'mm']);
    rows.push({ cat: o.cat, name: o.name, parts: parts.length, tris: parts.reduce((a, [, p]) => a + p.tris, 0), wt: !bad.length });
  } catch (e) {
    fails.push([o.cat, o.name, 'BUILD ERROR: ' + String(e.message).split('\n')[0].slice(0, 160)]);
  }
}
console.log(`objects: ${rows.length}/${set.length} built, ${fails.length} failing`);
const byCat = {};
for (const r of rows) byCat[r.cat] = (byCat[r.cat] || 0) + 1;
console.log('by category:', JSON.stringify(byCat));
for (const f of fails) console.log('FAIL', f[0], '|', f[1], '|', f[2]);

if (process.argv.includes('--write')) {
  const out = ['// Built-in object library. Each entry is a Sculta-Pipe script that builds',
    '// watertight, editable parts from primitives. Generated from tools/genlib.mjs.',
    'export const LIBRARY = ['];
  for (const o of ALL) {
    out.push(`  { cat: ${JSON.stringify(o.cat)}, name: ${JSON.stringify(o.name)}, code: ${JSON.stringify(o.code.join('\n'))} },`);
  }
  out.push('];');
  out.push("export const LIB_CATS = ['All', ...Array.from(new Set(LIBRARY.map((o) => o.cat)))];");
  const outPath = (process.argv.find((a) => a.startsWith('--out=')) || '').split('=')[1] || '/home/sandbox/work/sculta-studio/assets/www/js/library.js';
  fs.writeFileSync(outPath, out.join('\n') + '\n');
  console.log('wrote library.js with', ALL.length, 'objects');
}
