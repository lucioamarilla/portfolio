/* Terminal. */

import * as THREE from 'three';
import { createFileSystem } from './filesystem.js';
import { $, button, el, fields, table } from '../lib/dom.js';

/** Dibuja unas letras con caracteres, al estilo de los logos de fastfetch. */
function asciiLetters(text, cols = 30, rows = 14) {
  const canvas = document.createElement('canvas'), k = 4;
  canvas.width = cols * k; canvas.height = rows * k * 2;
  const ctx = canvas.getContext('2d', { willReadFrequently: true });
  ctx.font = `700 ${rows * k * 2.1}px "Archivo Narrow", sans-serif`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText(text, canvas.width / 2, canvas.height * 0.54, canvas.width);
  const { data } = ctx.getImageData(0, 0, canvas.width, canvas.height), ramp = " .',:;clo";
  let out = '';
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      let sum = 0;
      for (let y = 0; y < k * 2; y++) for (let x = 0; x < k; x++) sum += data[((r * k * 2 + y) * canvas.width + c * k + x) * 4 + 3];
      out += ramp[Math.round(sum / (255 * k * k * 2) * (ramp.length - 1))];
    }
    out += '\n';
  }
  return out.replace(/\s+$/, '');
}

export function createTerminal(data, { reducedMotion, onExit, onPowerOff, onNetwork, onKey, onProject }) {
  const MAX_BLOCKS = 200;
  const screen = $('screen'), output = $('output'), form = $('prompt'), input = $('command');
  const { user, host, welcome, startup, quick, help } = data.terminal;
  const history = [];
  let historyIndex = 0, draft = '', job = null;

  
  /** Las dos líneas de mi prompt: fecha y carpeta arriba, usuario y comando abajo. */
  const now = () => { const d = new Date(), f = (o) => d.toLocaleDateString('es-AR', o).replace('.', ''); return `${f({ weekday: 'short' })} ${d.getDate()} ${f({ month: 'short' })} - ${d.toLocaleTimeString('es-AR', { hour: '2-digit', minute: '2-digit', hour12: false })}`; };
  const promptTop = () => el('div', {}, el('span', { class: 'seg date' }, now()), el('span', { class: 'seg path' }, '~'));
  const promptUser = () => el('span', { class: 'seg user' }, `${user}@${host}`);
  const scrollToEnd = () => { screen.scrollTop = screen.scrollHeight; };

  /** Si la salida del último comando no entra entera, la muestra desde el principio. */
  function settleScroll() {
    scrollToEnd();
    const last = output.querySelector('.echo:nth-last-child(2)');
    if (!last) return;
    const offset = last.getBoundingClientRect().top - screen.getBoundingClientRect().top;
    if (offset < 0) screen.scrollTop += offset - 6;
  }

  function print(...nodes) {
    const block = el('div', { class: 'block stack' }, ...nodes);
    output.append(block);
    while (output.childElementCount > MAX_BLOCKS) output.firstElementChild.remove();
    scrollToEnd();
    return block;
  }

  function echo(line) {
    output.append(el('div', { class: 'echo' }, promptTop(), el('div', { class: 'line' }, promptUser(), el('span', {}, line))));
    scrollToEnd();
  }

  const error = (text) => print(el('p', { class: 'alert' }, text));
  /** Texto clickeable que ejecuta un comando. */
  const runnable = (label, command) => button(label, () => launch(command), 'run');
  const files = createFileSystem(data, runnable);

  
  const isDir = (entry) => typeof entry === 'object';

  function resolve(path) {
    const parts = path.replace(/^~?\//, '').split('/').filter((p) => p && p !== '.');
    return parts.reduce((dir, part) => (dir && isDir(dir) && Object.hasOwn(dir, part) ? dir[part] : undefined), files);
  }

  function listing(dir, prefix) {
    return el('div', { class: 'files' }, ...Object.entries(dir).map(([name, entry]) =>
      isDir(entry) ? runnable(`${name}/`, `ls ${prefix}${name}/`) : runnable(name, `cat ${prefix}${name}`)));
  }

  /* ---------- Comandos ----------
     Reciben los argumentos y `task`, que permite pausar (y cancelar con Ctrl+C). */

  const commands = {
    help() {
      print(fields(Object.entries(help).map(([name, text]) => [runnable(name, name), text])),
        el('p', { class: 'dim' }, 'Flechas: historial. Tab: autocompletar. Ctrl+C: cancelar.'));
    },

    whoami() {
      const { name, role, focus, summary, location, availability, lookingFor } = data.profile;
      print(el('h3', { class: 'accent' }, name), el('p', {}, role), el('p', {}, summary),
        fields([['Enfoque', focus.join(', ')], ['Busco', lookingFor], ['Ubicación', location], ['Disponibilidad', availability]]));
    },

    ls([path = '']) {
      const entry = resolve(path);
      if (entry === undefined) return error(`ls: ${path}: no existe el archivo o la carpeta`);
      if (!isDir(entry)) return print(el('p', {}, path));
      const clean = path.replace(/^~?\/|^\.\/?|\/+$/g, '');
      print(listing(entry, clean ? `${clean}/` : ''));
    },

    cat([path]) {
      if (!path) return error('cat: falta el nombre del archivo. Probá: cat sobre_mi.txt');
      const entry = resolve(path);
      if (entry === undefined) return error(`cat: ${path}: no existe el archivo. Con ls ves los disponibles.`);
      if (isDir(entry)) return error(`cat: ${path}: es una carpeta. Probá: ls ${path}`);
      print(...entry().filter(Boolean));
      if (/^(~?\/)?proyectos\/|^papel-misionero/.test(path)) onProject();
    },

    projects() {
      print(...data.projects.map((p) => el('div', {},
        runnable(p.name, `cat proyectos/${p.id}.md`), el('span', { class: 'm' }, `  ${p.area}`), el('p', {}, p.summary))));
    },

    neofetch() {
      const { equipo, stack, banner } = data.specs;
      const group = (tone, title, entries, value = '') => el('div', { class: tone }, el('h4', {}, title, el('span', { style: 'color:var(--t-text)' }, value && `  ${value}`)), ...entries.map(([k, v]) => el('p', {}, el('span', {}, `${k}: ${v}`))));
      const { Sistema, Escritorio, ...parts } = equipo;
      print(el('div', { class: 'neofetch' },
        el('pre', { 'aria-hidden': 'true' }, asciiLetters(banner)),
        el('div', {},
          group('y', 'DISTRO', [], Sistema), group('b', 'DE/WM', [], Escritorio),
          group('g', 'EQUIPO', Object.entries(parts)), group('m', 'STACK', Object.entries(stack)),
          el('div', { class: 'swatches', 'aria-hidden': 'true' }, ...['--t-dim', '--t-red', '--t-green', '--t-yellow', '--t-blue', '--t-magenta', '--t-cyan', '--t-text'].map((c) => el('span', { style: `color:var(${c})` }, '●'))))));
    },

    async nmap(_, task) {
      const { target, ports, result, disclaimer } = data.scan;
      const bar = el('p', { class: 'accent' });
      const block = print(el('p', {}, `Escaneando ${target}`), bar);
      for (let i = 0; i <= 20; i++) {
        bar.textContent = `[${'█'.repeat(i)}${'░'.repeat(20 - i)}] ${i * 5}%`;
        await task.sleep(60);
      }
      const list = table(['PUERTO', 'ESTADO', 'SERVICIO', 'INFO'], []);
      block.append(list);
      for (const { port, state, service, info } of ports) {
        const tone = state === 'open' ? 'accent' : 'alert';
        list.tBodies[0].append(el('tr', {}, el('td', {}, port), el('td', { class: tone }, state), el('td', {}, service), el('td', { class: 'dim' }, info)));
        scrollToEnd();
        await task.sleep(220);
      }
      block.append(el('p', {}, result), el('p', { class: 'dim' }, disclaimer));
      scrollToEnd();
    },

    /** Entra a la red en 3D. */
    red() {
      print(el('p', {}, `Entrando a ${data.network.site.title}`));
      onNetwork(null);
    },

    ping([name = '']) {
      const plain = (t) => t.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
      const { buildings } = data.network.site;
      const found = name && buildings.find((b) => plain(b.name).includes(plain(name)) || Object.values(b.switches).includes(name));
      const internet = ['internet', data.network.site.carriers.A.ip, data.network.site.carriers.B.ip].includes(plain(name));
      if (!found && !internet) {
        error(name ? `ping: ${name}: no está en la red de Papel Misionero` : 'ping: falta el destino');
        return print(el('p', { class: 'dim' }, 'Destinos disponibles:'), el('div', { class: 'files' }, ...[...buildings.map((b) => b.id), 'internet'].map((id) => runnable(id, `ping ${id}`))));
      }
      print(el('p', {}, 'Entrando a la red para seguir al paquete'));
      onNetwork(found ? found.id : 'internet');
    },

    async poweroff(_, task) {
      print(el('p', {}, 'Apagando'));
      await task.sleep(500);
      onPowerOff();
    },

    clear() { output.replaceChildren(); },
    exit() { onExit(); }
  };
  // Alias ocultos
  commands.scan = commands.nmap;
  commands.shutdown = commands.poweroff;
  for (const name of ['contacto', 'experiencia', 'educacion']) commands[name] = () => commands.cat([`${name}.txt`]);

  
  function createTask() {
    const task = {
      cancelled: false,
      async sleep(ms) {
        if (!reducedMotion.matches) await new Promise((done) => setTimeout(done, ms));
        if (task.cancelled) throw task;
      }
    };
    return task;
  }

  function cancel() {
    if (!job) return;
    job.cancelled = true;
    job = null;
    form.classList.remove('is-busy');
    print(el('p', { class: 'dim' }, '^C'));
  }

  async function run(line) {
    cancel(); // un comando nuevo reemplaza al que estaba corriendo
    line = line.trim();
    echo(line);
    if (!line) return;
    if (history.at(-1) !== line) history.push(line);
    historyIndex = history.length;
    draft = '';

    const [name, ...args] = line.split(/\s+/);
    const key = name.toLowerCase();
    if (!Object.hasOwn(commands, key)) {
      error(`${name}: comando no encontrado. Escribí help para ver la lista.`);
      return;
    }
    const task = job = createTask();
    form.classList.add('is-busy');
    try {
      await commands[key](args, task);
    } catch (reason) {
      if (reason !== task) throw reason; // la cancelación no es un error
    } finally {
      if (job === task) {
        job = null;
        form.classList.remove('is-busy');
        settleScroll();
      }
    }
  }

  /** En táctil no toma el foco solo, para no abrir el teclado encima. */
  function focus() {
    if (window.matchMedia('(pointer: fine)').matches) input.focus({ preventScroll: true });
  }

  /** Para botones: ejecuta y deja el cursor listo para seguir escribiendo. */
  function launch(command) {
    run(command);
    focus();
  }

  
  function setInput(value) {
    input.value = value;
    input.setSelectionRange(value.length, value.length);
  }

  function browseHistory(step) {
    if (historyIndex === history.length) draft = input.value;
    historyIndex = THREE.MathUtils.clamp(historyIndex + step, 0, history.length);
    setInput(history[historyIndex] ?? draft);
  }

  function autocomplete() {
    const value = input.value.trimStart();
    const cut = value.lastIndexOf(' ') + 1;
    const head = value.slice(0, cut), word = value.slice(cut);
    let options;
    if (!cut) {
      options = Object.keys(help).map((name) => `${name} `);
    } else {
      const folder = word.slice(0, word.lastIndexOf('/') + 1);
      const dir = resolve(folder);
      options = dir && isDir(dir) ? Object.entries(dir).map(([name, entry]) => `${folder}${name}${isDir(entry) ? '/' : ''}`) : [];
    }
    const matches = options.filter((o) => o.startsWith(word));
    if (!matches.length) return;
    let common = matches[0];
    while (!matches.every((m) => m.startsWith(common))) common = common.slice(0, -1);
    if (matches.length > 1 && common === word) { // ambiguo: muestra las opciones
      echo(input.value);
      print(el('div', { class: 'files dim' }, ...matches.map((m) => el('span', {}, m))));
    }
    setInput(head + common);
  }

  input.addEventListener('keydown', (event) => {
    onKey(event.code);
    const ctrl = event.ctrlKey && !event.altKey && !event.metaKey;
    if (event.key === 'ArrowUp') browseHistory(-1);
    else if (event.key === 'ArrowDown') browseHistory(1);
    else if (event.key === 'Tab' && !event.shiftKey && input.value.trim()) autocomplete(); // vacío: Tab navega normal
    else if (ctrl && event.key === 'l') commands.clear();
    else if (ctrl && event.key === 'c' && input.selectionStart === input.selectionEnd && window.getSelection().isCollapsed) {
      if (job) cancel(); else { echo(`${input.value}^C`); setInput(''); }
    } else return;
    event.preventDefault();
  });

  input.addEventListener('input', scrollToEnd); // al escribir, vuelve a la línea del prompt
  document.addEventListener('keydown', (event) => { // las demás teclas también se hunden en el teclado 3D
    if (event.target !== input && document.body.classList.contains('is-seated')) onKey(event.code);
  });

  form.addEventListener('submit', (event) => {
    event.preventDefault();
    if (job) return;
    const line = input.value;
    setInput('');
    run(line);
  });

  // Clic en cualquier parte vacía de la terminal: foco al input (sin romper la selección de texto)
  screen.addEventListener('click', (event) => {
    if (!event.target.closest('a, button') && window.getSelection().isCollapsed) input.focus({ preventScroll: true });
  });

  form.prepend(promptTop());
  form.querySelector('.line').prepend(promptUser());
  setInterval(() => { if (!job) form.firstElementChild.replaceWith(promptTop()); }, 30000);
  $('quick').append(...Object.entries(quick).map(([label, command]) => button(label, () => launch(command), '')));

  /** Sesión nueva: es lo que se ve cada vez que se prende la PC. */
  function reset() {
    cancel();
    output.replaceChildren();
    print(el('p', {}, welcome));
    if (startup) run(startup);
    history.length = historyIndex = 0; // el comando inicial no cuenta como historial
    setInput('');
  }
  reset();

  return { run, launch, focus, settleScroll, reset };
}
