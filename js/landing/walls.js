/* Las paredes de la página, pintadas con los mismos pinceles que las del 3D. */

import { createBrush, drawWall } from '../engine/brush.js';

/** Cada azulejo de pared, según el valor que toma en el CSS. */
export const wallTiles = new Map();

function tile(name, base, seed, { stain = 0.1, color = null } = {}) {
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 256;
  const ctx = canvas.getContext('2d'), b = createBrush(ctx, 256, 256, seed);
  b.fill(base); b.blots(26, 70, stain, 0.45, color); b.streaks(70, 0.035, { vertical: true, length: 0.5, thick: 4 }); b.specks(1500, 0.08);
  const url = `url(${canvas.toDataURL()})`;
  wallTiles.set(url, canvas);
  document.documentElement.style.setProperty(name, url);
}

/** La pared del pasillo y su friso. Miden poco y se agrandan con píxeles parejos. */
export function paintWalls({ wall, dado }) {
  let W = wall.width = 520, H = wall.height = 300, ctx = wall.getContext('2d');
  drawWall(ctx, W, H, { base: '#aaa38e', under: '150,158,150', seed: 91, damp: 0 });
  createBrush(ctx, W, H, 17).crack(W * 0.42, 0, 1.5, 18, 9, 'rgba(30,24,16,.55)', 1);
  const lamp = ctx.createRadialGradient(W * 0.74, H * 0.12, 4, W * 0.74, H * 0.2, H * 1.15); // el aplique del pasillo
  lamp.addColorStop(0, 'rgba(255,214,150,.62)'); lamp.addColorStop(0.35, 'rgba(255,196,120,.2)'); lamp.addColorStop(1, 'rgba(8,10,10,.2)');
  ctx.fillStyle = lamp; ctx.fillRect(0, 0, W, H);

  W = dado.width = 520; H = dado.height = 120; ctx = dado.getContext('2d');
  const b = createBrush(ctx, W, H, 17);
  b.fill('#344d40'); b.blots(20, 40, 0.18, 0.3); b.streaks(50, 0.1, { vertical: true, length: 0.6, light: 0.2, thick: 2 });
  for (let i = 0; i < 9; i++) { const x = W * (0.3 + b.rand() * 0.7), y = H - b.rand() ** 2 * 50; for (let k = 0; k < 8; k++) b.chip(x + (b.rand() + b.rand() - 1) * 22, y + (b.rand() + b.rand() - 1) * 9, 1 + b.rand() ** 2 * 6, 'rgba(160,154,134,.8)'); }
  ctx.fillStyle = 'rgba(20,16,10,.85)'; ctx.fillRect(0, 0, W, 2);
  tile('--wall-green', '#62904a', 23); tile('--wall-dark', '#22312b', 31, { stain: 0.1 }); tile('--wall-cream', '#aaa38e', 47); tile('--wall-moss', '#385244', 59);
}
