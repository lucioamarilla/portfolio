/* Revisa los módulos sin abrir el navegador: imports que no existen, ciclos y capas cruzadas.
   Uso: node tools/check-modules.mjs */

import { build } from './build-local.mjs';
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { dirname, join, normalize, relative } from 'node:path';

const ROOT = join(import.meta.dirname, '..', 'js');
const files = readdirSync(ROOT, { recursive: true }).filter((f) => f.endsWith('.js') && f !== 'local.js');
const source = Object.fromEntries(files.map((f) => [f, readFileSync(join(ROOT, f), 'utf8')]));
const exported = (f) => new Set([...source[f].matchAll(/^export (?:async )?(?:const|let|function\*?|class) (?:\{([^}]+)\}|([\w$]+))/gm)].flatMap((m) => (m[1] ?? m[2]).split(',').map((s) => s.trim())));

// De qué carpetas puede importar cada una
const ALLOWED = {
  data: ['data'], lib: ['lib'], engine: ['lib', 'engine'], figures: ['lib', 'engine', 'figures'], character: ['lib', 'engine', 'character'],
  landing: ['lib', 'engine', 'figures', 'character', 'landing'],
  room: ['lib', 'engine', 'figures', 'room'], computer: ['lib', 'engine', 'room', 'controls', 'computer'],
  controls: ['lib', 'engine', 'character', 'room', 'controls'], network: ['lib', 'engine', 'character', 'controls', 'room', 'network'],
  'room-app': ['lib', 'engine', 'figures', 'character', 'room', 'controls', 'computer', 'network', 'room-app']
};
const problems = [], graph = {};
for (const file of files) {
  graph[file] = [];
  const layer = file.includes('/') ? file.split('/')[0] : null;
  for (const [, names, from] of source[file].matchAll(/^import (?:\{([^}]+)\}|\* as \w+) from '(\.[^']+)'/gm)) {
    const target = normalize(join(dirname(file), from));
    if (!existsSync(join(ROOT, target))) { problems.push(`${file}: no existe ${from}`); continue; }
    graph[file].push(target);
    const has = exported(target);
    for (const name of (names ?? '').split(',').map((s) => s.trim().split(' as ')[0]).filter(Boolean)) {
      if (!has.has(name)) problems.push(`${file}: ${target} no exporta ${name}`);
      if (source[file].split(new RegExp(`(?<![\\w$]|[^.]\\.)${name.replace('$', '\\$')}(?![\\w$])`)).length < 3) problems.push(`${file}: ${name} no se usa`);
    }
    if (layer && !ALLOWED[layer]?.includes(target.split('/')[0])) problems.push(`${file}: la capa ${layer} no puede importar ${target}`);
  }
}
const done = new Set();
(function visit(file, path) {
  if (path.includes(file)) { problems.push(`ciclo: ${[...path.slice(path.indexOf(file)), file].join(' > ')}`); return; }
  if (done.has(file)) return;
  graph[file].forEach((next) => visit(next, [...path, file]));
  done.add(file);
}).call(null, 'main.js', []);
files.forEach((f) => { if (!done.has(f)) (function visit(file, path) { if (path.includes(file)) problems.push(`ciclo en ${file}`); else if (!done.has(file)) { graph[file].forEach((n) => visit(n, [...path, file])); done.add(file); } })(f, []); });

if (!existsSync(join(ROOT, 'local.js')) || readFileSync(join(ROOT, 'local.js'), 'utf8') !== build()) problems.push('js/local.js quedó viejo: correr node tools/build-local.mjs');

const longest = files.map((f) => [source[f].split('\n').length, f]).sort((a, b) => b[0] - a[0]).slice(0, 3);
console.log(`${files.length} módulos. Los más largos: ${longest.map(([n, f]) => `${relative('.', f)} (${n})`).join(', ')}`);
if (problems.length) { console.error(problems.join('\n')); process.exit(1); }
console.log('Sin problemas.');
