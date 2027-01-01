/* Edificios de la planta. */

import * as THREE from 'three';
import { COLORS } from '../engine/palette.js';
import { seededRandom } from '../lib/random.js';

/** Cómo se ven afuera los colores del cuarto: revoque manchado, chapa y pintura vieja. */
export const WEATHERED = new Map([
  [COLORS.white, [0xc9c0a8, 'stucco']], [COLORS.whiteShade, [0xb3ab95, 'stucco']], [COLORS.alert, [0x8c4636, 'sheet']], [0xc24434, [0x7f4334, 'sheet']],
  [COLORS.kraft, [0xb9a47c, 'stucco']], [COLORS.kraftDark, [0x7b6f62, 'sheet']], [COLORS.blackEdge, [0x3d3f3e, 'metal']], [COLORS.accent, [0x5f7f62, 'painted']],
  [0x6fa848, [0x77806f, 'sheet']], [0x5d9440, [0x6b7464, 'sheet']], [COLORS.woodFrame, [0x6b4631, 'bark']], [COLORS.woodTop, [0x87593b, 'bark']], [COLORS.drawer, [0x74432f, 'bark']]
]);

/** Edificios. Cada constructor recibe el armador y las ventanas, con el origen en el centro del lote. */
export const BUILDINGS = {
  produccion(b, win) {
    const { white, whiteShade, alert, blackEdge, woodTop } = COLORS;
    b.box(0.52, 0.2, 0.36, white, { pos: [-0.04, 0.1, -0.02], bevel: 0.006 });
    for (let i = 0; i < 4; i++) { // techo en diente de sierra
      const x = -0.235 + i * 0.13;
      const roof = new THREE.BufferGeometry();
      const p = (dx, y, z) => [x + dx, y, z], n = -0.21, f = 0.17, h = 0.2, H = 0.29, L = 0, R = 0.13;
      const quads = [[p(L, H, f), p(L, h, f), p(R, h, f), p(L, H, f)], [p(L, H, n), p(R, h, n), p(L, h, n), p(L, H, n)]];
      const tri = [...quads[0].slice(0, 3), ...quads[1].slice(0, 3), p(L, H, n), p(L, H, f), p(R, h, f), p(L, H, n), p(R, h, f), p(R, h, n), p(L, h, n), p(L, h, f), p(L, H, f), p(L, h, n), p(L, H, f), p(L, H, n)];
      roof.setAttribute('position', new THREE.Float32BufferAttribute(tri.flat(), 3));
      roof.computeVertexNormals();
      b.add(roof, i % 2 ? alert : 0xc24434);
      win.box(0.004, 0.055, 0.3, 0xffffff, { pos: [x - 0.002, 0.245, -0.02] });
    }
    for (const [x, h] of [[0.27, 0.52], [0.33, 0.44]]) {
      b.cylinder(0.02, 0.028, h, whiteShade, { pos: [x, h / 2, -0.12], sides: 18 });
      b.cylinder(0.0225, 0.0235, 0.035, alert, { pos: [x, h - 0.05, -0.12], sides: 18 });
      b.cylinder(0.0205, 0.0205, 0.012, blackEdge, { pos: [x, h, -0.12], sides: 18 });
    }
    b.box(0.13, 0.12, 0.15, blackEdge, { pos: [0.3, 0.06, 0.06], bevel: 0.006 });
    for (let i = 0; i < 3; i++) win.box(0.1, 0.05, 0.004, 0xffffff, { pos: [-0.23 + i * 0.15, 0.13, 0.161] });
    b.box(0.09, 0.11, 0.006, woodTop, { pos: [0.16, 0.055, 0.161] });
    for (const [x, z] of [[-0.2, 0.215], [-0.13, 0.215], [-0.165, 0.215]]) { // bobinas de papel
      const top = x === -0.165;
      b.cylinder(0.033, 0.033, 0.06, white, { pos: [x, top ? 0.09 : 0.033, z], rot: [Math.PI / 2, 0, 0], sides: 22 });
      b.cylinder(0.01, 0.01, 0.064, COLORS.kraftDark, { pos: [x, top ? 0.09 : 0.033, z], rot: [Math.PI / 2, 0, 0], sides: 12 });
    }
  },
  acopio(b) {
    const { woodFrame, woodTop, kraft, drawer, blackEdge } = COLORS;
    for (const x of [-0.3, 0, 0.3]) for (const z of [-0.18, 0.06]) b.box(0.018, 0.2, 0.018, blackEdge, { pos: [x, 0.1, z] });
    b.box(0.68, 0.016, 0.16, 0x6fa848, { pos: [0, 0.225, -0.125], rot: [0.28, 0, 0] });
    b.box(0.68, 0.016, 0.16, 0x5d9440, { pos: [0, 0.225, 0.02], rot: [-0.28, 0, 0] });
    const rand = seededRandom(3);
    const pile = (cx, cz, base, length) => { // troncos apilados
      for (let row = 0; row < base; row++) for (let i = 0; i < base - row; i++) {
        const r = 0.021 + rand() * 0.002, y = 0.022 + row * 0.037, z = cz + (i - (base - row - 1) / 2) * 0.044;
        b.cylinder(r, r, length, [woodFrame, woodTop, drawer][Math.floor(rand() * 3)], { pos: [cx, y, z], rot: [0, 0, Math.PI / 2], sides: 10 });
        b.cylinder(r * 0.86, r * 0.86, length + 0.003, kraft, { pos: [cx, y, z], rot: [0, 0, Math.PI / 2], sides: 10 });
      }
    };
    pile(-0.17, -0.06, 4, 0.2); pile(0.13, -0.06, 4, 0.22);
    pile(-0.1, 0.17, 3, 0.26); pile(0.22, 0.17, 2, 0.17);
  },
  calidad(b, win) {
    const { white, whiteShade, accent, blackEdge } = COLORS;
    b.box(0.5, 0.17, 0.36, white, { pos: [0, 0.085, 0], bevel: 0.008 });
    b.box(0.505, 0.022, 0.365, accent, { pos: [0, 0.168, 0], bevel: 0.004 });
    b.box(0.26, 0.1, 0.22, whiteShade, { pos: [-0.08, 0.22, -0.03], bevel: 0.006 });
    b.add(new THREE.SphereGeometry(0.075, 24, 10, 0, Math.PI * 2, 0, Math.PI / 2), 0xbfe0cf, { pos: [0.15, 0.178, -0.02], gloss: 0.9 }); // cúpula
    b.cylinder(0.078, 0.078, 0.01, blackEdge, { pos: [0.15, 0.181, -0.02], sides: 28 });
    for (let i = 0; i < 6; i++) win.box(0.052, 0.06, 0.004, 0xffffff, { pos: [-0.2 + i * 0.08, 0.1, 0.181] });
    for (let i = 0; i < 4; i++) win.box(0.004, 0.06, 0.052, 0xffffff, { pos: [0.251, 0.1, -0.12 + i * 0.08] });
    win.box(0.2, 0.045, 0.004, 0xffffff, { pos: [-0.08, 0.225, 0.081] });
  },
  empaque(b, win) {
    const { kraft, kraftDark, woodDark, blackEdge, whiteShade, alert } = COLORS;
    b.box(0.52, 0.18, 0.36, kraft, { pos: [0, 0.09, -0.05], bevel: 0.006 });
    b.box(0.54, 0.014, 0.21, kraftDark, { pos: [0, 0.212, -0.147], rot: [-0.3, 0, 0] });
    b.box(0.54, 0.014, 0.21, kraftDark, { pos: [0, 0.212, 0.047], rot: [0.3, 0, 0] });
    for (let i = 0; i < 3; i++) { // portones
      const x = -0.165 + i * 0.165;
      b.box(0.115, 0.115, 0.008, i === 1 ? alert : whiteShade, { pos: [x, 0.062, 0.131] });
      for (let k = 0; k < 4; k++) b.box(0.115, 0.003, 0.003, blackEdge, { pos: [x, 0.025 + k * 0.025, 0.136] });
      b.box(0.135, 0.008, 0.04, woodDark, { pos: [x, 0.13, 0.148] });
    }
    for (let i = 0; i < 4; i++) win.box(0.004, 0.035, 0.05, 0xffffff, { pos: [0.261, 0.12, -0.18 + i * 0.085] });
    const rand = seededRandom(13);
    for (const [px, pz, n] of [[-0.2, 0.215, 5], [-0.04, 0.225, 3], [0.17, 0.215, 5]]) { // cajas sobre pallets
      b.box(0.1, 0.01, 0.08, woodDark, { pos: [px, 0.006, pz] });
      for (let i = 0; i < n; i++) b.box(0.043, 0.036, 0.036, i % 2 ? kraft : 0xd9b088, { pos: [px + (i % 2 ? 0.024 : -0.024), 0.03 + Math.floor(i / 2) * 0.0375, pz + (rand() - 0.5) * 0.012], bevel: 0.002 });
    }
  },
  guardias(b, win) {
    const { white, alert, blackEdge, woodTop, whiteShade } = COLORS;
    b.box(0.2, 0.14, 0.17, white, { pos: [-0.13, 0.07, -0.05], bevel: 0.006 });
    b.box(0.25, 0.018, 0.22, alert, { pos: [-0.13, 0.15, -0.05], bevel: 0.006 });
    win.box(0.13, 0.05, 0.004, 0xffffff, { pos: [-0.13, 0.09, 0.036] });
    win.box(0.004, 0.05, 0.09, 0xffffff, { pos: [-0.029, 0.09, -0.05] });
    // Torre de vigilancia
    for (const [x, z] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) b.rod([0.12 + x * 0.05, 0, -0.09 + z * 0.05], [0.12 + x * 0.034, 0.27, -0.09 + z * 0.034], 0.006, blackEdge);
    b.box(0.11, 0.012, 0.11, blackEdge, { pos: [0.12, 0.27, -0.09] });
    b.box(0.09, 0.075, 0.09, whiteShade, { pos: [0.12, 0.313, -0.09], bevel: 0.004 });
    win.box(0.092, 0.035, 0.092, 0xffffff, { pos: [0.12, 0.322, -0.09] });
    b.add(new THREE.ConeGeometry(0.09, 0.05, 4), alert, { pos: [0.12, 0.376, -0.09], rot: [0, Math.PI / 4, 0], flat: true });
    // Barrera
    b.box(0.03, 0.07, 0.03, blackEdge, { pos: [-0.02, 0.035, 0.14], bevel: 0.004 });
    for (let i = 0; i < 6; i++) b.box(0.045, 0.012, 0.012, i % 2 ? alert : white, { pos: [0.02 + i * 0.044, 0.068 + i * 0.012, 0.14], rot: [0, 0, 0.27] });
    b.box(0.12, 0.03, 0.05, woodTop, { pos: [-0.24, 0.015, 0.13], bevel: 0.006 });
  },
  recepcion(b, win) {
    const { white, whiteShade, blackEdge, wall } = COLORS;
    b.box(0.2, 0.13, 0.15, white, { pos: [-0.14, 0.065, -0.1], bevel: 0.006 });
    b.box(0.24, 0.014, 0.2, blackEdge, { pos: [-0.14, 0.137, -0.09], bevel: 0.004 });
    win.box(0.14, 0.05, 0.004, 0xffffff, { pos: [-0.14, 0.08, -0.024] });
    b.box(0.26, 0.014, 0.17, wall, { pos: [0.13, 0.19, -0.09], bevel: 0.004 }); // playa techada
    for (const x of [0.02, 0.24]) b.box(0.014, 0.19, 0.014, whiteShade, { pos: [x, 0.095, -0.15] });
    truck(b, win, [0.0, 0, 0.12], Math.PI, COLORS.alert);
  },
  basculas(b, win) {
    const { white, blackEdge, accent, kraft } = COLORS;
    b.box(0.13, 0.13, 0.12, white, { pos: [-0.18, 0.065, -0.12], bevel: 0.006 });
    b.box(0.16, 0.014, 0.15, accent, { pos: [-0.18, 0.137, -0.12], bevel: 0.004 });
    win.box(0.09, 0.05, 0.004, 0xffffff, { pos: [-0.18, 0.08, -0.059] });
    b.box(0.46, 0.022, 0.16, blackEdge, { pos: [0.01, 0.011, 0.07], bevel: 0.005 }); // plataforma
    for (const s of [-1, 1]) for (let i = 0; i < 6; i++) b.box(0.04, 0.003, 0.012, i % 2 ? accent : blackEdge, { pos: [-0.17 + i * 0.075, 0.0235, 0.07 + s * 0.068] });
    b.box(0.012, 0.16, 0.012, blackEdge, { pos: [0.18, 0.08, -0.07] });
    b.box(0.09, 0.045, 0.014, blackEdge, { pos: [0.18, 0.17, -0.07], bevel: 0.003 });
    win.box(0.07, 0.024, 0.004, 0xffffff, { pos: [0.18, 0.17, -0.062] });
    truck(b, win, [0.01, 0.022, 0.07], 0, kraft);
  },
  administracion(b, win) {
    const { white, whiteShade, blackEdge, accent } = COLORS;
    b.box(0.38, 0.36, 0.4, white, { pos: [0.17, 0.18, -0.04], bevel: 0.008 });
    b.box(0.4, 0.016, 0.42, blackEdge, { pos: [0.17, 0.366, -0.04], bevel: 0.004 });
    b.box(0.14, 0.05, 0.12, whiteShade, { pos: [0.22, 0.395, -0.1], bevel: 0.005 });
    b.cylinder(0.003, 0.003, 0.14, blackEdge, { pos: [0.09, 0.44, -0.12], sides: 6 });
    for (let f = 0; f < 3; f++) {
      const y = 0.09 + f * 0.105;
      for (let i = 0; i < 5; i++) if (f || i !== 2) win.box(0.05, 0.055, 0.004, 0xffffff, { pos: [0.03 + i * 0.07, y, 0.161] });
      for (let i = 0; i < 5; i++) win.box(0.004, 0.055, 0.05, 0xffffff, { pos: [0.361, y, -0.18 + i * 0.07] });
      b.box(0.384, 0.006, 0.404, accent, { pos: [0.17, y + 0.045, -0.04] });
    }
    b.box(0.07, 0.085, 0.008, blackEdge, { pos: [0.17, 0.0425, 0.161] });
    b.box(0.11, 0.008, 0.06, accent, { pos: [0.17, 0.092, 0.188] });
  }
};

function truck(b, win, [x, y, z], turn, color) {
  const at = (dx, dy, dz) => [x + (turn ? -dx : dx), y + dy, z + (turn ? -dz : dz)];
  b.box(0.21, 0.09, 0.075, color, { pos: at(-0.045, 0.075, 0), bevel: 0.005 });
  b.box(0.29, 0.012, 0.06, COLORS.blackEdge, { pos: at(0, 0.025, 0) });
  b.box(0.06, 0.07, 0.07, COLORS.white, { pos: at(0.1, 0.06, 0), bevel: 0.01 });
  win.box(0.004, 0.026, 0.055, 0xffffff, { pos: at(0.1305, 0.073, 0) });
  for (const dx of [-0.11, -0.075, 0.1]) for (const s of [-1, 1]) b.cylinder(0.0155, 0.0155, 0.012, COLORS.black, { pos: at(dx, 0.0155, s * 0.034), rot: [Math.PI / 2, 0, 0], sides: 14 });
}
