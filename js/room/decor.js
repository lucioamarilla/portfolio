/* Lo que está apoyado o tirado por el cuarto. */

import * as THREE from 'three';
import { PartBuilder, createGroup } from '../engine/geometry.js';
import { COLORS } from '../engine/palette.js';
import { seededRandom } from '../lib/random.js';
import { LAYOUT } from './layout.js';

/** Jarrito enlozado, cachado en el borde. */
export function createMug() {
  const mug = new PartBuilder({ maxEdge: 0.03, density: 9 })
    .lathe([[0, 0], [0.034, 0], [0.036, 0.004], [0.038, 0.08], [0.034, 0.08], [0.033, 0.012], [0, 0.012]], 0xdedacb, { gloss: 0.7, skin: 'painted' })
    .lathe([[0.038, 0.078], [0.0405, 0.082], [0.038, 0.086], [0.034, 0.082]], 0x27405f, { gloss: 0.7, skin: 'painted' })
    .cylinder(0.0335, 0.0335, 0.002, 0x2a140c, { pos: [0, 0.066, 0], sides: 12, gloss: 0.9 })
    .add(new THREE.TorusGeometry(0.024, 0.005, 5, 8, Math.PI), 0x27405f, { pos: [0.036, 0.042, 0], rot: [0, 0, -Math.PI / 2], gloss: 0.7, skin: 'painted' })
    .build('Mug_Body');
  const group = createGroup('Mug', mug);
  group.position.set(0.66, LAYOUT.desk.top, 0.2);
  group.rotation.y = -0.5;
  return group;
}

/** Lo que espera arreglo: un gabinete abierto y cajas con cables. */
export function createRepairs() {
  const { kraft, kraftDark, black, blackEdge, handle } = COLORS;
  const pile = new PartBuilder({ maxEdge: 0.16 });
  // Gabinete viejo acostado, sin la tapa
  const beige = 0xb9b098, [x, z] = [-1.42, 1.72];
  pile.box(0.42, 0.012, 0.4, beige, { pos: [x, 0.006, z], skin: 'metal' });
  for (const s of [-1, 1]) { pile.box(0.42, 0.17, 0.012, beige, { pos: [x, 0.09, z + s * 0.2], skin: 'painted' }); pile.box(0.012, 0.17, 0.4, s > 0 ? 0xcfc6ab : beige, { pos: [x + s * 0.21, 0.09, z], skin: 'painted' }); }
  pile.box(0.24, 0.008, 0.24, 0x24503a, { pos: [x - 0.06, 0.022, z - 0.04], skin: 'fabric' });           // placa madre
  pile.box(0.07, 0.045, 0.07, handle, { pos: [x - 0.07, 0.05, z - 0.07] }).cylinder(0.032, 0.032, 0.02, black, { pos: [x - 0.07, 0.08, z - 0.07] }); // disipador
  for (let i = 0; i < 2; i++) pile.box(0.13, 0.03, 0.006, 0x2d6b4a, { pos: [x - 0.06, 0.04, z + 0.02 + i * 0.016] });
  pile.box(0.12, 0.1, 0.14, blackEdge, { pos: [x + 0.13, 0.06, z - 0.11], skin: 'metal' }).box(0.11, 0.035, 0.14, handle, { pos: [x + 0.13, 0.03, z + 0.09] });
  [0xc9a227, 0xb3261e, 0x1c1c1c, 0xd0c8b4].forEach((c, i) => pile.tube([[x + 0.1, 0.09, z - 0.05], [x + 0.05 + i * 0.012, 0.17 + i * 0.01, z], [x - 0.02, 0.1, z + 0.08 + i * 0.012], [x + 0.08, 0.05, z + 0.1]], 0.0038, c, { steps: 10 }));
  pile.box(0.42, 0.008, 0.4, beige, { pos: [x - 0.21, 0.2, z + 0.31], rot: [0, 0.1, 1.28], skin: 'painted' }); // la tapa, contra la pared
  // Cajas
  pile.box(0.5, 0.3, 0.42, kraft, { pos: [-1.42, 0.15, 3.12] }).box(0.44, 0.03, 0.37, 0x1f1a14, { pos: [-1.42, 0.287, 3.12] });
  for (const [dx, dz, rx, rz, w, d] of [[-0.25, 0, 0, 1.1, 0.2, 0.42], [0.3, 0, 0, -0.55, 0.2, 0.42], [0, -0.27, -0.7, 0, 0.5, 0.18], [0, 0.29, 1.2, 0, 0.5, 0.18]]) pile.box(w, 0.006, d, kraftDark, { pos: [-1.42 + dx, 0.34, 3.12 + dz], rot: [rx, 0, rz] });
  pile.box(0.36, 0.22, 0.3, kraftDark, { pos: [-0.92, 0.11, 3.3], rot: [0, 0.35, 0] }).box(0.364, 0.004, 0.05, 0xc9bb93, { pos: [-0.92, 0.221, 3.3], rot: [0, 0.35, 0] });
  const rand = seededRandom(66);
  for (let i = 0; i < 9; i++) { // cables enredados
    const p = () => [-1.42 + (rand() - 0.5) * 0.42, 0.3 + rand() * 0.13, 3.12 + (rand() - 0.5) * 0.34];
    pile.tube([p(), p(), p(), p(), p()], 0.006, [black, 0x6d7f94, 0xc9c2ae, 0x27405f, 0xb3261e][i % 5], { steps: 18, tension: 0.8, skin: 'rubber' });
  }
  return pile.build('Repairs');
}

/** Cosas sueltas sobre el escritorio. */
export function createClutter() {
  const top = LAYOUT.desk.top, b = new PartBuilder({ maxEdge: 0.1, density: 6 }), rand = seededRandom(52);
  b.rod([0.52, top + 0.005, 0.33], [0.64, top + 0.005, 0.345], 0.0042, 0x27405f).rod([0.64, top + 0.005, 0.345], [0.652, top + 0.005, 0.3465], 0.002, 0xd6d2c4); // birome
  for (let i = 0; i < 7; i++) b.box(0.011, 0.009, 0.021, 0xb9cbd0, { pos: [0.79 + rand() * 0.12, top + 0.005, 0.27 + rand() * 0.08], rot: [0, rand() * 6, 0], gloss: 0.8 }); // fichas RJ45
  b.cylinder(0.011, 0.013, 0.08, 0xc9a227, { pos: [0.93, top + 0.012, 0.32], rot: [Math.PI / 2, 0, 1.1] }).cylinder(0.003, 0.003, 0.09, COLORS.handle, { pos: [0.86, top + 0.012, 0.355], rot: [Math.PI / 2, 0, 1.1], gloss: 0.9 });
  for (let i = 0; i < 5; i++) b.box(0.21, 0.0012, 0.29, 0xe4e0d2, { pos: [-0.37 + rand() * 0.012, top + 0.001 + i * 0.0013, 0.05 + rand() * 0.012], rot: [0, 0.2 + rand() * 0.12, 0], skin: 'plain' }); // hojas
  b.box(0.018, 0.008, 0.05, 0xb3261e, { pos: [-0.52, top + 0.005, 0.31], rot: [0, 0.7, 0] }); // pendrive
  return b.build('Clutter');
}

/** Caja de herramientas: el trabajo de soporte técnico. */
export function createToolbox() {
  const { alert, black, blackEdge, handle, kraft } = COLORS;
  const box = new PartBuilder({ maxEdge: 0.1 })
    .box(0.36, 0.13, 0.18, alert, { pos: [0, 0.065, 0], bevel: 0.01, gloss: 0.5 })
    .box(0.365, 0.05, 0.185, 0xb23a2b, { pos: [0, 0.158, 0], bevel: 0.014, gloss: 0.5 })
    .box(0.37, 0.008, 0.188, black, { pos: [0, 0.131, 0] });
  for (const s of [-1, 1]) {
    box.box(0.035, 0.045, 0.012, handle, { pos: [s * 0.1, 0.13, 0.094], bevel: 0.004, gloss: 0.8 });
    box.box(0.018, 0.045, 0.022, black, { pos: [s * 0.08, 0.2, 0], bevel: 0.004 });
  }
  box.box(0.18, 0.02, 0.026, black, { pos: [0, 0.224, 0], bevel: 0.008 });
  // Destornillador y pinza de crimpear al lado
  box.cylinder(0.011, 0.013, 0.085, 0xc9a227, { pos: [-0.27, 0.013, 0.05], rot: [Math.PI / 2, 0, 0.3], gloss: 0.5 });
  box.cylinder(0.0035, 0.0035, 0.1, handle, { pos: [-0.27, 0.013, -0.04], rot: [Math.PI / 2, 0, 0.0], gloss: 0.9 });
  box.box(0.05, 0.02, 0.05, blackEdge, { pos: [0.27, 0.012, -0.05], bevel: 0.005 });
  for (const s of [-1, 1]) box.box(0.014, 0.014, 0.12, kraft, { pos: [0.27 + s * 0.018, 0.012, 0.03], rot: [0, s * 0.16, 0], bevel: 0.004 });
  const mesh = box.build('Toolbox');
  mesh.position.set(LAYOUT.cabinet.x - 0.02, 0.62, LAYOUT.cabinet.z + 0.3);
  mesh.rotation.y = -Math.PI / 2 + 0.12;
  return mesh;
}

/** Teléfono: datos de contacto. */
export function createPhone() {
  const body = new PartBuilder({ maxEdge: 0.08 })
    .extrude([[0.1, 0], [0.115, 0.02], [0.085, 0.09], [0.06, 0.1]], 0.12, 0.002, 0xb7ae96, { pos: [0, 0.008, -0.06], skin: 'plastic' })
    .cylinder(0.045, 0.048, 0.012, COLORS.white, { pos: [0, 0.06, 0.072], rot: [1.25, 0, 0], sides: 28, gloss: 0.4 })
    .cylinder(0.018, 0.018, 0.014, 0xb7ae96, { pos: [0, 0.061, 0.075], rot: [1.25, 0, 0], sides: 20 });
  for (let i = 0; i < 10; i++) {
    const a = i * 0.55 + 0.4;
    body.cylinder(0.0062, 0.0062, 0.014, COLORS.black, { pos: [Math.cos(a) * 0.032, 0.06 + Math.sin(a) * 0.0305, 0.074 - Math.sin(a) * 0.0102], rot: [1.25, 0, 0], sides: 10 });
  }
  body.box(0.2, 0.024, 0.036, 0xa89f88, { pos: [0, 0.137, -0.005], skin: 'plastic' });
  for (const s of [-1, 1]) {
    body.cylinder(0.026, 0.03, 0.03, 0xa89f88, { pos: [s * 0.095, 0.124, -0.005], sides: 10, skin: 'plastic' });
    body.box(0.014, 0.03, 0.05, COLORS.black, { pos: [s * 0.045, 0.11, -0.005], bevel: 0.004 });
  }
  const mesh = body.build('Phone');
  mesh.position.set(LAYOUT.cabinet.x - 0.02, 0.62, LAYOUT.cabinet.z - 0.36);
  mesh.rotation.y = -Math.PI / 2 - 0.2;
  return mesh;
}

/** Cables: del router al switch, de los monitores a la PC y la zapatilla. */
export function createCables() {
  const b = LAYOUT.room.back + 0.012, { x: rx, y: ry } = LAYOUT.router;
  const top = LAYOUT.desk.top;
  const cables = new PartBuilder({ maxEdge: 0.12 })
    // Red: estante -> router -> PC
    .tube([[-0.44, 1.42, b], [-0.3, 1.36, b], [0.1, 1.345, b], [0.5, 1.33, b], [rx - 0.05, ry - 0.07, b + 0.008]], 0.004, COLORS.white, { steps: 40 })
    .tube([[rx + 0.045, ry - 0.05, b + 0.01], [rx + 0.07, ry - 0.2, b], [rx + 0.11, 1.15, b], [0.92, 1.0, b], [0.93, 0.92, b + 0.05]], 0.004, 0x6d7f94, { steps: 32 })
    // Monitores -> PC
    .tube([[-0.33, top + 0.2, -0.19], [-0.25, top + 0.03, -0.34], [0.1, top + 0.012, -0.37], [0.5, top + 0.012, -0.375], [0.82, top + 0.03, -0.38]], 0.005, COLORS.black, { steps: 40 })
    .tube([[0.28, top + 0.26, -0.25], [0.42, top + 0.1, -0.36], [0.6, top + 0.02, -0.355], [0.84, top + 0.05, -0.385]], 0.005, COLORS.black, { steps: 32 })
    // Teclado
    .tube([[-0.05, top + 0.014, 0.1], [-0.03, top + 0.012, 0.0], [-0.05, top + 0.009, -0.14], [0.0, top + 0.009, -0.33]], 0.0035, COLORS.blackEdge, { steps: 28 })
    // Alimentación hasta la zapatilla
    .tube([[-0.2, top - 0.05, b + 0.05], [-0.24, 0.5, b + 0.03], [-0.5, 0.2, b + 0.04], [-0.62, 0.04, 0.0]], 0.006, COLORS.black, { steps: 28 })
    .tube([[0.42, top - 0.05, b + 0.05], [0.36, 0.42, b + 0.03], [0.0, 0.1, b + 0.05], [-0.36, 0.03, 0.02]], 0.006, COLORS.black, { steps: 28 })
    .box(0.34, 0.035, 0.055, COLORS.white, { pos: [-0.55, 0.018, 0.03], bevel: 0.008 });
  for (let i = 0; i < 4; i++) cables.box(0.034, 0.004, 0.034, COLORS.blackEdge, { pos: [-0.67 + i * 0.075, 0.036, 0.03] });
  return cables.build('Cables');
}
