/* La página: el contenido aparece primero y el 3D se suma después, si se puede. */

import { paintGrain } from '../engine/brush.js';
import { approachDoor } from './approach.js';
import { createInventory } from './inventory.js';
import { createSections } from './sections.js';
import { paintWalls } from './walls.js';

export function createLanding(root, data, { onEnterRoom, onNearDoor }) {
  const inventory = createInventory(data.tech, data.projects, data.ui.landing);
  const { nodes, portrait, door, walls } = createSections(data, { inventory: inventory.node, onEnterRoom });
  root.replaceChildren(...nodes);
  paintGrain();
  paintWalls(walls);

  const section = window.location.hash.length > 1 && document.getElementById(window.location.hash.slice(1));
  if (section) section.scrollIntoView();
  const fold = (open) => root.querySelectorAll('details').forEach((d) => { d.open = open; });
  window.addEventListener('beforeprint', () => fold(true));
  window.addEventListener('afterprint', () => fold(false));

  const near = new IntersectionObserver(([entry]) => { if (entry.isIntersecting) { near.disconnect(); onNearDoor(); } });
  near.observe(door.image);

  let active = false, scene = null;
  const ready = import('./scene.js')
    .then(({ createLandingScene }) => createLandingScene({ portrait, inventory }))
    .then((ready) => { scene = ready; scene.setActive(active); return scene; })
    .catch((reason) => { console.warn('La página sigue sin 3D:', reason.message); return null; });

  return {
    setActive(on) { active = on; scene?.setActive(on); },
    /** Cuando el 3D de la página ya puede dibujar; null si este equipo no puede. */
    ready,
    leaveTo: (photo, door) => scene.leaveTo(photo, root, door),
    approachDoor: () => approachDoor(root, door, data.ui.start.loading)
  };
}
