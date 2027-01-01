/* Los enlaces de la planta: cuál lleva el tráfico y cómo se ve cada uno. */

import { SITE, roundedPath } from './layout.js';
import { createLinkMesh } from './link-mesh.js';

export function createLinks({ site, buildings, carriers }) {
  const links = new Map(); // id -> { primary, backup, cut, ready }
  for (const id of [...buildings.map((b) => b.id), ...Object.keys(carriers)]) {
    const primary = createLinkMesh(roundedPath(SITE.routes[id] ?? SITE.carriers[id]), false);
    const backup = SITE.backups[id] ? createLinkMesh(roundedPath(SITE.backups[id]), true) : null;
    links.set(id, { primary, backup, cut: false, ready: true });
    site.add(primary.mesh);
    if (backup) site.add(backup.mesh);
  }

  /** Enlace que está llevando tráfico, o null si el edificio quedó aislado. */
  function activeLink(id) {
    const l = links.get(id);
    if (!l.cut) return l.primary;
    return l.backup && l.ready ? l.backup : null;
  }
  const activeCarrier = () => (activeLink('A') ? 'A' : activeLink('B') ? 'B' : null);

  function paint(selected, tags) {
    links.forEach((l, id) => {
      l.primary.state = l.cut ? 'cut' : 'up';
      if (l.backup) l.backup.state = !l.cut ? 'standby' : l.ready ? 'up' : 'converging';
      l.primary.focus = l.cut ? false : selected === id;
      if (l.backup) l.backup.focus = selected === id;
      tags.get(id).classList.toggle('is-down', !activeLink(id));
    });
  }

  return { links, activeLink, activeCarrier, paint };
}
