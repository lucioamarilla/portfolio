/* Sistemas: pingüino, ventana de guillotina, barco de contenedores y terminal. */

import * as THREE from 'three';
import { ball, eye, fit, loft, slab, spike } from './parts.js';

export const systems = {
  linux(b) {
    const COAT = 0x3d5270, BELLY = 0xf0ead6, ORANGE = 0xeb9a2d;
    ball(b, 0.3, COAT, [0, 0.33, -0.03], { sides: 10, rings: 7, scale: [1, 1.1, 0.9] });
    ball(b, 0.25, BELLY, [0, 0.29, 0.07], { sides: 9, rings: 6, scale: [0.92, 1.08, 0.84] });
    ball(b, 0.215, COAT, [0, 0.71, 0], { sides: 9, rings: 6 });
    for (const s of [-1, 1]) {
      ball(b, 0.1, BELLY, [s * 0.075, 0.71, 0.13], { sides: 6, rings: 4, scale: [1, 1.15, 0.75] });
      eye(b, [s * 0.075, 0.745, 0.2], 0.045, [0, 0, 1], 0xffffff);
      loft(b, [[s * 0.24, 0.52, -0.02], [s * 0.38, 0.35, 0.01], [s * 0.41, 0.19, 0.06]], [0.065, 0.075, 0.015], COAT, { sides: 6, steps: 6 });
      ball(b, 0.11, ORANGE, [s * 0.16, 0.045, 0.24], { sides: 6, rings: 4, scale: [1, 0.42, 1.45], rot: [0, s * 0.35, 0] });
    }
    spike(b, [0, 0.665, 0.18], [0, -0.12, 1], 0.17, 0.085, ORANGE, { sides: 6, scale: [1.15, 0.7, 1] });
    fit(b, 0.95);
  },

  windows(b) {
    const WOOD = 0x9c5a31, SASH = 0xd6a066, SKY = 0x6fb7dc, CLOUD = 0xf2f1e6;
    const wood = (w, h, d, x, y, z, color = WOOD) => b.box(w, h, d, color, { pos: [x, y, z], skin: 'wood' });
    for (const s of [-1, 1]) wood(0.09, 0.82, 0.14, s * 0.34, 0.5, 0);
    wood(0.86, 0.09, 0.17, 0, 0.94, 0.01); wood(0.94, 0.05, 0.21, 0, 1.005, 0.02, SASH);
    wood(0.94, 0.08, 0.3, 0, 0.09, 0.07, SASH); wood(0.8, 0.05, 0.16, 0, 0.025, 0.01);
    for (const [y, z] of [[0.7, -0.035], [0.33, 0.03]]) { // dos hojas, la de abajo por delante
      b.box(0.6, 0.37, 0.025, SKY, { pos: [0, y, z], glow: 0.25, gloss: 0.5 });
      for (const dy of [-0.175, 0.175]) wood(0.6, 0.055, 0.06, 0, y + dy, z + 0.01, SASH);
      for (const x of [-0.277, 0, 0.277]) wood(x ? 0.05 : 0.04, 0.37, 0.05, x, y, z + 0.012, SASH);
    }
    for (const [x, y, z, r] of [[-0.18, 0.72, -0.02, 0.05], [-0.12, 0.74, -0.02, 0.065], [0.13, 0.33, 0.045, 0.05], [0.19, 0.32, 0.045, 0.038]]) ball(b, r, CLOUD, [x, y, z], { scale: [1.15, 0.8, 0.15] });
    b.box(0.13, 0.03, 0.04, 0xe8c255, { pos: [0, 0.52, 0.085], gloss: 0.8 }); // pestillo
    fit(b, 0.98);
  },

  docker(b) {
    // casco: planta con proa en punta, más angosta abajo
    const hull = (y, h, k, color) => {
      const g = new THREE.ExtrudeGeometry(new THREE.Shape([[-0.5, -0.2], [0.24, -0.2], [0.55, 0], [0.24, 0.2], [-0.5, 0.2]].map((p) => new THREE.Vector2(...p))), { depth: h, bevelEnabled: false });
      g.rotateX(-Math.PI / 2);
      const p = g.attributes.position;
      for (let i = 0; i < p.count; i++) if (p.getY(i) < h / 2) p.setXYZ(i, p.getX(i) * k, p.getY(i), p.getZ(i) * k);
      b.add(g, color, { pos: [0, y, 0], flat: true });
    };
    hull(0, 0.1, 0.72, 0xb4473a);
    hull(0.1, 0.13, 0.92, 0x35607f);
    hull(0.23, 0.028, 0.99, 0xe4dcc4);
    const crate = (x, y, color) => {
      b.box(0.225, 0.14, 0.3, color, { pos: [x, y, 0] });
      for (const dx of [-0.06, 0, 0.06]) for (const s of [-1, 1]) b.box(0.022, 0.1, 0.012, new THREE.Color(color).multiplyScalar(0.65).getHex(), { pos: [x + dx, y, s * 0.153] });
    };
    crate(-0.17, 0.328, 0x3f8fc4); crate(0.065, 0.328, 0xe08a2e); crate(0.3, 0.328, 0x5fa055);
    crate(-0.055, 0.474, 0xd9b53a); crate(0.18, 0.474, 0xc25a7a);
    b.box(0.14, 0.24, 0.28, 0xece6d2, { pos: [-0.39, 0.37, 0] }); // puente
    b.box(0.17, 0.035, 0.32, 0xb4473a, { pos: [-0.39, 0.505, 0] });
    for (const z of [-0.07, 0.07]) b.box(0.012, 0.06, 0.08, 0x3f6f8c, { pos: [-0.316, 0.43, z], glow: 0.3 });
    for (const x of [-0.42, -0.36]) b.box(0.04, 0.05, 0.012, 0x3f6f8c, { pos: [x, 0.43, 0.143] });
    b.cylinder(0.04, 0.05, 0.16, 0xe08a2e, { pos: [-0.4, 0.6, 0], sides: 8, flat: true });
    b.cylinder(0.046, 0.046, 0.035, 0x3a4652, { pos: [-0.4, 0.68, 0], sides: 8 });
    fit(b, 1);
  },

  bash(b) {
    const CASE = 0xcdbb8c, SHADE = 0xa9946a, SCREEN = 0x21402f, GREEN = 0x7dff70;
    b.box(0.74, 0.56, 0.24, CASE, { pos: [0, 0.48, 0.02], skin: 'plastic' });
    b.cylinder(0.24, 0.42, 0.26, SHADE, { pos: [0, 0.48, -0.22], rot: [Math.PI / 2, Math.PI / 4, 0], sides: 4, flat: true, scale: [1, 1, 0.76] });
    b.box(0.62, 0.43, 0.02, SHADE, { pos: [0, 0.5, 0.145] });
    b.box(0.55, 0.36, 0.02, SCREEN, { pos: [0, 0.5, 0.155], gloss: 0.6 });
    const ink = { glow: 1 };
    for (const s of [-1, 1]) b.box(0.15, 0.045, 0.012, GREEN, { pos: [-0.13, 0.54 + s * 0.045, 0.17], rot: [0, 0, -s * 0.7], ...ink });
    b.box(0.13, 0.045, 0.012, GREEN, { pos: [0.06, 0.45, 0.17], ...ink });
    b.box(0.05, 0.022, 0.02, 0xff7a3a, { pos: [0.27, 0.24, 0.145], glow: 0.9 });
    b.box(0.26, 0.09, 0.2, SHADE, { pos: [0, 0.17, 0] });
    b.box(0.42, 0.05, 0.28, CASE, { pos: [0, 0.115, 0] });
    slab(b, [[-0.17, 0], [0.17, 0], [0.17, 0.045], [-0.17, 0.11]], 0.72, CASE, { pos: [0, 0, 0.36], rot: [0, -Math.PI / 2, 0] }); // teclado
    for (let row = 0; row < 3; row++) for (let i = 0; i < 8; i++) {
      const z = 0.29 + row * 0.08;
      b.box(0.062, 0.03, 0.055, i === 7 && row === 1 ? 0xd9573b : 0x5b6670, { pos: [-0.28 + i * 0.08, 0.1 - row * 0.015, z], rot: [0.19, 0, 0] });
    }
    fit(b, 0.96);
  }
};
