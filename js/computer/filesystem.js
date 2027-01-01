/* Archivos de la terminal. */

import { el, fields, link, table } from '../lib/dom.js';

/** Archivos virtuales: carpeta = objeto, archivo = función que devuelve su contenido. */
export function createFileSystem({ profile, contact, experience, education, projects, specs, network, ui }, runnable) {
  const paragraphs = (list) => () => list.map((text) => el('p', {}, text));

  const bullets = (list) => el('ul', { class: 'bullets' }, ...list.map((text) => el('li', {}, `- ${text}`)));

  const projectFile = (p) => () => [
    el('h3', { class: 'accent' }, p.name),
    el('p', {}, p.summary),
    p.model ? runnable(ui.labels.Switch, p.model) : null,
    bullets(p.details),
    fields([['Área', p.area], ['Stack', p.stack.join(', ')], ['Estado', p.status], ...(p.url ? [['Enlace', link(p.url, p.url)]] : [])])
  ];

  return {
    'proyectos': Object.fromEntries(projects.map((p) => [`${p.id}.md`, projectFile(p)])),
    'redes': {
      'papel-misionero.txt': () => [
        el('h3', { class: 'accent' }, network.design.title),
        el('pre', { class: 'ascii' }, network.design.topology.replace(/^\n/, '')),
        table(['VLAN', 'RED', 'USO'], network.design.vlans)
      ],
      ...Object.fromEntries(Object.entries(network.notes).map(([name, text]) => [name, paragraphs(text)]))
    },
    'sobre_mi.txt': paragraphs(profile.about),
    'experiencia.txt': () => experience.map((job) => el('div', {},
      el('h3', { class: 'accent' }, job.title),
      el('p', { class: 'dim' }, `${job.place}, ${job.period}`),
      bullets(job.details))),
    'educacion.txt': () => [
      ...education.studies.map((s) => el('div', {},
        el('h3', { class: 'accent' }, s.title),
        el('p', { class: 'dim' }, `${s.place}, ${s.period}`),
        s.note ? el('p', {}, s.note) : null)),
      el('div', {}, el('h3', { class: 'accent' }, 'Cursos'), bullets(education.courses)),
      fields([['Idiomas', education.languages]])
    ],
    'contacto.txt': () => [fields(contact.map((c) => [c.label, link(c.text, c.url)]))],
    'specs.txt': () => [
      el('h3', { class: 'accent' }, 'Equipo'), fields(Object.entries(specs.equipo)),
      el('h3', { class: 'accent' }, 'Stack'), fields(Object.entries(specs.stack))
    ]
  };
}
