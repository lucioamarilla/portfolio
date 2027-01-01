/* Herramientas: árbol con ramas, pulpo con una carpeta, teclado que brota y luna desvelada. */

import * as THREE from 'three';
import { ball, eye, fit, loft, slab, spike } from './parts.js';

export const tools = {
  /** Un arbolito que se ramifica y se vuelve a unir; cada nudo es un cambio guardado. */
  git(b) {
    const BARK = 0xd8532f, LIGHT = 0xf08a4a, KNOT = 0xf4ead0, SOIL = 0x5a3a28, ROCK = 0x6f7468;
    b.lathe([[0, 0], [0.3, 0], [0.34, 0.07], [0.24, 0.13], [0, 0.15]], ROCK, { sides: 8, flat: true });
    b.lathe([[0, 0.12], [0.22, 0.12], [0.13, 0.18], [0, 0.19]], SOIL, { sides: 7, flat: true });
    loft(b, [[0, 0.12, 0], [0.01, 0.4, 0], [-0.01, 0.75, 0], [0, 1.12, 0]], [0.09, 0.062, 0.055, 0.045], BARK, { sides: 6, steps: 8 });
    loft(b, [[0, 0.34, 0], [0.2, 0.46, 0.03], [0.3, 0.62, 0.04], [0.2, 0.8, 0.03], [0, 0.92, 0]], [0.05, 0.045, 0.045, 0.045, 0.045], LIGHT, { sides: 6, steps: 12 });
    loft(b, [[0, 0.56, 0], [-0.17, 0.66, 0.02], [-0.28, 0.82, 0.02], [-0.3, 1.0, 0.02]], [0.045, 0.042, 0.038, 0.034], LIGHT, { sides: 6, steps: 9 });
    for (const [x, y, z, r] of [[0, 0.34, 0, 0.088], [0, 0.57, 0, 0.082], [0, 0.92, 0, 0.085], [0, 1.14, 0, 0.1], [0.3, 0.62, 0.04, 0.085], [-0.3, 1.02, 0.02, 0.09]]) ball(b, r, KNOT, [x, y, z], { sides: 7, rings: 5, gloss: 0.3 });
    fit(b, 0.98);
  },

  /** Ocho brazos para varias tareas a la vez, y la carpeta del proyecto en dos de ellos. */
  github(b) {
    const SKIN = 0x6a4f9c, BELLY = 0xa98fd0, FOLDER = 0xe0b04a, PAGE = 0xf4eedc;
    ball(b, 0.27, SKIN, [0, 0.66, -0.03], { sides: 9, rings: 7, scale: [1, 1.12, 0.95] });
    ball(b, 0.2, SKIN, [0, 0.4, 0], { sides: 8, rings: 5, scale: [1.1, 0.8, 1] });
    for (const s of [-1, 1]) {
      eye(b, [s * 0.115, 0.6, 0.2], 0.072, [s * 0.2, 0, 1]);
      ball(b, 0.035, BELLY, [s * 0.1, 0.84, 0.13], { sides: 5, rings: 3, scale: [1.2, 0.8, 0.5] });
    }
    for (let i = 0; i < 6; i++) { // los de apoyo
      const a = 0.9 + i / 5 * (Math.PI * 2 - 1.8), x = Math.sin(a), z = Math.cos(a), curl = i % 2 ? 0.16 : 0.08;
      loft(b, [[x * 0.1, 0.36, z * 0.1], [x * 0.27, 0.19, z * 0.25], [x * 0.38, 0.055, z * 0.35], [x * 0.5, 0.06, z * 0.45], [x * 0.52, curl, z * 0.47]], [0.085, 0.072, 0.055, 0.04, 0.018], SKIN, { sides: 6, steps: 9 });
    }
    for (const s of [-1, 1]) loft(b, [[s * 0.13, 0.37, 0.1], [s * 0.3, 0.27, 0.24], [s * 0.3, 0.17, 0.4], [s * 0.17, 0.2, 0.45]], [0.075, 0.06, 0.048, 0.03], SKIN, { sides: 6, steps: 8 });
    const tilt = { rot: [-0.3, 0, 0] };
    b.box(0.4, 0.27, 0.02, FOLDER, { pos: [0, 0.2, 0.34], ...tilt });
    b.box(0.34, 0.25, 0.02, PAGE, { pos: [0.01, 0.235, 0.36], ...tilt });
    b.box(0.4, 0.22, 0.025, FOLDER, { pos: [0, 0.17, 0.39], ...tilt });
    b.box(0.14, 0.05, 0.02, FOLDER, { pos: [-0.12, 0.35, 0.3], ...tilt });
    fit(b, 0.98);
  },

  /** Un teclado viejo del que crece una planta de dos colores. */
  neovim(b) {
    const CASE = 0x39443f, KEY = 0xe2dcc6, GREEN = 0x69b34c, BLUE = 0x3f8fc4, VEIN = 0xd5e87a, lean = 0.2;
    const on = (x, up, z) => [x, 0.13 + up * Math.cos(lean) - z * Math.sin(lean), z * Math.cos(lean) + up * Math.sin(lean)];
    b.box(1.0, 0.1, 0.46, CASE, { pos: on(0, 0, 0), rot: [lean, 0, 0], bevel: 0.025, flat: true });
    for (let r = 0; r < 3; r++) for (let c = 0; c < 8; c++) {
      if (r === 0 && (c === 3 || c === 4)) continue; // de acá sale la planta
      const home = r === 1 && c > 3; // H J K L
      b.box(0.095, 0.06, 0.1, home ? GREEN : KEY, { pos: on(-0.406 + c * 0.116, 0.075, -0.13 + r * 0.13), rot: [lean, 0, 0], bevel: 0.014, flat: true, glow: home ? 0.15 : 0 });
    }
    loft(b, [[0, 0.17, -0.11], [0.03, 0.34, -0.1], [-0.02, 0.5, -0.09], [0, 0.62, -0.09]], [0.04, 0.034, 0.03, 0.026], 0x4f8f3c, { sides: 6, steps: 7 });
    const leaf = [[0, 0], [0.12, 0.11], [0.3, 0.1], [0.44, 0], [0.3, -0.1], [0.12, -0.1]];
    for (const [s, y, tilt, color, k] of [[-1, 0.42, 0.35, BLUE, 0.85], [1, 0.45, 0.4, GREEN, 0.9], [-1, 0.6, 0.95, BLUE, 1], [1, 0.6, 0.95, GREEN, 1]]) {
      const at = { pos: [0, y, -0.09], rot: [0, s > 0 ? 0 : Math.PI, tilt], scale: [k, k, k] };
      slab(b, leaf, 0.03, color, { bevel: 0.01, ...at });
      slab(b, [[0, -0.012], [0.38, 0], [0, 0.012]], 0.064, VEIN, at);
    }
    fit(b, 0.98);
  },

  /** La luna a las tres de la mañana: gorro de dormir y el ojo bien abierto. */
  insomnia(b) {
    const MOON = 0xf0dc9a, CAP = 0x6a4bc0, TRIM = 0xe9e2f5, CLOUD = 0x8f9ccc, STAR = 0xffe88a;
    const out = [], n = 14, point = (r, a, x = 0) => [x + Math.cos(a) * r, 0.56 + Math.sin(a) * r];
    for (let i = 0; i <= n; i++) out.push(point(0.4, 0.95 + i / n * (Math.PI * 2 - 1.9)));
    const [tipX, tipY] = out[0], inner = 0.345, cx = tipX - Math.sqrt(inner ** 2 - (tipY - 0.56) ** 2) + 0.1, half = Math.asin((tipY - 0.56) / inner);
    for (let i = 1; i < n; i++) out.push(point(inner, -half - i / n * (Math.PI * 2 - 2 * half) + 0, cx + 0.06).map((v, k) => (k ? v : Math.max(v, -0.2))));
    slab(b, out, 0.2, MOON, { bevel: 0.03, glow: 0.25 });
    eye(b, [-0.235, 0.6, 0.13], 0.088, [0.25, 0, 1]);
    b.box(0.16, 0.03, 0.03, 0xa78b4c, { pos: [-0.24, 0.72, 0.14], rot: [0, 0, 0.25] });
    b.box(0.11, 0.022, 0.03, 0xa78b4c, { pos: [-0.17, 0.4, 0.13], rot: [0, 0, -0.35] });
    b.cylinder(0.2, 0.2, 0.08, TRIM, { pos: [-0.06, 0.94, 0], rot: [0, 0, 0.16], sides: 9, flat: true });
    loft(b, [[-0.06, 0.95, 0], [-0.1, 1.1, 0], [0, 1.22, 0.02], [0.2, 1.16, 0.05], [0.3, 0.98, 0.07]], [0.19, 0.15, 0.1, 0.06, 0.025], CAP, { sides: 7, steps: 10 });
    ball(b, 0.06, TRIM, [0.31, 0.93, 0.07], { sides: 6, rings: 4 });
    for (const [x, z, r] of [[-0.28, 0.02, 0.13], [-0.08, 0.06, 0.17], [0.14, 0.02, 0.15], [0.31, 0, 0.1]]) ball(b, r, CLOUD, [x, 0.11, z], { sides: 7, rings: 5, scale: [1.15, 0.8, 1] });
    for (const [x, y, r] of [[0.27, 0.62, 0.05], [0.14, 0.44, 0.035]]) for (const dir of [[0, 1, 0], [0, -1, 0], [1, 0, 0], [-1, 0, 0]]) spike(b, [x, y, 0], dir, r * 1.7, r * 0.5, STAR, { sides: 4, glow: 0.6 });
    fit(b, 0.99);
  }
};
