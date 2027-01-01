/* Utilidades de interfaz. Todo el texto entra por textContent / append:
   lo que escribe la visita nunca se interpreta como HTML. */

export const $ = (id) => document.getElementById(id);

/** el('p', { class: 'dim' }, 'texto', otroNodo) */
export function el(tag, props = {}, ...children) {
  const node = document.createElement(tag);
  for (const [key, value] of Object.entries(props)) {
    if (key === 'class') node.className = value;
    else if (key.startsWith('on')) node.addEventListener(key.slice(2), value);
    else node.setAttribute(key, value);
  }
  node.append(...children.filter((c) => c != null));
  return node;
}

export const button = (label, onclick, className = 'button') => el('button', { type: 'button', class: className, onclick }, label);

export function link(text, url, className = '') {
  if (!url) return el('span', {}, text);
  const external = url.startsWith('http') ? { target: '_blank', rel: 'noopener noreferrer' } : {};
  return el('a', { href: url, class: className, ...external }, text);
}

/** Lista clave / valor alineada en dos columnas. */
export const fields = (entries) => el('dl', { class: 'fields' }, ...entries.flatMap(([k, v]) => [el('dt', {}, k), el('dd', {}, v)]));

export function table(headers, rows) {
  return el('table', { class: 'ports' },
    el('thead', {}, el('tr', {}, ...headers.map((h) => el('th', { scope: 'col' }, h)))),
    el('tbody', {}, ...rows.map((row) => el('tr', {}, ...row.map((cell) => el('td', {}, cell))))));
}

export const show = (id, visible) => $(id).classList.toggle('is-visible', visible);

export const isTouch = window.matchMedia('(pointer: coarse)');
