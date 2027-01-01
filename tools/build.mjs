/* Prepara dist/, que es lo que usa index.html: código y estilos juntos y comprimidos.
   Correr después de cambiar algo en js/, css/ o assets/:  npm install (una vez)  y  npm run build
   - main, landing y cuarto en archivos separados: se descarga solo el lado que se mira
   - local.js: todo en un solo script, para abrir index.html con doble clic (file:// no carga módulos)
   - portrait-1 y -2: los puntos del retrato, en dos tandas */

import { createHash } from 'node:crypto';
import { readFileSync, readdirSync, rmSync, mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';

const ROOT = join(import.meta.dirname, '..'), OUT = join(ROOT, 'dist');
const STYLES = ['tokens', 'base', 'scene', 'papers', 'desktop', 'network', 'landing'];
const FONTS = ['covered-by-your-grace-latin-400', 'mynerve-latin-400', 'archivo-narrow-latin-400', 'archivo-narrow-latin-700', 'fantasque-sans-mono-latin-700'];
const read = (path) => readFileSync(join(ROOT, path)), hash = (data) => createHash('sha256').update(data).digest('hex').slice(0, 8);

/** Cambia si cambió algo de lo que entra en dist/. */
export function fingerprint() {
  const sum = createHash('sha256');
  for (const dir of ['js', 'css']) for (const file of readdirSync(join(ROOT, dir), { recursive: true }).filter((f) => /\.\w+$/.test(f)).sort()) sum.update(file).update(read(`${dir}/${file}`));
  return sum.update(read('tools/portrait.bin')).update(read('tools/build.mjs')).digest('hex');
}

/** Ordena los puntos por zona y guarda, canal por canal, la diferencia con el anterior. Lo lee landing/portrait.js. */
function packPoints(source, from, to) {
  const total = source.readUInt32LE(4), count = to - from;
  const points = Array.from({ length: count }, (_, n) => {
    const i = from + n, p = [0, 1, 2].map((k) => Math.round(source.readInt16LE(8 + (i * 3 + k) * 2) / 8)), c = [0, 1, 2].map((k) => source[8 + total * 6 + i * 3 + k]);
    const row = Math.floor(p[1] / 51), column = Math.floor(p[0] / 51);
    return { p, c, row, column: row & 1 ? -column : column, tone: c[0] << 16 | c[1] << 8 | c[2] };
  }).sort((a, b) => a.row - b.row || a.column - b.column || a.tone - b.tone || a.p[0] - b.p[0]);
  const out = Buffer.alloc(count * 9);
  for (let k = 0; k < 3; k++) points.forEach(({ p, c }, i) => {
    const before = points[i - 1], step = p[k] - (before?.p[k] ?? 0), code = step << 1 ^ step >> 31;
    out[k * 2 * count + i] = code & 255; out[(k * 2 + 1) * count + i] = code >> 8;
    out[(6 + k) * count + i] = c[k] - (before?.c[k] ?? 0) & 255;
  });
  return out;
}

/** Saca comentarios y sangría de los shaders, que el compresor de código no toca. */
const shaders = (code) => code.replace(/(\/\* glsl \*\/\s*`)([^`]*)`/g, (_, open, glsl) => `${open}${glsl.replace(/\/\/[^\n]*/g, '').replace(/\/\*[\s\S]*?\*\//g, '').replace(/\n\s+/g, '\n')}\``);

async function run() {
  // ESBUILD y THREE: carpetas de esos paquetes, si no están en node_modules
  const load = async (name) => { const m = await import(name); return m.default ?? m; };
  const esbuild = await load(process.env.ESBUILD ? pathToFileURL(join(process.env.ESBUILD, 'lib/main.js')).href : 'esbuild'), three = process.env.THREE ?? join(ROOT, 'node_modules/three');
  const plugins = [{
    name: 'portfolio',
    setup(b) {
      b.onResolve({ filter: /^three$/ }, () => ({ path: join(three, 'build/three.module.js'), sideEffects: false }));
      b.onResolve({ filter: /^three\/addons\// }, ({ path }) => ({ path: join(three, 'examples/jsm', path.slice(13)), sideEffects: false }));
      b.onLoad({ filter: /portfolio\/js\/.*\.js$/ }, ({ path }) => ({ contents: shaders(readFileSync(path, 'utf8')) }));
    }
  }];
  rmSync(OUT, { recursive: true, force: true });
  mkdirSync(OUT);

  const source = read('tools/portrait.bin'), total = source.readUInt32LE(4), cut = Math.round(total * 0.55);
  const parts = { 'dist/portrait-1.bin': packPoints(source, 0, cut), 'dist/portrait-2.bin': packPoints(source, cut, total) };
  for (const [path, data] of Object.entries(parts)) writeFileSync(join(ROOT, path), data);

  const common = { entryPoints: [join(ROOT, 'js/main.js')], bundle: true, minify: true, target: 'es2022', legalComments: 'eof', plugins, logLevel: 'warning' };
  const { metafile } = await esbuild.build({ ...common, format: 'esm', splitting: true, outdir: OUT, entryNames: '[name]-[hash]', chunkNames: '[name]-[hash]', metafile: true, absWorkingDir: ROOT });
  const files = Object.fromEntries(Object.entries(parts).map(([path, data]) => [path, `data:application/octet-stream;base64,${data.toString('base64')}`]));
  await esbuild.build({ ...common, format: 'iife', outfile: join(OUT, 'local.js'), banner: { js: `((fetch)=>{` }, footer: { js: `})((url)=>{const files=${JSON.stringify(files)};return window.fetch(files[url]??url)});` } });

  const css = await esbuild.transform(STYLES.map((name) => read(`css/${name}.css`)).join('\n'), { loader: 'css', minify: true, target: 'es2022' });
  const style = `dist/site-${hash(css.code)}.css`;
  writeFileSync(join(ROOT, style), css.code);

  // Qué archivos necesita cada lado: se piden todos juntos, sin esperar a que uno nombre al otro
  const outputs = metafile.outputs, entry = (path) => Object.keys(outputs).find((o) => outputs[o].entryPoint === path);
  const reach = (...starts) => { const seen = new Set(); (function visit(o) { if (seen.has(o)) return; seen.add(o); outputs[o].imports.filter((i) => i.kind === 'import-statement').forEach((i) => visit(i.path)); }).call(null, starts[0]); starts.slice(1).forEach((s) => reach(s).forEach((o) => seen.add(o))); return [...seen]; };
  const main = entry('js/main.js'), page = reach(main, entry('js/landing/index.js'), entry('js/landing/scene.js')), room = reach(main, entry('js/room-app/index.js'));
  const [, hashes] = read('js/main.js').toString().match(/PAGE_HASHES = (\[[^\]]+\])/);
  const fonts = FONTS.map((f) => `assets/fonts/${f}-normal.woff2`);
  const block = `<!-- build -->
<link rel="stylesheet" href="${style}">
<script>
  // Generado por tools/build.mjs: pide de una vez lo que usa el lado que se va a ver
  if (location.protocol !== 'file:') {
    const page = ${hashes}.includes(location.hash), ask = (href, rel, as) => document.head.append(Object.assign(document.createElement('link'), { rel, href, crossOrigin: '', ...(as && { as }) }));
    (page ? ${JSON.stringify(page)} : ${JSON.stringify(room)}).forEach((f) => ask(f, 'modulepreload'));
    ${JSON.stringify(fonts)}.forEach((f) => ask(f, 'preload', 'font'));
    if (page) ['dist/portrait-1.bin', ...(innerWidth < 760 ? [] : ['dist/portrait-2.bin'])].forEach((f) => ask(f, 'preload', 'fetch'));
  }
</script>
<!-- /build -->`;
  const html = read('index.html').toString().replace(/<!-- build -->[\s\S]*<!-- \/build -->/, () => block).replace(/src: '[^']*' \} : \{ type: 'module', src: '[^']*'/, `src: 'dist/local.js' } : { type: 'module', src: '${main}'`);
  writeFileSync(join(ROOT, 'index.html'), html);
  writeFileSync(join(OUT, 'source.txt'), fingerprint());
  const size = (list) => `${Math.round(list.reduce((n, o) => n + outputs[o].bytes, 0) / 1024)} KB`;
  console.log(`dist/ listo. Código: página ${size(page)}, cuarto ${size(room)}, sin contar la compresión del servidor.`);
}

if (process.argv[1] === import.meta.filename) await run();
