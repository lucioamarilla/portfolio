/* El contenido de la página. No depende de Three.js. */

import { button, el, fields, link } from '../lib/dom.js';
import { createTopology } from './topology.js';

// En qué papel está anotado cada proyecto: [papel, columnas que ocupa]
const PAPERS = {
  argos: ['cuadriculada', 5], 'laboratorio-redes': ['rayada', 4], dotfiles: ['nota', 3], tfinder: ['lisa', 5],
  sgiu: ['ticket', 3], 're-cicla2': ['carton', 4], javier: ['cuadriculada', 6], 'agro-chat': ['rayada', 6]
};
const list = (items) => el('ul', { class: 'facts' }, ...items.map((t) => el('li', {}, t)));
const jump = (id, text, className) => el('a', { href: `#${id}`, class: className }, text);

export function createSections({ profile, contact, experience, education, projects, network, ui }, { inventory, onEnterRoom }) {
  const t = ui.landing, mail = contact.find((c) => c.url.startsWith('mailto:'));
  const section = (id, title, ...content) => el('section', { id, class: 'band' }, el('div', { class: 'inner' }, el('h2', {}, title), ...content));

  // El retrato ocupa `spot`, pero su lienzo es toda la entrada: los puntos andan sueltos por la pared
  const spot = el('div', { class: 'portrait-spot', 'aria-hidden': 'true' });
  const portrait = el('canvas', { class: 'portrait', role: 'img', 'aria-label': t.portrait });
  const wall = el('canvas', { class: 'hall-wall', 'aria-hidden': 'true' }), dado = el('canvas', { class: 'hall-dado', 'aria-hidden': 'true' });
  const hero = el('header', { class: 'hero' }, wall, dado, portrait, spot,
    el('nav', { 'aria-label': 'Secciones' }, ...t.nav.map(([id, text]) => jump(id, text, 'sticker')), button(ui.enterRoom, onEnterRoom, 'sticker')),
    el('h1', {}, ...profile.name.split(' ').map((word) => el('span', {}, `${word} `))),
    el('div', { class: 'hero-text' }, el('p', {}, profile.summary),
      el('div', { class: 'actions' }, jump('proyectos', t.seeProjects, 'tape is-main'), link(t.write, mail.url, 'tape'))));

  const projectBody = (p) => [el('p', {}, p.summary), el('p', { class: 'stack' }, p.stack.join(', ')), el('p', { class: 'state' }, p.status)];
  const code = (p) => (p.url ? el('p', {}, link(t.code, p.url)) : null);
  const [main, ...others] = projects;
  const work = section('proyectos', t.projects,
    el('article', { class: 'sheet-paper lead', 'data-paper': 'cuadriculada' },
      el('div', {}, el('h3', {}, main.name), ...projectBody(main), list(main.details), code(main)),
      createTopology(network.site)),
    el('div', { class: 'papers' }, ...others.map((p) => {
      const [paper, span] = PAPERS[p.id] ?? ['lisa', 6];
      return el('article', { class: 'sheet-paper', 'data-paper': paper, style: `--span: ${span}` }, el('h3', {}, p.name), ...projectBody(p), el('details', {}, el('summary', {}, t.details), list(p.details)), code(p));
    })));

  const jobs = section('experiencia', t.experience,
    el('div', { class: 'orders' }, ...experience.map((job) => el('article', { class: 'sheet-paper work-order', 'data-paper': 'orden' },
      el('h3', {}, job.title), el('p', {}, job.place), el('p', {}, job.period), list(job.details)))),
    el('h2', { id: 'estudios' }, t.studies),
    el('div', { class: 'sheet-paper studies', 'data-paper': 'lisa' },
      el('div', {}, ...education.studies.map((s) => el('article', {}, el('h3', {}, s.title), el('p', {}, `${s.place}, ${s.period}`), s.note ? el('p', { class: 'pen' }, s.note) : null))),
      el('div', {}, el('h3', {}, ui.courses), list(education.courses), el('h3', {}, ui.languages), el('p', {}, education.languages))));

  const about = section('sobre-mi', t.about, el('div', { class: 'letter' }, ...profile.about.map((text) => el('p', {}, text))));

  const door = { image: el('img', { src: 'assets/door.webp', alt: '', width: 179, height: 377, loading: 'lazy' }), text: el('p', {}, t.doorText) };
  const last = section('contacto', t.contact,
    el('div', { class: 'ending' },
      el('address', { class: 'sheet-paper', 'data-paper': 'ficha' }, ...contact.map((c) => el('p', {}, el('b', {}, c.label), link(c.text, c.url))),
        fields(Object.entries(t.fields).map(([key, label]) => [label, profile[key]]))),
      el('div', { class: 'door' }, door.image, door.text, button(ui.enterRoom, onEnterRoom, 'tape is-main'))));

  return { nodes: [hero, el('main', {}, work, section('tecnologias', t.tech, inventory), jobs, about, last)], portrait: { canvas: portrait, spot }, door, walls: { wall, dado } };
}
