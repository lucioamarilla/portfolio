/* Inventario de tecnologías, como el de un juego: casilleros, pieza en grande y su ficha. */

import { el } from '../lib/dom.js';

export function createInventory(tech, projects, texts) {
  const canvas = el('canvas', { class: 'item-canvas', 'aria-hidden': 'true' });
  const still = el('img', { class: 'item-still', alt: '', width: 160, height: 160 });
  const note = el('div', { class: 'item-note', 'aria-live': 'polite' });
  const slots = new Map(), listeners = [];
  let current = null;

  function select(item) {
    current = item;
    for (const [id, slot] of slots) slot.setAttribute('aria-pressed', String(id === item.id));
    still.src = `assets/figures/${item.id}.webp`;
    const used = projects.filter((p) => p.stack.some((name) => item.stack.includes(name)));
    note.replaceChildren(el('h3', {}, item.name), el('p', {}, item.note),
      used.length ? el('p', { class: 'used' }, `${texts.usedIn} ${new Intl.ListFormat('es').format(used.map((p) => p.name))}.`) : '');
    listeners.forEach((fn) => fn(item.id));
  }

  const groups = [...new Set(tech.map((t) => t.group))].map((group) => el('div', { class: 'item-group' },
    el('h3', {}, group),
    el('ul', {}, ...tech.filter((t) => t.group === group).map((item) => {
      const slot = el('button', { type: 'button', class: 'slot', 'aria-pressed': 'false', onclick: () => select(item) },
        el('img', { src: `assets/figures/${item.id}.webp`, alt: '', width: 160, height: 160, loading: 'lazy' }), el('span', {}, item.name));
      slots.set(item.id, slot);
      return el('li', {}, slot);
    }))));
  const node = el('div', { class: 'inventory' }, el('div', { class: 'item-list' }, ...groups),
    el('div', { class: 'item-view' }, el('div', { class: 'item-stage' }, still, canvas, el('p', { class: 'item-hint' }, texts.turn)), note));
  select(tech[0]);
  return { node, canvas, onSelect(fn) { listeners.push(fn); fn(current.id); } };
}
