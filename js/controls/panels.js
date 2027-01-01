/* Papeles del cuarto. */

import { $, button, el, link } from '../lib/dom.js';

/** Lo que cuenta cada objeto. Cada tema está en un papel distinto (ver `data-paper` en el CSS). */
export function createCard(data, { onNetwork }) {
  const { gamepad, ui, projects, experience, education, contact, tech } = data;
  const card = $('card'), paper = card.firstElementChild;
  const close = () => card.classList.remove('is-visible');
  const list = (items) => el('ul', { class: 'lines' }, ...items.map((t) => el('li', {}, t)));

  function open(kind, title, ...content) {
    card.dataset.paper = kind;
    paper.replaceChildren(el('button', { type: 'button', class: 'close', 'aria-label': ui.close, onclick: close }, 'x'), el('h2', {}, title), ...content.filter(Boolean));
    paper.scrollTop = 0;
    card.classList.add('is-visible');
  }

  function openProject(p) {
    open('impreso', p.name, el('p', {}, p.summary), el('p', { class: 'pen' }, p.stack.join(', ')), list(p.details), el('p', { class: 'note' }, p.status),
      p.model ? button(ui.inPC, () => { close(); onNetwork(); }, 'tape') : null,
      p.url ? el('p', {}, link('Código en GitHub', p.url)) : null,
      el('p', {}, button(ui.allProjects, openProjects, 'link')));
  }

  function openProjects() {
    open('cuaderno', ui.projects, el('ul', { class: 'choices' }, ...projects.map((p) => el('li', {}, el('button', { type: 'button', onclick: () => openProject(p) }, el('b', {}, p.name), el('small', {}, p.area))))));
  }

  function openTechnology(t) {
    const used = projects.filter((p) => p.stack.some((name) => t.stack.includes(name)));
    open('impreso', t.name, el('img', { class: 'figure', src: `assets/figures/${t.id}.webp`, alt: '', width: 160, height: 160 }), el('p', {}, t.note),
      used.length ? el('p', { class: 'note' }, `${ui.landing.usedIn} ${used.map((p) => p.name).join(', ')}.`) : null,
      el('p', {}, button(ui.allTech, () => cards.openTech(), 'link')));
  }

  const cards = {
    close, openProjects,
    get isOpen() { return card.classList.contains('is-visible'); },
    openTech: () => open('cuaderno', ui.landing.tech, el('ul', { class: 'choices' }, ...tech.map((t) => el('li', {}, el('button', { type: 'button', onclick: () => openTechnology(t) }, el('b', {}, t.name), el('small', {}, t.group)))))),
    openGamepad: () => open('nota', gamepad.title, list(gamepad.list)),
    openExperience: () => open('orden', ui.toolbox, ...experience.map((j) => el('article', { class: 'order' }, el('h3', {}, j.title), el('p', {}, j.place), el('p', {}, j.period), list(j.details)))),
    openEducation: () => open('impreso', ui.diploma,
      ...education.studies.map((s, i) => el('article', {}, el('h3', {}, el('span', i ? {} : { class: 'highlight' }, s.title)), el('p', { class: 'note' }, `${s.place}, ${s.period}`), s.note ? el('p', { class: 'pen' }, s.note) : null)),
      el('article', {}, el('h3', {}, ui.courses), list(education.courses)), el('article', {}, el('h3', {}, ui.languages), el('p', {}, education.languages))),
    openContact: () => open('ficha', ui.contact, ...contact.map((c) => el('article', {}, el('h3', {}, c.label), el('p', {}, link(c.text, c.url)))))
  };
  return cards;
}
