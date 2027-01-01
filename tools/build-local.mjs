/* Arma js/local.js: el sitio en un solo script clásico, para abrir index.html con doble clic.
   Los navegadores no cargan módulos desde file://. En el servidor no se usa.
   Correr después de cambiar algo en js/ o assets/:  node tools/build-local.mjs */

import { readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { dirname, join, normalize } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..'), JS = join(ROOT, 'js');
const resolve = (from, to) => (to.startsWith('.') ? normalize(join(dirname(from), to)) : to);

function convert(path) {
  const needs = [], names = [];
  const code = readFileSync(join(JS, path), 'utf8')
    .replace(/^import\s+([\s\S]*?)\s+from\s+'([^']+)';/gm, (_, what, from) => {
      const id = resolve(path, from);
      needs.push(id);
      return `const ${what.startsWith('*') ? what.replace(/\*\s+as\s+/, '') : what.replace(/([\w$]+)\s+as\s+([\w$]+)/g, '$1: $2')} = need('${id}');`;
    })
    .replace(/^export\s+((?:async\s+)?(?:function\*?|const|class)\s+)([\w$]+)/gm, (_, kind, name) => { names.push(name); return kind + name; })
    .replace(/^export\s+(const\s+\{([^}]+)\})/gm, (_, whole, list) => { names.push(...list.split(',').map((n) => n.trim().split(':').pop().trim()).filter(Boolean)); return whole; })
    .replace(/\bimport\('([^']+)'\)/g, (_, to) => `load('${resolve(path, to)}')`);
  if (/^(import|export)\s/m.test(code)) throw new Error(`${path}: forma de import o export que este script no conoce`);
  return `'${path}': [${JSON.stringify(needs)}, (need, load, fetch) => {\n${code}\nreturn { ${names.join(', ')} };\n}]`;
}

export function build() {
  const files = readdirSync(JS, { recursive: true }).filter((f) => f.endsWith('.js') && f !== 'local.js').sort();
  const points = readFileSync(join(ROOT, 'assets/portrait.bin')).toString('base64');
  return `/* Generado por tools/build-local.mjs. No editar. */
(() => {
'use strict';
const files = { 'assets/portrait.bin': 'data:application/octet-stream;base64,${points}' };
const fetchLocal = (url) => window.fetch(files[url] ?? url);
const ready = new Map();
const need = (id) => { if (!ready.has(id)) ready.set(id, modules[id][1](need, load, fetchLocal)); return ready.get(id); };
const outside = (id, found = new Set(), seen = new Set()) => { if (seen.has(id)) return found; seen.add(id); if (modules[id]) modules[id][0].forEach((n) => outside(n, found, seen)); else found.add(id); return found; };
const load = async (id) => { await Promise.all([...outside(id)].map(async (n) => { if (!ready.has(n)) ready.set(n, await import(n)); })); return need(id); };
const modules = {
${files.map(convert).join(',\n')}
};
load('main.js');
})();
`;
}

if (process.argv[1] === fileURLToPath(import.meta.url)) { writeFileSync(join(JS, 'local.js'), build()); console.log('js/local.js listo'); }
