/* Equipos de red: el switch de rack y el router de escritorio. */

import { ball, fit, slab } from './parts.js';

const METAL = 0xb9c2c4, HOLE = 0x1f2b33;

export const networks = {
  cisco(b) {
    b.box(0.88, 0.25, 0.42, 0x4d7484, { pos: [0, 0.145, 0], gloss: 0.3 });
    b.box(0.84, 0.21, 0.02, 0x2f4d5b, { pos: [0, 0.145, 0.216] });
    for (const s of [-1, 1]) { // orejas de rack con sus tornillos
      b.box(0.07, 0.28, 0.04, METAL, { pos: [s * 0.47, 0.145, 0.2], skin: 'metal' });
      for (const y of [0.07, 0.22]) ball(b, 0.018, HOLE, [s * 0.475, y, 0.222], { sides: 5, rings: 3 });
      b.box(0.1, 0.022, 0.32, HOLE, { pos: [s * 0.32, 0.011, 0] });
    }
    for (let i = 0; i < 6; i++) for (const y of [0.1, 0.19]) { // puertos
      const x = -0.33 + i * 0.095;
      b.box(0.078, 0.07, 0.02, METAL, { pos: [x, y, 0.23] });
      b.box(0.052, 0.044, 0.012, HOLE, { pos: [x, y - 0.004, 0.238] });
    }
    for (let i = 0; i < 3; i++) for (const [y, c] of [[0.19, 0x7dff6a], [0.1, 0xffb534]]) b.box(0.028, 0.028, 0.016, c, { pos: [0.27 + i * 0.05, y, 0.232], glow: 0.9 });
    for (let i = 0; i < 2; i++) b.box(0.05, 0.012, 0.28, 0x2f4d5b, { pos: [-0.16 + i * 0.12, 0.272, -0.02] }); // rejillas
    const cable = (port, y, path, color) => {
      const x = -0.33 + port * 0.095;
      b.box(0.058, 0.05, 0.07, 0xd9e0dc, { pos: [x, y, 0.265] });
      b.tube([[x, y, 0.28], ...path], 0.022, color, { sides: 4, steps: 12, flat: true });
    };
    cable(0, 0.1, [[-0.34, 0.08, 0.38], [-0.44, 0.022, 0.38], [-0.52, 0.022, 0.2]], 0xe2b12f);
    cable(2, 0.19, [[-0.14, 0.17, 0.4], [-0.12, 0.03, 0.44], [0.02, 0.022, 0.52], [0.16, 0.022, 0.43], [0.1, 0.022, 0.35]], 0xd9573b);
    b.box(0.06, 0.044, 0.08, 0xd9e0dc, { pos: [0.085, 0.022, 0.33], rot: [0, 0.6, 0] });
    cable(4, 0.1, [[0.07, 0.07, 0.34], [0.2, 0.022, 0.34], [0.34, 0.022, 0.3], [0.46, 0.022, 0.2]], 0x4f9fd0);
    fit(b, 1);
  },

  mikrotik(b) {
    const SHELL = 0xe6e4da, TRIM = 0xc9503c, ANT = 0x55677a;
    b.box(0.74, 0.18, 0.46, SHELL, { pos: [0, 0.125, 0], bevel: 0.04, flat: true, gloss: 0.35 });
    b.box(0.752, 0.035, 0.472, TRIM, { pos: [0, 0.075, 0] });
    b.box(0.66, 0.085, 0.02, 0xb9bcb4, { pos: [0, 0.14, 0.232] });
    for (let i = 0; i < 4; i++) b.box(0.08, 0.06, 0.012, HOLE, { pos: [-0.24 + i * 0.105, 0.14, 0.244] });
    b.box(0.08, 0.06, 0.012, 0x3f6f9c, { pos: [0.24, 0.14, 0.244] });
    for (let i = 0; i < 4; i++) b.box(0.035, 0.018, 0.035, 0x63f27a, { pos: [-0.16 + i * 0.09, 0.218, 0.14], glow: 0.9 });
    slab(b, [[-0.09, -0.025], [0.09, -0.025], [0.06, 0.025], [-0.06, 0.025]], 0.012, TRIM, { pos: [0.18, 0.22, -0.04], rot: [-Math.PI / 2, 0, 0] });
    for (const x of [-0.24, 0.24]) for (const z of [-0.15, 0.15]) b.box(0.09, 0.035, 0.08, ANT, { pos: [x, 0.018, z] });
    for (const s of [-1, 1]) {
      const foot = [s * 0.31, 0.16, -0.25], tip = [s * 0.47, 0.82, -0.25];
      b.box(0.09, 0.09, 0.07, ANT, { pos: [s * 0.31, 0.15, -0.245] });
      b.rod(foot, [s * 0.35, 0.33, -0.25], 0.036, ANT, { sides: 8 });
      b.rod([s * 0.35, 0.32, -0.25], tip, 0.028, ANT, { sides: 8 });
      ball(b, 0.04, TRIM, tip);
    }
    fit(b, 0.98);
  }
};
