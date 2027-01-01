/* Texturas de 128 x 128, como las de PlayStation 2. El gris medio deja el
   color de la pieza como está. */

import * as THREE from 'three';
import { createBrush } from './brush.js';
import { COLORS } from './palette.js';
import { U } from './uniforms.js';

const SKIN_SIZE = 128;

const SKIN_PAINT = {
  plain(ctx, b) { b.blots(14, 34, 0.12); b.specks(700, 0.1); },
  wood(ctx, b, S) { // veta a lo largo de X
    b.blots(6, 40, 0.16);
    for (let k = 0; k < 34; k++) {
      ctx.strokeStyle = b.shade(b.rand() > 0.72, 0.1 + b.rand() * 0.24); ctx.lineWidth = 0.6 + b.rand() * 2; ctx.beginPath();
      const y = b.rand() * S, w = b.rand() * 3;
      for (let x = 0; x <= S; x += 8) ctx.lineTo(x, y + Math.sin(x / S * Math.PI * 2 + k) * w);
      ctx.stroke();
    }
    b.streaks(14, 0.28, { length: 0.4, light: 0.8, thick: 0.6 });
  },
  painted(ctx, b, S) { // madera pintada, con la pintura saltada
    b.blots(10, 34, 0.14); b.streaks(40, 0.09);
    for (let i = 0; i < 9; i++) { ctx.fillStyle = `rgba(186,140,100,${0.25 + b.rand() * 0.4})`; ctx.fillRect(b.rand() * S, b.rand() * S, 1 + b.rand() * 5, 1 + b.rand() * 2); }
    b.streaks(8, 0.3, { length: 0.25, light: 0.8, thick: 0.5 });
  },
  cardboard(ctx, b, S) {
    for (let y = 0; y < S; y += 4) { ctx.fillStyle = b.shade(false, 0.05 + b.rand() * 0.05); ctx.fillRect(0, y, S, 1.5); }
    b.blots(8, 30, 0.16, 0.3); b.specks(500, 0.14);
    for (let i = 0; i < 3; i++) b.crack(b.rand() * S, b.rand() * S, b.rand() * 6, 5, 9, b.shade(false, 0.25));
  },
  plastic(ctx, b) { b.blots(10, 36, 0.13, 0.65); b.specks(420, 0.13, 0.8, 1); b.streaks(10, 0.18, { length: 0.3, light: 0.9, thick: 0.4 }); },
  metal(ctx, b) { b.streaks(90, 0.14, { thick: 1 }); b.blots(8, 22, 0.24, 0.2, '96,54,26'); b.specks(160, 0.3, 0.3, 1); },
  fabric(ctx, b, S) {
    for (let y = 0; y < S; y += 2) for (let x = 0; x < S; x += 2) { ctx.fillStyle = b.shade((x + y) % 4 === 0, 0.05 + b.rand() * 0.12); ctx.fillRect(x, y, 1, 1); }
    b.blots(10, 30, 0.2, 0.55);
  },
  denim(ctx, b, S) {
    for (let y = 0; y < S; y++) for (let x = (y * 2) % 4; x < S; x += 4) { ctx.fillStyle = b.shade(true, 0.06 + b.rand() * 0.16); ctx.fillRect(x, y, 2, 1); }
    b.blots(9, 30, 0.34, 0.65); b.blots(6, 14, 0.2, 0);
  },
  fleece(ctx, b, S) {
    b.blots(26, 16, 0.16); b.specks(1500, 0.12, 0.6, 1);
    for (let i = 0; i < 9; i++) { // pliegues
      const x = b.rand() * S, y = b.rand() * S, l = 20 + b.rand() * 40, a = (b.rand() - 0.5) * 0.8;
      for (const [d, light] of [[0, false], [3, true]]) { ctx.strokeStyle = b.shade(light, 0.16); ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(x, y + d); ctx.quadraticCurveTo(x + l / 2, y + d + a * 24, x + l, y + d + a * l); ctx.stroke(); }
    }
  },
  sheet(ctx, b, S) { // chapa acanalada: ondas a lo largo de X
    for (let x = 0; x < S; x += 8) { const g = ctx.createLinearGradient(x, 0, x + 8, 0); g.addColorStop(0, b.shade(false, 0.42)); g.addColorStop(0.45, b.shade(true, 0.24)); g.addColorStop(1, b.shade(false, 0.16)); ctx.fillStyle = g; ctx.fillRect(x, 0, 8, S); }
    b.streaks(26, 0.3, { vertical: true, length: 0.8, light: 0.15, thick: 3 });
    b.blots(12, 24, 0.4, 0, '110,52,20');
    ctx.fillStyle = b.shade(false, 0.4); ctx.fillRect(0, 63, S, 1.5);
  },
  concrete(ctx, b, S) {
    b.blots(20, 30, 0.2, 0.35); b.specks(1400, 0.17);
    for (let i = 0; i < 4; i++) b.crack(b.rand() * S, b.rand() * S, b.rand() * 6, 9, 7, b.shade(false, 0.35));
  },
  stucco(ctx, b, S) { // pared exterior: chorreaduras y humedad
    b.blots(16, 30, 0.18, 0.4); b.specks(900, 0.12);
    b.streaks(30, 0.17, { vertical: true, length: 0.9, light: 0.1, thick: 4 });
    b.blots(8, 26, 0.3, 0, '120,62,30');
    b.crack(b.rand() * S, 0, 1.4, 12, 8, b.shade(false, 0.4));
  },
  bark(ctx, b) { b.blots(8, 24, 0.3); b.streaks(80, 0.4, { length: 0.4, light: 0.3, thick: 3 }); },
  flesh(ctx, b) { b.blots(16, 30, 0.12, 0.5, '190,70,50'); b.specks(500, 0.06); },
  hair(ctx, b) { b.streaks(150, 0.34, { vertical: true, length: 0.7, light: 0.42, thick: 1.6 }); b.blots(5, 30, 0.2, 0.4); },
  leather(ctx, b, S) {
    b.blots(12, 28, 0.2, 0.6);
    for (let i = 0; i < 34; i++) b.crack(b.rand() * S, b.rand() * S, b.rand() * 6, 4, 5, b.shade(b.rand() > 0.6, 0.2), 0.7);
  },
  rubber(ctx, b) { b.specks(1700, 0.24, 0.55, 1); b.blots(6, 30, 0.24, 0.6); },
  leaf(ctx, b, S) { b.blots(12, 26, 0.3, 0.6); b.streaks(20, 0.2, { length: 0.7 }); ctx.fillStyle = b.shade(true, 0.2); ctx.fillRect(0, S / 2, S, 1); },
  /** Pino recortado: dos de estos cruzados hacen un árbol. */
  pine(ctx, b, S) {
    ctx.clearRect(0, 0, S, S);
    ctx.fillStyle = 'rgb(96,70,48)'; ctx.fillRect(S / 2 - 3, S * 0.45, 6, S * 0.55);
    for (let i = 0; i < 900; i++) {
      const t = b.rand() ** 0.8, w = 5 + t * 44 * (0.7 + 0.3 * Math.sin(t * 46)), y = 3 + t * S * 0.84, dx = (b.rand() * 2 - 1) * w;
      const l = 40 + b.rand() * 74 - Math.abs(dx) * 0.4;
      ctx.fillStyle = `rgb(${l * 0.82},${l * 1.08},${l * 0.5})`;
      ctx.fillRect(Math.round(S / 2 + dx), Math.round(y + Math.abs(dx) * 0.22), 3 + b.rand() * 4, 2);
    }
  },
  /** Mata de pasto alto, recortada. */
  weed(ctx, b, S) {
    ctx.clearRect(0, 0, S, S);
    for (let i = 0; i < 70; i++) {
      const x = S * (0.15 + b.rand() * 0.7), h = S * (0.3 + b.rand() * 0.62), lean = (x / S - 0.5) * 50 + (b.rand() - 0.5) * 30, l = 60 + b.rand() * 80;
      ctx.strokeStyle = `rgb(${l * 1.05},${l * 1.12},${l * 0.5})`; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.moveTo(x, S); ctx.quadraticCurveTo(x, S - h * 0.6, x + lean, S - h); ctx.stroke();
    }
  },
  /** Cara: se proyecta de frente sobre la cabeza. Va en tonos relativos al color de piel. */
  face(ctx, b, S) {
    b.blots(14, 26, 0.1, 0.5, '190,70,50');
    const c = S / 2, soft = (x, y, rx, ry, color, a) => { ctx.save(); ctx.translate(x, y); ctx.scale(rx, ry); const g = ctx.createRadialGradient(0, 0, 0, 0, 0, 1); g.addColorStop(0, `rgba(${color},${a})`); g.addColorStop(1, `rgba(${color},0)`); ctx.fillStyle = g; ctx.fillRect(-1, -1, 2, 2); ctx.restore(); };
    const line = (width, color, from, mid, to) => { ctx.lineWidth = width; ctx.strokeStyle = color; ctx.beginPath(); ctx.moveTo(...from); ctx.quadraticCurveTo(...mid, ...to); ctx.stroke(); };
    soft(c, 120, 52, 26, '52,40,38', 0.36);                     // barba apenas crecida
    soft(c, 95, 18, 5, '52,38,34', 0.34);
    for (const s of [-1, 1]) {
      const x = c + s * 21;
      soft(x, 64, 17, 13, '70,34,28', 0.55);                    // ojeras
      ctx.fillStyle = 'rgb(214,206,196)'; ctx.fillRect(x - 8, 62, 16, 6);
      ctx.fillStyle = 'rgb(38,22,16)'; ctx.fillRect(x - s - 4, 61, 8, 7);
      ctx.fillStyle = 'rgb(245,245,245)'; ctx.fillRect(x - s - 3, 62, 2, 2);
      line(3.6, 'rgb(20,12,11)', [c + s * 11, 63], [x, 58], [c + s * 32, 64]);     // párpado caído
      line(1.4, 'rgba(70,36,30,.7)', [c + s * 13, 70], [x, 72.5], [c + s * 30, 69.5]);
      line(7.4, 'rgb(20,15,15)', [c + s * 9, 52], [c + s * 20, 47.5], [c + s * 28, 49]); // cejas gruesas, casi rectas
      line(4.6, 'rgb(20,15,15)', [c + s * 27, 48.8], [c + s * 32, 50], [c + s * 36, 54]);
    }
    soft(c, 89, 13, 4, '50,20,14', 0.6);
    ctx.fillStyle = 'rgb(146,88,88)';                           // labios gruesos
    ctx.beginPath(); ctx.moveTo(c - 17, 103); ctx.lineTo(c - 6, 97); ctx.lineTo(c, 99); ctx.lineTo(c + 6, 97); ctx.lineTo(c + 17, 103); ctx.lineTo(c + 9, 110); ctx.lineTo(c - 9, 110); ctx.fill();
    ctx.fillStyle = 'rgb(176,112,110)'; ctx.beginPath(); ctx.moveTo(c - 15, 103); ctx.lineTo(c + 15, 103); ctx.lineTo(c + 8, 109); ctx.lineTo(c - 8, 109); ctx.fill();
    line(2, 'rgb(62,24,22)', [c - 17, 103], [c, 104], [c + 17, 103]);
    soft(c, 114, 12, 3, '50,24,18', 0.45);
  }
};

export const SKINS = Object.keys(SKIN_PAINT);

/** Textura que le toca a cada color, si la pieza no pide otra. */
export const SKIN_OF = new Map([
  ...[COLORS.woodTop, COLORS.woodFrame, COLORS.woodDark].map((c) => [c, 'wood']),
  [COLORS.drawer, 'painted'], [COLORS.wallCap, 'painted'], [COLORS.baseboard, 'painted'],
  [COLORS.kraft, 'cardboard'], [COLORS.kraftDark, 'cardboard'], [COLORS.handle, 'metal'],
  [COLORS.black, 'plastic'], [COLORS.blackEdge, 'plastic'], [COLORS.white, 'plastic'], [COLORS.whiteShade, 'plastic'], [COLORS.alert, 'painted'],
  [COLORS.chair, 'fabric'], [COLORS.chairDark, 'fabric']
]);

export function createSkins() {
  const S = SKIN_SIZE, data = new Uint8Array(S * S * 4 * SKINS.length);
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext('2d', { willReadFrequently: true });
  SKINS.forEach((name, i) => {
    ctx.fillStyle = '#808080'; ctx.fillRect(0, 0, S, S);
    SKIN_PAINT[name](ctx, createBrush(ctx, S, S, 101 + i * 37), S);
    data.set(ctx.getImageData(0, 0, S, S).data, i * S * S * 4);
  });
  const texture = new THREE.DataArrayTexture(data, S, S, SKINS.length);
  Object.assign(texture, { wrapS: THREE.RepeatWrapping, wrapT: THREE.RepeatWrapping, magFilter: THREE.LinearFilter, minFilter: THREE.LinearMipmapNearestFilter, generateMipmaps: true, needsUpdate: true });
  U.uSkins.value = texture;
}
