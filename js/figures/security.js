/* Seguridad: el ojo vigía, el tiburón que salta del agua y el dragón enroscado. */

import * as THREE from 'three';
import { sculpt } from '../engine/geometry.js';
import { ball, eye, fit, loft, slab, spike } from './parts.js';

export const security = {
  nmap(b) {
    const WHITE = 0xede6d4, LID = 0x8a5fa0, IRIS = 0x2fa3a0, LEG = 0xc2913c, METAL = 0x6f8290;
    for (let i = 0; i < 3; i++) {
      const a = i / 3 * Math.PI * 2 + Math.PI, foot = [Math.sin(a) * 0.34, 0.035, Math.cos(a) * 0.34];
      b.rod([0, 0.3, 0], foot, 0.032, LEG);
      b.cylinder(0.055, 0.07, 0.04, METAL, { pos: [foot[0], 0.02, foot[2]], sides: 8, flat: true });
    }
    b.cylinder(0.07, 0.09, 0.1, METAL, { pos: [0, 0.31, 0], sides: 8, flat: true });
    const y = 0.68, r = 0.31;
    b.add(new THREE.TorusGeometry(r + 0.035, 0.032, 4, 10, Math.PI), METAL, { pos: [0, y, -0.02], rot: [0, 0, Math.PI], flat: true });
    for (const s of [-1, 1]) ball(b, 0.06, LEG, [s * (r + 0.035), y, -0.02], { sides: 5, rings: 4 });
    ball(b, r, WHITE, [0, y, 0], { sides: 11, rings: 7, gloss: 0.4 });
    ball(b, 0.165, IRIS, [0, y - 0.02, 0.262], { sides: 10, rings: 4, scale: [1, 1, 0.42] });
    ball(b, 0.085, 0x171522, [0, y - 0.02, 0.32], { sides: 8, rings: 4, scale: [1, 1, 0.4] });
    ball(b, 0.032, 0xffffff, [0.05, y + 0.035, 0.352], { sides: 5, rings: 3, glow: 0.7 });
    b.add(new THREE.SphereGeometry(r + 0.022, 11, 3, 0, Math.PI * 2, 0, 1.15), LID, { pos: [0, y, 0], rot: [-0.25, 0, 0], flat: true }); // párpado
    b.add(new THREE.SphereGeometry(r + 0.018, 11, 2, 0, Math.PI * 2, 2.3, Math.PI - 2.3), LID, { pos: [0, y, 0], rot: [0.15, 0, 0], flat: true });
    fit(b, 0.98);
  },

  wireshark(b) {
    const SKIN = 0x6d8ea6, BELLY = 0xe9e6da, WATER = 0x2c8fb8, FOAM = 0xcdeef0;
    const water = new THREE.BoxGeometry(0.92, 0.22, 0.52, 5, 1, 3);
    b.add(sculpt(water, (p) => { if (p.y > 0) p.y += Math.sin(p.x * 17 + p.z * 11) * 0.04; }), WATER, { pos: [0, 0.11, 0], flat: true, gloss: 0.7 });
    for (let i = 0; i < 11; i++) { // salpicadura alrededor del cuerpo
      const a = i / 11 * Math.PI * 2, x = -0.16 + Math.cos(a) * 0.17, z = Math.sin(a) * 0.15;
      spike(b, [x, 0.18, z], [Math.cos(a) * 0.6, 1, Math.sin(a) * 0.6], 0.1 + (i % 3) * 0.035, 0.045, FOAM, { sides: 4 });
    }
    loft(b, [[-0.17, 0.12, 0], [-0.14, 0.38, 0], [0.01, 0.61, 0], [0.22, 0.75, 0], [0.47, 0.79, 0]], [0.06, 0.125, 0.17, 0.15, 0.012], SKIN, { sides: 7, steps: 9 });
    loft(b, [[-0.1, 0.2, 0], [-0.06, 0.37, 0], [0.08, 0.53, 0], [0.22, 0.62, 0]], [0.05, 0.125, 0.14, 0.04], BELLY, { sides: 8, steps: 7 });
    slab(b, [[-0.14, 0.52], [-0.27, 0.93], [-0.1, 0.86], [0.11, 0.73]], 0.045, SKIN, { bevel: 0.012 }); // aleta dorsal
    slab(b, [[-0.16, 0.31], [-0.45, 0.6], [-0.31, 0.32], [-0.42, 0.16], [-0.17, 0.2]], 0.045, SKIN, { bevel: 0.012 }); // cola
    loft(b, [[0.1, 0.56, 0], [0.27, 0.55, 0], [0.43, 0.53, 0]], [0.1, 0.08, 0.012], BELLY, { sides: 7, steps: 4 }); // mandíbula abierta
    slab(b, [[0.14, 0.63], [0.41, 0.74], [0.4, 0.57]], 0.11, 0xa8333f); // boca
    for (const s of [-1, 1]) {
      slab(b, [[0, 0], [0.16, 0.02], [-0.09, -0.27]], 0.03, SKIN, { pos: [0.01, 0.52, s * 0.14], rot: [-s * 0.6, 0, 0] });
      eye(b, [0.27, 0.8, s * 0.125], 0.042, [0.35, 0, s]);
      for (let i = 0; i < 3; i++) b.box(0.016, 0.085, 0.01, 0x36495c, { pos: [0.09 - i * 0.042, 0.6 - i * 0.045, s * 0.165], rot: [0, 0, -0.6] });
      for (let i = 0; i < 4; i++) {
        const x = 0.21 + i * 0.055, z = s * (0.09 - i * 0.015);
        spike(b, [x, 0.69 + i * 0.022, z], [0.1, -1, s * 0.2], 0.065, 0.025, 0xffffff, { sides: 3 });
        spike(b, [x, 0.59, z], [0, 1, s * 0.15], 0.055, 0.022, 0xffffff, { sides: 3 });
      }
    }
    fit(b, 0.98);
  },

  kali(b) {
    const HIDE = 0x4c66b8, BELLY = 0xd6c27e, WING = 0x2fa0a4, HORN = 0xece3c8;
    const coil = [];
    for (let i = 0; i <= 12; i++) { // rosca de la cola hacia el cuello
      const a = i / 12 * Math.PI * 2.5 - 0.6, r = 0.36 - i * 0.017;
      coil.push([Math.cos(a) * r, 0.07 + i * 0.019, -Math.sin(a) * r]);
    }
    const end = coil.at(-1);
    loft(b, coil, [0.025, 0.09, 0.115, 0.12], HIDE, { sides: 5, steps: 21 });
    const neck = [end, [-0.06, 0.44, -0.08], [0, 0.57, -0.06], [0, 0.7, 0.04]];
    loft(b, neck, [0.12, 0.1, 0.09, 0.095], HIDE, { sides: 7, steps: 7 });
    loft(b, neck.map(([x, y, z]) => [x, y - 0.015, z + 0.045]), [0.09, 0.075, 0.068, 0.065], BELLY, { sides: 5, steps: 5 });
    spike(b, coil[0], [coil[0][0] - coil[1][0], 0.3, coil[0][2] - coil[1][2]], 0.13, 0.055, WING, { sides: 4, scale: [1, 1, 1] });
    ball(b, 0.15, HIDE, [0, 0.74, 0.07], { sides: 6, rings: 5, scale: [1, 0.9, 1] });
    b.box(0.17, 0.1, 0.2, HIDE, { pos: [0, 0.715, 0.24] }); // hocico
    b.box(0.14, 0.04, 0.17, BELLY, { pos: [0, 0.63, 0.22], rot: [0.22, 0, 0] });
    for (const s of [-1, 1]) {
      ball(b, 0.024, 0x232347, [s * 0.05, 0.765, 0.335], { sides: 4, rings: 2 });
      eye(b, [s * 0.09, 0.8, 0.16], 0.048, [s * 0.45, 0, 1], 0xffd23c);
      b.box(0.1, 0.035, 0.08, HIDE, { pos: [s * 0.09, 0.855, 0.16], rot: [0.2, 0, s * 0.3] });
      spike(b, [s * 0.06, 0.82, 0.03], [s * 0.4, 0.8, -0.6], 0.24, 0.05, HORN);
      spike(b, [s * 0.05, 0.665, 0.3], [0, -1, 0.1], 0.055, 0.018, HORN, { sides: 3 });
      slab(b, [[0, 0], [0.16, 0.36], [0.36, 0.42], [0.31, 0.27], [0.35, 0.14], [0.23, 0.15], [0.21, 0.02], [0.1, 0.07]], 0.022, WING, { pos: [s * 0.08, 0.4, -0.12], rot: [0, s > 0 ? 0.35 : Math.PI - 0.35, 0] });
      b.rod([s * 0.08, 0.4, -0.12], [s * 0.23, 0.76, -0.175], 0.022, HIDE, { sides: 4 });
      ball(b, 0.065, HIDE, [s * 0.16, 0.05, 0.31], { sides: 5, rings: 3, scale: [1, 0.75, 1.3] });
      loft(b, [[s * 0.07, 0.42, -0.02], [s * 0.16, 0.25, 0.16], [s * 0.16, 0.06, 0.3]], [0.06, 0.045, 0.035], HIDE, { sides: 4, steps: 3 });
    }
    for (const [y, z] of [[0.89, 0], [0.74, -0.11], [0.6, -0.15], [0.47, -0.18]]) spike(b, [0, y - 0.04, z], [0, 0.6, -1], 0.1, 0.035, HORN, { sides: 4 });
    fit(b, 0.97);
  }
};
