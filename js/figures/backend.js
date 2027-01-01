/* Backend: taza, brote, serpientes, rayo, elefante, bloques, conejo y foca. */

import * as THREE from 'three';
import { ball, eye, fit, loft, slab, spike } from './parts.js';

export const backend = {
  java(b) {
    const MUG = 0xc4503a, SAUCER = 0xe8dfc4, STEAM = 0xdfe9e6;
    b.lathe([[0, 0], [0.24, 0], [0.4, 0.06], [0.42, 0.09], [0.37, 0.09], [0.24, 0.045], [0, 0.045]], SAUCER, { flat: true });
    b.lathe([[0, 0.045], [0.2, 0.045], [0.25, 0.1], [0.27, 0.47], [0.225, 0.47], [0.215, 0.4]], MUG, { flat: true, gloss: 0.5 });
    b.lathe([[0.268, 0.33], [0.273, 0.39]], SAUCER, { flat: true });
    b.cylinder(0.222, 0.222, 0.02, 0x5a2f1c, { pos: [0, 0.42, 0], sides: 12, gloss: 0.7 });
    b.add(new THREE.TorusGeometry(0.12, 0.042, 6, 10, Math.PI * 1.25), MUG, { pos: [0.27, 0.28, 0], rot: [0, 0, -Math.PI * 0.625], flat: true });
    for (const [x, z, h] of [[-0.09, 0.03, 0.5], [0.09, -0.05, 0.38]]) {
      loft(b, [[x, 0.43, z], [x - 0.06, 0.43 + h * 0.3, z], [x + 0.05, 0.43 + h * 0.65, z], [x - 0.01, 0.45 + h, z]], [0.025, 0.045, 0.062, 0.02], STEAM, { sides: 6, steps: 10, glow: 0.35 });
    }
    fit(b, 0.96);
  },

  spring(b) {
    const POT = 0xbd6b3f, STEM = 0x8fb33a, LEAF = 0x79c14a, VEIN = 0xd5e87a;
    b.lathe([[0, 0], [0.17, 0], [0.23, 0.27], [0.27, 0.27], [0.27, 0.35], [0.22, 0.35], [0.21, 0.31]], POT, { sides: 10, flat: true });
    b.cylinder(0.22, 0.22, 0.03, 0x5a3a28, { pos: [0, 0.31, 0], sides: 10, flat: true });
    loft(b, [[0, 0.31, 0], [0.03, 0.45, 0], [-0.01, 0.6, 0]], [0.045, 0.035, 0.03], STEM, { sides: 6, steps: 6 });
    for (const [s, len, tilt] of [[1, 0.48, 0.55], [-1, 0.42, 0.75]]) {
      const at = { pos: [-0.01, 0.59, 0], rot: [0, s > 0 ? 0 : Math.PI, tilt] };
      const half = [[0, 0], [0.22, 0.17], [0.52, 0.16], [0.85, 0], [0.55, -0.17], [0.22, -0.16]].map(([x, y]) => [x * len / 0.75, y * len / 0.45]);
      slab(b, half, 0.03, LEAF, { bevel: 0.012, ...at });
      slab(b, [[0, -0.018], [len * 0.9, 0], [0, 0.018]], 0.07, VEIN, at);
    }
    spike(b, [-0.01, 0.59, 0], [0.1, 1, 0], 0.13, 0.04, VEIN);
    fit(b, 0.96);
  },

  python(b) {
    for (const [color, belly, phase, side] of [[0x3f7fc0, 0x9cc8e8, Math.PI, -1], [0xe6b430, 0xf6e08a, 0, 1]]) {
      const path = [];
      for (let i = 0; i <= 14; i++) {
        const t = i / 14, a = phase + t * Math.PI * 3, r = 0.24 - t * 0.09;
        path.push([Math.cos(a) * r, 0.065 + t * 0.62, Math.sin(a) * r]);
      }
      const head = [side * 0.23, 0.84, 0.09];
      path.push([side * 0.13, 0.76, 0], head);
      loft(b, path, [0.025, 0.07, 0.082, 0.08, 0.068], color, { sides: 5, steps: 23 });
      const look = [side * 0.5, 0, 0.87], at = (f, x, y) => [head[0] + look[0] * f + look[2] * x, head[1] + y, head[2] + look[2] * f - look[0] * x];
      const turn = { rot: [0, Math.atan2(look[0], look[2]), 0] };
      ball(b, 0.115, color, at(0.06, 0, 0.01), { sides: 6, rings: 4, scale: [1, 0.72, 1.35], ...turn });
      ball(b, 0.09, belly, at(0.08, 0, -0.035), { sides: 6, rings: 3, scale: [1, 0.55, 1.35], ...turn });
      for (const s of [-1, 1]) {
        eye(b, at(0.1, s * 0.07, 0.07), 0.035, look);
        b.rod(at(0.2, 0, -0.03), at(0.3, s * 0.035, -0.06), 0.009, 0xd9453f, { sides: 3 });
      }
    }
    fit(b, 0.96);
  },

  fastapi(b) {
    const BOLT = 0xf2c22c, CORE = 0xffe88a, BASE = 0x2e8f86;
    const bolt = [[0.06, 0.96], [0.36, 0.96], [0.12, 0.62], [0.33, 0.62], [-0.16, 0.1], [-0.03, 0.47], [-0.28, 0.47]];
    slab(b, bolt, 0.16, BOLT, { bevel: 0.025, glow: 0.25, gloss: 0.5 });
    slab(b, [[0.1, 0.91], [0.24, 0.91], [0, 0.57], [0.19, 0.57], [0, 0.37], [0.06, 0.52], [-0.17, 0.52]], 0.23, CORE, { glow: 0.55 });
    b.cylinder(0.27, 0.33, 0.09, BASE, { pos: [-0.08, 0.045, 0], sides: 8, flat: true });
    b.cylinder(0.17, 0.2, 0.06, 0x52b5a4, { pos: [-0.12, 0.11, 0], sides: 8, flat: true });
    fit(b, 0.96);
  },

  postgresql(b) {
    const HIDE = 0x5e83ad, DARK = 0x46678f, PINK = 0xc98a92, IVORY = 0xf0e8cc;
    ball(b, 0.27, HIDE, [0, 0.31, -0.12], { sides: 8, rings: 6, scale: [1, 1.08, 0.95] });
    ball(b, 0.22, HIDE, [0, 0.64, 0.04], { sides: 8, rings: 6 });
    for (const s of [-1, 1]) {
      const ear = [[0, 0.13], [0.17, 0.22], [0.33, 0.13], [0.34, -0.08], [0.22, -0.21], [0.05, -0.13]];
      for (const [k, d, color, z] of [[1, 0.045, HIDE, 0], [0.68, 0.055, PINK, 0.006]]) slab(b, ear.map(([x, y]) => [x * k + (1 - k) * 0.17, y * k]), d, color, { pos: [s * 0.14, 0.67, z], rot: [0, s > 0 ? -0.22 : Math.PI + 0.22, 0], scale: [1, 1, s] });
      eye(b, [s * 0.095, 0.7, 0.23], 0.038);
      loft(b, [[s * 0.09, 0.56, 0.19], [s * 0.13, 0.46, 0.28], [s * 0.15, 0.47, 0.37]], [0.035, 0.028, 0.006], IVORY, { sides: 4, steps: 4 });
      loft(b, [[s * 0.16, 0.16, -0.1], [s * 0.24, 0.1, 0.12], [s * 0.25, 0.1, 0.3]], [0.12, 0.1, 0.095], DARK, { sides: 6, steps: 3 });
      b.cylinder(0.065, 0.065, 0.02, PINK, { pos: [s * 0.25, 0.1, 0.305], rot: [Math.PI / 2, 0, 0], sides: 8 });
      b.cylinder(0.085, 0.095, 0.32, HIDE, { pos: [s * 0.11, 0.16, 0.09], sides: 8, flat: true });
      for (const x of [-0.035, 0.035]) ball(b, 0.027, IVORY, [s * 0.11 + x, 0.028, 0.17], { sides: 5, rings: 3 });
    }
    loft(b, [[0, 0.63, 0.19], [0, 0.52, 0.31], [0, 0.38, 0.33], [0, 0.29, 0.38], [0, 0.31, 0.47]], [0.1, 0.075, 0.058, 0.048, 0.04], HIDE, { sides: 6, steps: 9 });
    loft(b, [[0, 0.24, -0.36], [0.06, 0.12, -0.43], [0.14, 0.06, -0.41]], [0.03, 0.02, 0.035], DARK, { sides: 4, steps: 3 });
    fit(b, 0.96);
  },

  redis(b) {
    const RED = 0xc8423a, LIP = 0xe36a55, DEEP = 0x7e2a33, WHITE = 0xf1ecdd;
    for (let i = 0; i < 3; i++) {
      const y = i * 0.23, rot = [0, [0.12, -0.16, 0.06][i], 0];
      b.box(0.68, 0.06, 0.52, DEEP, { pos: [0, y + 0.03, 0], rot });
      b.box(0.76, 0.14, 0.6, RED, { pos: [0, y + 0.125, 0], rot, bevel: 0.03, flat: true, gloss: 0.4 });
      b.box(0.68, 0.018, 0.52, LIP, { pos: [0, y + 0.198, 0], rot });
      b.box(0.07, 0.04, 0.02, i === 1 ? 0xffc23c : 0x8dff7a, { pos: [-0.24 * Math.cos(rot[1]) + 0.3 * Math.sin(rot[1]), y + 0.125, 0.3 * Math.cos(rot[1]) + 0.24 * Math.sin(rot[1])], rot, glow: 0.8 });
    }
    const top = 0.69;
    b.cylinder(0.12, 0.12, 0.13, WHITE, { pos: [-0.18, top + 0.055, 0.08], sides: 10, flat: true });
    b.cylinder(0.01, 0.15, 0.2, WHITE, { pos: [0.18, top + 0.09, 0.07], sides: 4, flat: true });
    for (const a of [0, Math.PI / 4]) b.box(0.18, 0.09, 0.18, WHITE, { pos: [0.02, top + 0.035, -0.15], rot: [0, a, 0] });
    fit(b, 0.9);
  },

  rabbitmq(b) {
    const FUR = 0xe8812f, CREAM = 0xf3e4c4, PINK = 0xe08a8e;
    ball(b, 0.24, FUR, [0, 0.26, -0.06], { sides: 8, rings: 6, scale: [1, 1.05, 1.05] });
    ball(b, 0.16, CREAM, [0, 0.25, 0.1], { sides: 6, rings: 5, scale: [1, 1.2, 0.7] });
    ball(b, 0.19, FUR, [0, 0.54, 0.05], { sides: 7, rings: 5 });
    for (const s of [-1, 1]) {
      const path = [[s * 0.08, 0.66, 0], [s * 0.13, 0.86, -0.02], [s * 0.17, 1.05, -0.03], [s * 0.2, 1.17, -0.01]];
      loft(b, path, [0.055, 0.092, 0.08, 0.018], FUR, { sides: 6, steps: 4 });
      loft(b, path.slice(0, 4).map(([x, y, z]) => [x, y, z + 0.055]), [0.015, 0.048, 0.042, 0.005], PINK, { sides: 4, steps: 3 });
      ball(b, 0.08, CREAM, [s * 0.055, 0.485, 0.2], { sides: 6, rings: 4, scale: [1, 0.85, 0.8] });
      eye(b, [s * 0.1, 0.59, 0.19], 0.043, [s * 0.25, 0, 1]);
      ball(b, 0.14, FUR, [s * 0.2, 0.17, -0.08], { sides: 6, rings: 4, scale: [0.8, 1.1, 1.15] });
      ball(b, 0.085, CREAM, [s * 0.18, 0.048, 0.16], { sides: 6, rings: 4, scale: [0.9, 0.57, 1.7] });
      loft(b, [[s * 0.1, 0.34, 0.1], [s * 0.08, 0.06, 0.21]], [0.065, 0.05], FUR, { sides: 5, steps: 1 });
      ball(b, 0.06, CREAM, [s * 0.08, 0.05, 0.23], { sides: 5, rings: 3, scale: [1, 0.8, 1.2] });
      b.box(0.032, 0.06, 0.02, 0xffffff, { pos: [s * 0.02, 0.41, 0.235] });
    }
    ball(b, 0.035, PINK, [0, 0.52, 0.275], { sides: 5, rings: 3, scale: [1.2, 0.9, 1] });
    ball(b, 0.11, CREAM, [0, 0.24, -0.33], { sides: 6, rings: 4 });
    fit(b, 0.99);
  },

  /** Una foca que hace equilibrio con una base de datos. */
  mariadb(b) {
    const HIDE = 0x8a6348, BELLY = 0xcfae86, DARK = 0x5f4232, DISK = 0x3f8c9c, EDGE = 0x8fd0d4;
    loft(b, [[0, 0.1, -0.5], [0, 0.15, -0.3], [0, 0.22, -0.06], [0, 0.42, 0.08], [0, 0.62, 0.12]], [0.05, 0.14, 0.215, 0.18, 0.12], HIDE, { sides: 8, steps: 10 });
    ball(b, 0.15, BELLY, [0, 0.33, 0.14], { sides: 7, rings: 5, scale: [0.85, 1.45, 0.75] });
    ball(b, 0.155, HIDE, [0, 0.68, 0.14], { sides: 8, rings: 6 });
    ball(b, 0.09, BELLY, [0, 0.69, 0.27], { sides: 6, rings: 4, scale: [1.15, 0.8, 0.9] });
    ball(b, 0.035, 0x1d1a24, [0, 0.745, 0.335], { sides: 5, rings: 3, gloss: 0.6 });
    for (const s of [-1, 1]) {
      eye(b, [s * 0.09, 0.735, 0.245], 0.038, [s * 0.35, 0, 1]);
      for (const y of [0.68, 0.655]) b.rod([s * 0.07, y, 0.31], [s * 0.2, y + (y - 0.668) * 2, 0.34], 0.006, DARK, { sides: 3 });
      slab(b, [[0, 0.05], [0.16, 0.03], [0.33, -0.05], [0.36, -0.1], [0.2, -0.1], [0, -0.06]], 0.045, DARK, { bevel: 0.01, pos: [s * 0.13, 0.25, 0.08], rot: [0.5, s > 0 ? -0.35 : Math.PI + 0.35, -0.42] });
      slab(b, [[0, 0.03], [0.2, 0.12], [0.24, 0.02], [0.18, -0.05], [0, -0.03]], 0.04, DARK, { pos: [s * 0.01, 0.09, -0.5], rot: [-Math.PI / 2, 0, s > 0 ? 0.9 : Math.PI - 0.9] });
    }
    for (let i = 0; i < 3; i++) {
      const y = 0.885 + i * 0.1;
      b.cylinder(0.16, 0.16, 0.075, DISK, { pos: [0, y, 0.16], sides: 10, flat: true, gloss: 0.4 });
      b.cylinder(0.168, 0.168, 0.02, EDGE, { pos: [0, y + 0.03, 0.16], sides: 10, flat: true });
    }
    fit(b, 0.98);
  }
};
