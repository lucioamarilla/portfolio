/* Corcho de proyectos y hoja de estudios. */

import { FONT, INK, createBrush, drawSheet, drawTape, writeLines } from '../engine/brush.js';
import { PartBuilder, createGroup } from '../engine/geometry.js';
import { COLORS } from '../engine/palette.js';
import { createCanvasTexture, createWallArt } from '../engine/surface.js';
import { LAYOUT } from './layout.js';

/** Corcho con un papel por proyecto. Cada uno está anotado en lo que había a mano. */
export function createBoard(projects) {
  const { right } = LAYOUT.room, W = 1.24, H = 0.82;
  // id del proyecto -> [x, y, ancho, alto, giro, papel]
  const spots = {
    'papel-misionero': [126, 126, 206, 226, -0.03, 'cuadriculada'], 'laboratorio-redes': [314, 84, 148, 126, 0.05, 'rayada'], argos: [453, 92, 114, 138, -0.04, 'lisa'],
    tfinder: [574, 116, 116, 176, 0.035, 'lisa'], dotfiles: [304, 220, 108, 108, -0.07, 'nota'], sgiu: [440, 292, 96, 176, 0.04, 'ticket'],
    're-cicla2': [112, 334, 168, 120, 0.06, 'carton'], javier: [292, 346, 152, 108, -0.03, 'cuadriculada'], 'agro-chat': [566, 308, 98, 142, 0.05, 'rayada']
  };
  const DOODLES = { // garabatos en birome, dibujados en una caja de 100 x 60
    'papel-misionero': (l, t) => { l([4, 8, 30, 8, 30, 24, 4, 24, 4, 8]); l([40, 4, 62, 4, 62, 22, 40, 22, 40, 4]); l([72, 10, 96, 10, 96, 34, 72, 34, 72, 10]); l([8, 36, 32, 36, 32, 54, 8, 54, 8, 36]); l([42, 34, 60, 34, 60, 54, 42, 54, 42, 34]); l([84, 34, 84, 44, 60, 44]); l([42, 44, 32, 44]); l([51, 34, 51, 22]); l([40, 14, 30, 16]); t('245 m', 62, 58); },
    'laboratorio-redes': (l) => { l([50, 6, 50, 24]); for (const x of [14, 38, 62, 86]) { l([50, 24, x, 42]); l([x - 8, 42, x + 8, 42, x + 8, 54, x - 8, 54, x - 8, 42]); } },
    tfinder: (l, t) => { l([50, 2, 78, 18, 78, 44, 50, 60, 22, 44, 22, 18, 50, 2]); l([50, 14, 68, 42, 32, 42, 50, 14]); l([50, 2, 50, 14]); l([78, 18, 50, 14, 22, 18]); l([68, 42, 78, 44]); l([32, 42, 22, 44]); l([68, 42, 50, 60, 32, 42]); t('20', 43, 37); },
    argos: (l) => { l([4, 32, 24, 14, 50, 6, 76, 14, 96, 32, 76, 50, 50, 58, 24, 50, 4, 32]); for (const r of [17, 7]) l(Array.from({ length: 26 }, (_, i) => (i % 2 ? 32 + Math.sin((i - 1) / 24 * 6.3) * r : 50 + Math.cos(i / 24 * 6.3) * r))); for (const x of [26, 50, 74]) l([x, x === 50 ? 2 : 9, x + (x - 50) * 0.2, x === 50 ? -8 : -1]); },
    javier: (l) => { const p = []; for (let i = 0; i <= 40; i++) p.push(6 + i * 2.2, 30 + Math.sin(i * 2.4) * 24 * Math.exp(-(((i - 18) / 11) ** 2))); l(p); },
    'agro-chat': (l) => { l([50, 60, 50, 14]); l([50, 36, 30, 26, 24, 10, 42, 16, 50, 30]); l([50, 28, 68, 20, 78, 4, 58, 8, 50, 22]); l([20, 56, 34, 60, 50, 56, 66, 60, 80, 56]); },
    're-cicla2': (l) => { l([36, 16, 64, 16, 60, 58, 40, 58, 36, 16]); l([30, 16, 70, 16]); l([44, 24, 46, 50]); l([56, 24, 54, 50]); l([82, 30, 82, 8, 74, 16]); l([82, 8, 90, 16]); }
  };
  const draw = (ctx) => {
    const b = createBrush(ctx, 640, 424, 19), { rand } = b;
    b.fill('#a8794c'); b.blots(26, 60, 0.16);
    for (let i = 0; i < 5200; i++) { ctx.fillStyle = `rgba(${rand() > 0.5 ? '76,44,20' : '218,176,124'},${0.1 + rand() * 0.3})`; ctx.fillRect(rand() * 640, rand() * 424, 1 + rand() * 3, 1 + rand() * 2); }
    for (const p of projects) {
      const spot = spots[p.id];
      if (!spot) continue;
      const [x, y, w, h, turn, kind] = spot, sheet = document.createElement('canvas');
      sheet.width = w; sheet.height = h;
      const c = sheet.getContext('2d'), ink = kind === 'nota' ? '#2a2320' : INK;
      if (kind === 'nota') { c.fillStyle = '#dcc04a'; c.fillRect(0, 0, w, h); c.fillStyle = 'rgba(80,50,0,.15)'; c.fillRect(0, 0, w, h * 0.2); }
      else drawSheet(c, w, h, { kind: ['ticket', 'carton'].includes(kind) ? 'lisa' : kind, color: { carton: '#b98f60', ticket: '#dfe0da' }[kind] ?? '#e9e6da', seed: x, step: 13 });
      c.strokeStyle = c.fillStyle = ink; c.lineWidth = 1.8; c.lineJoin = 'round';
      if (kind === 'ticket') { // recibo impreso
        c.font = `700 25px ${FONT.print}`; c.fillText(p.name, 12, 34); c.font = `12px ${FONT.print}`;
        ['Ventas', 'Stock', 'Movimientos', 'Balance'].forEach((t, i) => { c.fillText(t, 12, 62 + i * 18); c.fillText('OK', w - 26, 62 + i * 18); });
        c.fillRect(10, 134, w - 20, 1); for (let i = 10; i < w - 12; i += 3) if (rand() > 0.35) c.fillRect(i, 144, 1 + rand() * 1.4, 20);
      } else {
        c.font = `${kind === 'nota' ? 26 : w > 200 ? 30 : 23}px ${FONT.pen}`;
        const used = writeLines(c, p.name, w * (kind === 'rayada' ? 0.17 : 0.07), kind === 'nota' ? 46 : 40, w * 0.8, w > 200 ? 31 : 25);
        const k = w * 0.0082, oy = 26 + used;
        DOODLES[p.id]?.((pts) => { c.beginPath(); for (let i = 0; i < pts.length; i += 2) c.lineTo(w * 0.09 + pts[i] * k + (rand() - 0.5), oy + pts[i + 1] * k + (rand() - 0.5)); c.stroke(); },
          (t, tx, ty) => { c.font = `${Math.round(9 * k)}px ${FONT.pen}`; c.fillText(t, w * 0.09 + tx * k, oy + ty * k); });
      }
      ctx.save(); ctx.translate(x, y); ctx.rotate(turn);
      ctx.fillStyle = 'rgba(30,16,6,.4)'; ctx.fillRect(-w / 2 + 4, -h / 2 + 5, w, h);
      ctx.drawImage(sheet, -w / 2, -h / 2);
      if (rand() > 0.5) drawTape(ctx, (rand() - 0.5) * w * 0.3, -h / 2, 46, 15, (rand() - 0.5) * 0.3);
      else for (const s of w > 130 ? [-1, 1] : [0]) { ctx.fillStyle = 'rgba(0,0,0,.35)'; ctx.beginPath(); ctx.arc(s * w * 0.42 + 2, -h / 2 + 11, 5, 0, 7); ctx.fill(); ctx.fillStyle = ['#b3261e', '#27405f', '#d6d2c4'][Math.floor(rand() * 3)]; ctx.beginPath(); ctx.arc(s * w * 0.42, -h / 2 + 9, 5, 0, 7); ctx.fill(); }
      ctx.restore();
    }
  };
  const frame = new PartBuilder({ maxEdge: 0.2 });
  for (const s of [-1, 1]) {
    frame.box(W + 0.07, 0.035, 0.03, COLORS.woodFrame, { pos: [0, s * (H / 2 + 0.017), 0.015] });
    frame.box(0.035, H, 0.03, COLORS.woodFrame, { pos: [s * (W / 2 + 0.017), 0, 0.015] });
  }
  const board = createGroup('Board', frame.build('Board_Frame'));
  board.userData.addArt = (surface) => board.add(createWallArt('Board_Art', W, H, surface, createCanvasTexture(640, 424, draw), 0.012));
  board.position.set(right, LAYOUT.board.y, LAYOUT.board.z);
  board.rotation.set(0.012, -Math.PI / 2, 0.012, 'YXZ');
  return board;
}

/** Hoja impresa con las carreras, pegada con cinta en la pared de la ventana. */
export function createDiploma(education) {
  const W = 0.42, H = 0.56, w = 330, h = 440;
  const draw = (ctx) => {
    drawSheet(ctx, w, h, { color: '#eceae2', seed: 77 });
    ctx.fillStyle = '#1f1d1b'; ctx.textBaseline = 'alphabetic';
    ctx.font = `700 21px ${FONT.print}`; ctx.fillText('Universidad de la Cuenca del Plata', 26, 58, w - 50);
    ctx.fillRect(26, 70, w - 52, 2);
    let y = 112;
    education.studies.forEach((s, i) => {
      if (!i) { ctx.fillStyle = 'rgba(226,222,60,.6)'; ctx.fillRect(22, y - 20, 262, 27); ctx.fillStyle = '#1f1d1b'; }
      ctx.font = `700 23px ${FONT.print}`; y += writeLines(ctx, s.title, 26, y, w - 48, 27);
      ctx.font = `19px ${FONT.print}`; ctx.fillText(s.period, 26, y); y += 60;
    });
    ctx.fillStyle = INK; ctx.font = `25px ${FONT.pen}`; ctx.save(); ctx.translate(34, 356); ctx.rotate(-0.05); writeLines(ctx, education.studies[0].note, 0, 0, 260, 31); ctx.restore();
    drawTape(ctx, 24, 14, 74, 22, -0.7); drawTape(ctx, w - 26, 12, 74, 22, 0.6);
  };
  const group = createGroup('Diploma');
  group.userData.addArt = (surface) => group.add(createWallArt('Diploma_Art', W, H, surface, createCanvasTexture(w, h, draw), 0.005));
  group.position.set(LAYOUT.room.left, LAYOUT.diploma.y, LAYOUT.diploma.z);
  group.rotation.set(0, Math.PI / 2, 0.03, 'YXZ');
  return group;
}
