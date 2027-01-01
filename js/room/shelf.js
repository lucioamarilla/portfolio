/* Estante del escritorio, notas pegadas y switch. */

import * as THREE from 'three';
import { FONT, INK, createBrush, drawSheet, drawTape } from '../engine/brush.js';
import { PartBuilder, createGroup } from '../engine/geometry.js';
import { createBlinkMaterial } from '../engine/material.js';
import { COLORS } from '../engine/palette.js';
import { createCanvasTexture, createWallArt } from '../engine/surface.js';
import { LAYOUT } from './layout.js';

/** Estante con carpetas de la facultad, un rollo de cable y cajas. */
export function createShelf() {
  const { x, y, width: W, depth: D } = LAYOUT.shelf;
  const board = new PartBuilder({ maxEdge: 0.12 }).box(W, 0.026, D, COLORS.woodTop, { pos: [0, 0, D / 2] });
  for (const s of [-1, 1]) {
    board.box(0.016, 0.12, 0.012, COLORS.handle, { pos: [s * W * 0.36, -0.06, 0.008] });
    board.box(0.016, 0.012, D * 0.8, COLORS.handle, { pos: [s * W * 0.36, -0.018, D * 0.4] });
  }
  // Carpetas: el lomo escrito a mano se agrega en addArt
  const folders = [['Redes', 0x26303a, 0.05, 0.27], ['Comunicaciones', 0x6b2a24, 0.042, 0.262], ['SGIU', 0xb9b2a0, 0.036, 0.255]];
  let bx = -0.42;
  const labels = folders.map(([name, color, w, h], i) => {
    const lean = i === 2 ? -0.13 : 0, px = bx + w / 2 + (lean ? 0.022 : 0);
    board.box(w, h, 0.17, color, { pos: [px, 0.013 + h / 2, D * 0.46], rot: [0, 0, -lean], skin: 'cardboard' });
    board.box(w - 0.008, h - 0.014, 0.16, 0xd9d4c4, { pos: [px, 0.013 + h / 2, D * 0.46 - 0.006], rot: [0, 0, -lean], skin: 'plain' });
    bx += w + 0.002;
    return { name, x: px, y: 0.013 + h * 0.56, w: w * 0.72, h: h * 0.62, lean };
  });
  // Rollo de cable de red con la punta suelta
  const cx = 0.345, cz = D * 0.52;
  for (let i = 0; i < 5; i++) board.add(new THREE.TorusGeometry(0.066 + (i % 2) * 0.006, 0.0085, 5, 14), 0x6d7f94, { pos: [cx + (i % 3) * 0.002, 0.022 + i * 0.0125, cz], rot: [Math.PI / 2, 0, i], skin: 'rubber' });
  board.tube([[cx + 0.07, 0.06, cz], [cx + 0.1, 0.05, cz + 0.07], [cx + 0.085, -0.08, cz + 0.1], [cx + 0.1, -0.2, cz + 0.085]], 0.0045, 0x6d7f94, { skin: 'rubber' });
  board.box(0.011, 0.02, 0.009, 0xc9d3d6, { pos: [cx + 0.1, -0.21, cz + 0.085] });
  const shelf = createGroup('Shelf', board.build('Shelf_Board'));
  shelf.userData.addArt = (surface) => labels.forEach(({ name, x: px, y: py, w, h, lean }) => {
    const art = createCanvasTexture(40, 200, (ctx) => {
      ctx.fillStyle = '#e9e5d8'; ctx.fillRect(0, 0, 40, 200); ctx.strokeStyle = 'rgba(80,60,30,.5)'; ctx.strokeRect(1, 1, 38, 198);
      ctx.translate(20, 100); ctx.rotate(-Math.PI / 2); ctx.fillStyle = INK; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.font = `30px ${FONT.pen}`; ctx.fillText(name, 0, 1, 188);
    });
    const label = createWallArt(`Folder_${name}`, w, h, surface, art, D * 0.46 + 0.0865);
    label.position.x = px; label.position.y = py; label.rotation.z = -lean;
    shelf.add(label);
  });
  shelf.position.set(x, y, LAYOUT.room.back);
  return shelf;
}

/** Hojas pegadas sobre el escritorio: el croquis y la tabla de VLAN del proyecto de Papel Misionero. */
export function createNotes({ design }) {
  const group = createGroup('Notes');
  const sketch = createCanvasTexture(260, 370, (ctx) => {
    const W = 260, H = 370;
    drawSheet(ctx, W, H, { kind: 'cuadriculada', seed: 13, step: 13 });
    ctx.strokeStyle = ctx.fillStyle = INK; ctx.lineWidth = 2.2; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    const { rand } = createBrush(ctx, W, H, 31), wobble = () => (rand() - 0.5) * 3;
    const wire = (ax, ay, bx, by) => { ctx.beginPath(); ctx.moveTo(ax, ay); ctx.quadraticCurveTo((ax + bx) / 2 + wobble() * 2, (ay + by) / 2 + wobble() * 2, bx, by); ctx.stroke(); };
    const node = (x, y, w, text) => { ctx.beginPath(); ctx.moveTo(x - w / 2 + wobble(), y - 13); ctx.lineTo(x + w / 2, y - 13 + wobble()); ctx.lineTo(x + w / 2 + wobble(), y + 13); ctx.lineTo(x - w / 2, y + 13 + wobble()); ctx.closePath(); ctx.stroke(); ctx.font = `17px ${FONT.pen}`; ctx.fillText(text, x, y + 1, w - 6); };
    wire(76, 52, 124, 76); wire(186, 52, 138, 76); wire(130, 104, 130, 124); wire(130, 152, 130, 172); wire(130, 200, 130, 222);
    node(70, 38, 62, 'ISP A'); node(190, 38, 62, 'ISP B'); node(130, 90, 84, 'R1-EDGE'); node(130, 138, 84, 'Firewall'); node(130, 186, 118, 'R1-INTERVLAN'); node(130, 236, 118, 'SW-CORE');
    ['ADM', 'PROD', 'GUARD', 'BASCU'].forEach((t, i) => { const x = 39 + i * 61; wire(108 + i * 14, 250, x - 5, 296); wire(114 + i * 14, 250, x + 5, 296); node(x, 310, 52, t); });
    ctx.strokeStyle = '#b3261e'; ctx.lineWidth = 2.6; ctx.beginPath(); ctx.ellipse(130, 236, 76, 24, -0.05, 0.3, 6.9); ctx.stroke();
    ctx.fillStyle = '#b3261e'; ctx.font = `19px ${FONT.pen}`; ctx.fillText('doble enlace', 196, 272);
    ctx.fillStyle = INK; ctx.fillText('+ 4 sin respaldo', 130, 346);
  });
  const table = createCanvasTexture(300, 226, (ctx) => {
    drawSheet(ctx, 300, 226, { kind: 'rayada', seed: 41, step: 25 });
    ctx.fillStyle = INK; ctx.font = `22px ${FONT.pen}`; ctx.textBaseline = 'alphabetic';
    design.vlans.forEach(([id, net, use], i) => { const y = 47 + i * 25; ctx.fillText(id, 48, y); ctx.fillText(net.replace('.0/24', '.x'), 82, y); ctx.fillText(use, 178, y, 116); });
  });
  const note = createCanvasTexture(96, 96, (ctx) => {
    ctx.fillStyle = '#e3c94e'; ctx.fillRect(0, 0, 96, 96); ctx.fillStyle = 'rgba(90,60,0,.16)'; ctx.fillRect(0, 0, 96, 20);
    ctx.fillStyle = INK; ctx.font = `25px ${FONT.pen}`; ctx.fillText('core', 10, 42); ctx.font = `21px ${FONT.pen}`; ctx.fillText('10.10.99.2', 8, 70, 82);
  });
  group.userData.addArt = (surface) => {
    const pin = (name, w, h, x, y, turn, texture) => { const m = createWallArt(name, w, h, surface, texture, 0.004); m.position.set(x, y, LAYOUT.room.back + 0.004); m.rotation.z = turn; group.add(m); return m; };
    const strip = createCanvasTexture(64, 24, (ctx) => drawTape(ctx, 32, 12, 64, 24));
    pin('Note_Sketch', 0.3, 0.427, 0.12, 1.72, -0.025, sketch); pin('Note_Table', 0.31, 0.233, 0.47, 1.83, 0.045, table); pin('Note_Post', 0.085, 0.085, 0.4, 1.62, 0.07, note);
    for (const [x, y, a] of [[0, 1.925, 0.7], [0.27, 1.92, -0.6], [0.35, 1.935, 0.3], [0.61, 1.945, -0.5]]) { const t = pin('Note_Tape', 0.08, 0.026, x, y, a, strip); t.position.z += 0.003; }
  };
  return group;
}

/** Switch de red sobre el estante: por acá se entra a la red de Papel Misionero. */
export function createSwitch() {
  const W = 0.27, H = 0.042, D = 0.13;
  const body = new PartBuilder({ maxEdge: 0.05 })
    .box(W, H, D, 0x3b5a63, { pos: [0, H / 2, 0], bevel: 0.005, gloss: 0.4 })
    .box(W - 0.012, H - 0.01, 0.004, COLORS.blackEdge, { pos: [0, H / 2, D / 2] });
  const jacks = [0, 2, 3, 6];
  for (let i = 0; i < 8; i++) {
    const px = -0.092 + i * 0.022;
    body.box(0.016, 0.014, 0.003, COLORS.black, { pos: [px, H / 2 - 0.004, D / 2 + 0.002] });
    if (!jacks.includes(i)) continue;
    const color = [COLORS.accent, COLORS.alert, COLORS.white, COLORS.accent][jacks.indexOf(i)];
    body.box(0.011, 0.01, 0.016, color, { pos: [px, H / 2 - 0.004, D / 2 + 0.009], bevel: 0.002 });
    body.tube([[px, H / 2 - 0.004, D / 2 + 0.015], [px + 0.01, H / 2 - 0.012, D / 2 + 0.035], [px + 0.02 + i * 0.004, -0.05, D / 2 + 0.028], [0.12 - i * 0.004, -0.085, -0.03], [0.125, -0.09, -D / 2 - 0.012]], 0.0032, color, { steps: 18, sides: 5 });
  }
  const leds = new PartBuilder();
  for (let i = 0; i < 8; i++) leds.box(0.006, 0.004, 0.002, i === 5 ? COLORS.alert : COLORS.accent, { pos: [-0.092 + i * 0.022, H / 2 + 0.0105, D / 2 + 0.003] });
  leds.box(0.006, 0.006, 0.002, COLORS.accent, { pos: [0.115, H / 2, D / 2 + 0.003] });
  const group = createGroup('Switch', body.build('Switch_Body'), leds.build('Switch_LEDs', createBlinkMaterial(9)));
  group.position.set(LAYOUT.shelf.x + 0.06, LAYOUT.shelf.y + 0.013, LAYOUT.room.back + 0.1);
  return group;
}
