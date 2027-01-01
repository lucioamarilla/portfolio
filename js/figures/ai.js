/* IA: el loro sobre la cadena, el grafo de nodos, la llama, Clawd y el logo de OpenCode. */

import * as THREE from 'three';
import { ball, eye, fit, loft, slab, spike } from './parts.js';

export const ai = {
  langchain(b) {
    const STEEL = 0xaab6bd, GOLD = 0xd0a03a, RED = 0xd4473a, BLUE = 0x3b76c0, YELLOW = 0xecb832, BEAK = 0x4a4652;
    const link = (x, y, z, color, rot) => b.add(new THREE.TorusGeometry(0.15, 0.055, 4, 10).scale(1.5, 1, 1), color, { pos: [x, y, z], rot, flat: true, gloss: 0.6, skin: 'metal' });
    link(0, 0.205, 0, STEEL);
    link(-0.3, 0.06, 0, GOLD, [Math.PI / 2, 0, 0]);
    link(0.3, 0.06, 0, GOLD, [Math.PI / 2, 0, 0]);
    loft(b, [[-0.06, 0.52, 0], [0.01, 0.64, 0], [0.07, 0.76, 0]], [0.08, 0.15, 0.11], RED, { sides: 6, steps: 4 }); // cuerpo
    ball(b, 0.15, RED, [0.1, 0.85, 0.02], { sides: 7, rings: 5 });
    for (const s of [-1, 1]) {
      ball(b, 0.07, 0xf1ead8, [0.155, 0.855, s * 0.1 + 0.02], { sides: 6, rings: 4, scale: [1, 1, 0.55] });
      eye(b, [0.16, 0.87, s * 0.14 + 0.02], 0.036, [0.3, 0, s], 0xffe27a);
      slab(b, [[0.08, 0.14], [0.13, 0.04], [0.02, -0.08], [-0.25, -0.22], [-0.11, 0.03], [-0.03, 0.12]], 0.06, BLUE, { pos: [0, 0.65, s * 0.14] });
      slab(b, [[0.07, 0.11], [0.11, 0.04], [0, -0.01], [-0.07, 0.07]], 0.076, YELLOW, { pos: [0, 0.655, s * 0.142] });
      for (const dx of [-0.03, 0.035]) loft(b, [[dx - 0.02, 0.53, s * 0.06], [dx + 0.035, 0.37, s * 0.07]], [0.028, 0.02], BEAK, { sides: 4, steps: 1 });
    }
    loft(b, [[0.18, 0.88, 0.02], [0.29, 0.87, 0.02], [0.32, 0.79, 0.02], [0.28, 0.74, 0.02]], [0.075, 0.062, 0.038, 0.006], YELLOW, { sides: 5, steps: 5 }); // pico ganchudo
    loft(b, [[0.19, 0.79, 0.02], [0.25, 0.77, 0.02]], [0.045, 0.012], BEAK, { sides: 5, steps: 2 });
    for (const [z, x, y, color] of [[0, -0.43, 0.2, RED], [0.055, -0.36, 0.27, BLUE], [-0.055, -0.36, 0.27, BLUE]]) loft(b, [[-0.08, 0.56, z * 0.6], [-0.25, 0.42, z], [x, y, z * 1.4]], [0.055, 0.045, 0.012], color, { sides: 4, steps: 3 });
    for (let i = 0; i < 3; i++) spike(b, [0.05 - i * 0.035, 0.95 - i * 0.02, 0.02], [-1, 0.7 - i * 0.2, 0], 0.13, 0.028, YELLOW, { sides: 4 });
    fit(b, 0.97);
  },

  langgraph(b) {
    const LINK = 0xcfd8d6;
    const nodes = [[0, 0.25, 0, 0x5b8fd0], [-0.3, 0.47, 0.1, 0xe0a030], [0.29, 0.45, -0.1, 0x62ad5c], [-0.2, 0.79, -0.08, 0xc9587a], [0.23, 0.76, 0.12, 0x8d6cc0], [0.01, 1.0, 0, 0xd9573b]];
    for (const [i, j] of [[0, 1], [0, 2], [1, 3], [2, 4], [1, 4], [3, 5], [4, 5]]) b.rod(nodes[i].slice(0, 3), nodes[j].slice(0, 3), 0.024, LINK, { skin: 'metal' });
    nodes.forEach(([x, y, z, color], i) => b.add(new THREE.IcosahedronGeometry(i === 0 || i === 5 ? 0.125 : 0.11, 0), color, { pos: [x, y, z], rot: [0.5, i, 0.2], flat: true, gloss: 0.5, glow: 0.12 }));
    b.rod([0, 0.06, 0], [0, 0.22, 0], 0.035, LINK);
    b.cylinder(0.25, 0.3, 0.08, 0x52707e, { pos: [0, 0.04, 0], sides: 8, flat: true });
    fit(b, 0.98);
  },

  ollama(b) {
    const WOOL = 0xe2cfa6, TUFT = 0xf4e8cb, HOOF = 0x6a4a38, BLANKET = 0xbf4b42, TRIM = 0x3aa0a0;
    const tuft = (r, x, y, z) => b.add(new THREE.IcosahedronGeometry(r, 0), TUFT, { pos: [x, y, z], rot: [x * 9, y * 7, z * 5], flat: true });
    ball(b, 0.2, WOOL, [-0.08, 0.46, 0], { sides: 8, rings: 5, scale: [1.55, 0.98, 0.95] });
    for (const x of [-0.27, 0.12]) for (const z of [-0.11, 0.11]) {
      loft(b, [[x, 0.42, z * 0.9], [x + 0.005, 0.22, z], [x, 0.04, z]], [0.07, 0.047, 0.042], WOOL, { sides: 5, steps: 2 });
      b.cylinder(0.046, 0.056, 0.06, HOOF, { pos: [x + 0.008, 0.03, z], sides: 6, flat: true });
    }
    loft(b, [[0.1, 0.48, 0], [0.2, 0.66, 0], [0.21, 0.88, 0]], [0.135, 0.085, 0.08], WOOL, { sides: 6, steps: 4 }); // cuello
    ball(b, 0.11, WOOL, [0.23, 0.91, 0], { sides: 7, rings: 5 });
    loft(b, [[0.25, 0.9, 0], [0.34, 0.875, 0], [0.43, 0.87, 0]], [0.085, 0.065, 0.052], TUFT, { sides: 6, steps: 2 }); // hocico
    ball(b, 0.03, HOOF, [0.44, 0.895, 0], { sides: 5, rings: 3 });
    b.box(0.07, 0.012, 0.075, HOOF, { pos: [0.405, 0.842, 0], rot: [0, 0, 0.08] });
    for (const s of [-1, 1]) {
      loft(b, [[0.19, 0.98, s * 0.065], [0.17, 1.1, s * 0.1], [0.2, 1.2, s * 0.09]], [0.038, 0.042, 0.006], WOOL, { sides: 4, steps: 3 });
      spike(b, [0.19, 1.02, s * 0.08], [0.02, 1, s * 0.15], 0.13, 0.025, 0xd08a86, { sides: 4, pos: [0.205, 1.08, s * 0.092] });
      eye(b, [0.28, 0.935, s * 0.085], 0.032, [0.5, 0, s]);
      b.box(0.22, 0.2, 0.025, BLANKET, { pos: [-0.1, 0.53, s * 0.19], rot: [-s * 0.22, 0, 0], skin: 'fabric' });
      b.box(0.225, 0.035, 0.033, TRIM, { pos: [-0.1, 0.455, s * 0.207], rot: [-s * 0.22, 0, 0] });
    }
    b.box(0.22, 0.04, 0.33, BLANKET, { pos: [-0.1, 0.645, 0], skin: 'fabric' });
    for (const [r, x, y, z] of [[0.075, 0.22, 1.01, 0], [0.055, 0.17, 0.98, 0.04], [0.07, 0.14, 0.86, 0], [0.075, 0.12, 0.74, 0], [0.085, 0.09, 0.63, 0], [0.095, 0.21, 0.5, 0.05], [0.09, -0.31, 0.56, 0.06], [0.095, -0.34, 0.49, -0.06]]) tuft(r, x, y, z);
    fit(b, 0.98);
  },

  /** Clawd, la mascota de Claude Code, con las proporciones del dibujo que sale en la terminal. */
  'claude-code'(b) {
    const CLAY = 0xd97757, INK = 0x141010, u = 0.0625, solid = { flat: true, gloss: 0.1 };
    b.box(12 * u, 8 * u, 7 * u, CLAY, { pos: [0, 6 * u, 0], ...solid });
    for (const s of [-1, 1]) {
      b.box(2 * u, 2 * u, 3 * u, CLAY, { pos: [s * 7 * u, 5 * u, 0], ...solid });               // brazos
      b.box(1 * u, 2 * u, 0.3 * u, INK, { pos: [s * 3.5 * u, 7 * u, 3.55 * u], gloss: 0.5 });   // ojos
      for (const x of [2.5, 4.5]) for (const z of [-2, 2]) b.box(1 * u, 2 * u, 1.6 * u, CLAY, { pos: [s * x * u, 1 * u, z * u], ...solid });
    }
    fit(b, 0.98);
  },

  /** El logo de OpenCode en relieve: marco blanco con el cuadro gris, sobre una placa negra. */
  opencode(b) {
    const PLATE = 0x131010, WHITE = 0xffffff, GRAY = 0x5a5858, u = 0.12, D = 0.09;
    const part = (x0, y0, x1, y1, depth, color, glow) => b.box((x1 - x0) * u, (y1 - y0) * u, depth, color, { pos: [((x0 + x1) / 2 - 4) * u, (8 - (y0 + y1) / 2) * u, D + depth / 2], flat: true, glow });
    b.box(8 * u, 8 * u, D * 2, PLATE, { pos: [0, 4 * u, 0], bevel: 0.02, flat: true, gloss: 0.6 });
    part(2, 1.5, 6, 2.5, 0.09, WHITE, 0.35); part(2, 5.5, 6, 6.5, 0.09, WHITE, 0.35);
    part(2, 2.5, 3, 5.5, 0.09, WHITE, 0.35); part(5, 2.5, 6, 5.5, 0.09, WHITE, 0.35);
    part(3, 3.5, 5, 5.5, 0.04, GRAY, 0.2);
    fit(b, 0.92);
  }
};
