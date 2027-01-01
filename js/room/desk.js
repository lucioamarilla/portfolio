/* Desk { Desk_Frame, Desk_Top, Drawer_1..4, Mousepad } */

import * as THREE from 'three';
import { createBrush } from '../engine/brush.js';
import { LAYER, PartBuilder, createGroup } from '../engine/geometry.js';
import { COLORS } from '../engine/palette.js';
import { addFinish, createCanvasTexture, createSurface, createSurfaceMaterial } from '../engine/surface.js';
import { seededRandom } from '../lib/random.js';
import { LAYOUT } from './layout.js';

/** Vetas de madera sobre cuatro tablones. */
function drawWood(ctx, W, H) {
  const rand = seededRandom(23), planks = 4, h = H / planks;
  for (let i = 0; i < planks; i++) {
    const tone = 0.93 + rand() * 0.12;
    ctx.fillStyle = `rgb(${[169, 90, 46].map((c) => Math.min(255, c * tone)).join()})`;
    ctx.fillRect(0, i * h, W, h);
    ctx.save();
    ctx.beginPath(); ctx.rect(0, i * h, W, h); ctx.clip();
    const bend = rand() * 9, knot = rand() * W, ky = i * h + h * (0.3 + rand() * 0.4);
    for (let k = 0; k < 26; k++) {
      const y0 = i * h + (k + rand()) * h / 26;
      ctx.strokeStyle = `rgba(${rand() > 0.35 ? '92,42,18' : '214,138,84'},${0.06 + rand() * 0.16})`;
      ctx.lineWidth = 0.8 + rand() * 2.4;
      ctx.beginPath();
      for (let x = 0; x <= W; x += 24) {
        const pull = Math.exp(-(((x - knot) / 90) ** 2)) * (y0 - ky) * -0.6;
        const y = y0 + Math.sin(x / 210 + bend + k * 0.12) * 4 - pull;
        x ? ctx.lineTo(x, y) : ctx.moveTo(x, y);
      }
      ctx.stroke();
    }
    ctx.restore();
    ctx.fillStyle = 'rgba(40,16,6,.7)'; ctx.fillRect(0, i * h, W, 2.5);
  }
  // Uso: marcas de vasos, rayones y el borde de adelante pelado
  const b = createBrush(ctx, W, H, 5);
  b.blots(26, W / 9, 0.16, 0.35);
  for (const [x, y, r] of [[0.8, 0.52, 27], [0.815, 0.56, 26], [0.13, 0.3, 27], [0.62, 0.2, 25]]) { ctx.strokeStyle = 'rgba(46,18,6,.5)'; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(x * W, y * H, r * W / 1024, b.rand() * 2, 4 + b.rand() * 3); ctx.stroke(); }
  for (let i = 0; i < 26; i++) b.crack(b.rand() * W, b.rand() * H, b.rand() * 6, 3, 14 + b.rand() * 18, b.shade(b.rand() > 0.3, 0.3), 1);
  for (let i = 0; i < 90; i++) { ctx.fillStyle = `rgba(206,158,112,${b.rand() * 0.6})`; ctx.fillRect(W * (0.25 + b.rand() * 0.5), H - b.rand() ** 2 * H * 0.09, 4 + b.rand() * 26, 1 + b.rand() * 4); }
}

export function createDesk() {
  const { width, depth, top, thickness, z } = LAYOUT.desk;
  const frame = new PartBuilder({ maxEdge: 0.15 });

  frame.box(width, thickness, depth, COLORS.woodTop, { pos: [0, top - thickness / 2 - 0.0006, 0], bevel: 0.008, gloss: 0.3 });

  // Patas izquierdas, travesaños y panel trasero
  const legH = top - thickness, legX = -width / 2 + 0.08;
  for (const legZ of [-0.33, 0.33]) frame.box(0.07, legH, 0.07, COLORS.woodFrame, { pos: [legX, legH / 2, legZ], bevel: 0.01 });
  frame.box(0.045, 0.06, 0.62, COLORS.woodFrame, { pos: [legX, 0.14, 0], bevel: 0.008 });
  frame.box(0.045, 0.07, 0.62, COLORS.woodFrame, { pos: [legX, legH - 0.04, 0] });
  frame.box(1.6, 0.26, 0.025, COLORS.woodFrame, { pos: [-0.25, legH - 0.13, -0.33] });

  // Cuerpo de la cajonera
  const cab = { w: 0.46, h: legH - 0.05, d: 0.7, x: width / 2 - 0.27 };
  frame.box(cab.w, cab.h, cab.d, COLORS.woodFrame, { pos: [cab.x, 0.05 + cab.h / 2, -0.01], bevel: 0.008 });
  frame.box(cab.w - 0.05, 0.05, cab.d - 0.06, COLORS.woodDark, { pos: [cab.x, 0.025, -0.02] });

  const wood = createCanvasTexture(1024, 380, (ctx) => drawWood(ctx, 1024, 380));
  const inset = 0.006;
  const surface = createSurface('Desk_Top', {
    origin: [-width / 2 + inset, top, z + depth / 2 - inset], u: [width - inset * 2, 0, 0], v: [0, 0, -(depth - inset * 2)],
    size: 1024, texture: wood, gloss: 0.35
  });
  surface.position.z = -z; // la superficie ya viene en coordenadas del mundo
  const desk = createGroup('Desk', frame.build('Desk_Frame'), surface);

  const gap = 0.012, drawerH = (cab.h - gap * 5) / 4;
  for (let i = 0; i < 4; i++) {
    const drawer = new PartBuilder({ maxEdge: 0.09 })
      .box(cab.w - gap * 2, drawerH, 0.026, COLORS.drawer, { bevel: 0.007, gloss: 0.3 })
      .box(0.15, 0.014, 0.012, COLORS.handle, { pos: [0, drawerH * 0.16, 0.032], bevel: 0.004, gloss: 0.8 })
      .box(0.012, 0.012, 0.026, COLORS.handle, { pos: [-0.06, drawerH * 0.16, 0.018] })
      .box(0.012, 0.012, 0.026, COLORS.handle, { pos: [0.06, drawerH * 0.16, 0.018] })
      .build(`Drawer_${i + 1}`); // 1 = el de arriba
    drawer.position.set(cab.x, 0.05 + cab.h - gap - drawerH / 2 - i * (drawerH + gap), cab.d / 2);
    desk.add(drawer);
  }
  desk.position.z = z;
  return desk;
}

/** Dibujo del mousepad: un pez koi y ondas de agua, en trazos simples. */
function drawKoi(ctx) {
  const { padBase, padKoi, padInk } = COLORS;
  ctx.fillStyle = padBase;
  ctx.fillRect(0, 0, 1024, 420);
  ctx.lineCap = 'round';

  // Ondas de agua
  ctx.strokeStyle = padInk;
  const ripple = (x, y, radii, from, to) => radii.forEach((radius, i) => {
    ctx.lineWidth = 3 - i * 0.5;
    ctx.beginPath();
    ctx.arc(x, y, radius, from + i * 0.12, to - i * 0.12);
    ctx.stroke();
  });
  ripple(120, 215, [112, 134, 156], -0.55, 0.75);
  ripple(120, 215, [112, 134], 2.5, 3.7);
  ripple(1024, 420, [90, 116, 142, 168], Math.PI, Math.PI * 1.5);

  // Koi visto desde arriba, nadando en curva
  ctx.save();
  ctx.translate(120, 205);
  ctx.rotate(0.3);
  ctx.fillStyle = padKoi;
  const shape = (...curves) => {
    ctx.beginPath();
    curves.forEach((c, i) => (i ? ctx.bezierCurveTo(...c) : ctx.moveTo(...c)));
    ctx.closePath();
    ctx.fill();
  };
  shape([0, -112], [34, -104, 38, -40, 24, 10], [14, 48, 2, 66, -12, 84], [-14, 60, -26, 30, -30, -8], [-36, -58, -26, -106, 0, -112]); // cuerpo
  shape([-12, 76], [10, 92, 26, 118, 22, 146], [6, 132, -6, 124, -14, 112], [-26, 126, -44, 136, -62, 138], [-52, 112, -34, 88, -12, 76]); // cola
  shape([27, -50], [52, -48, 68, -30, 70, -8], [52, -14, 38, -20, 28, -26]);       // aletas
  shape([-32, -46], [-56, -40, -70, -20, -70, 2], [-54, -6, -42, -14, -33, -22]);
  ctx.fillStyle = padBase; // manchas claras
  shape([-4, -66], [16, -70, 22, -48, 12, -36], [0, -26, -18, -40, -4, -66]);
  shape([-12, 6], [4, 0, 12, 14, 4, 28], [-6, 36, -20, 22, -12, 6]);
  ctx.fillStyle = padInk; // ojos
  for (const x of [-15, 17]) { ctx.beginPath(); ctx.arc(x, -88, 4, 0, Math.PI * 2); ctx.fill(); }
  ctx.restore();

  // Borde cosido
  ctx.lineWidth = 4;
  ctx.strokeRect(5, 5, 1014, 410);
  // Donde se apoya la mano quedó más oscuro
  const b = createBrush(ctx, 1024, 420, 9);
  b.blots(16, 120, 0.12, 0.2); b.specks(1200, 0.12, 0.3, 4);
  for (const [x, y, r] of [[740, 270, 170], [420, 380, 220]]) { const g = ctx.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, 'rgba(70,52,36,.34)'); g.addColorStop(1, 'rgba(70,52,36,0)'); ctx.fillStyle = g; ctx.fillRect(0, 0, 1024, 420); }
}

/** Apoya un dibujo sobre el escritorio y toma prestado su mapa de luz. */
export function createMousepad(desk) {
  const W = 0.95, D = 0.39, H = 0.006;
  const edge = new PartBuilder({ maxEdge: 0.08 }).box(W, H, D, COLORS.padBase, { pos: [0, H / 2, 0] }).build('Mousepad_Edge');
  edge.layers.disable(LAYER.occluder);
  const { O, A, B, lightmap } = desk.getObjectByName('Desk_Top').userData.surface;
  const g = addFinish(new THREE.PlaneGeometry(W, D).rotateX(-Math.PI / 2), 0xffffff, 0.02);
  const art = new THREE.Mesh(g, createSurfaceMaterial({ O, A, B }, lightmap.texture, createCanvasTexture(1024, 420, drawKoi)));
  art.name = 'Mousepad_Art';
  art.position.y = H + 0.0006;
  const mousepad = createGroup('Mousepad', edge, art);
  mousepad.position.set(0.04, LAYOUT.desk.top, 0.17);
  return mousepad;
}
