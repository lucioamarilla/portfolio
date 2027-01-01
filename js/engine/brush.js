/* Pinceles para las texturas pintadas por código: pared, papel, cinta y letra. */

import { seededRandom } from '../lib/random.js';

export const INK = '#23304f';

export const FONT = { pen: 'Mynerve, cursive', marker: '"Covered By Your Grace", cursive', print: '"Archivo Narrow", Arial, sans-serif', mono: '"Fantasque Sans Mono", monospace' };

/** Pincel con semilla: manchas, puntos y rayas. */
export function createBrush(ctx, W, H, seed) {
  const rand = seededRandom(seed);
  const shade = (light, a) => `rgba(${light ? '255,250,240' : '20,14,8'},${a})`;
  return {
    rand, shade,
    fill(color) { ctx.fillStyle = color; ctx.fillRect(0, 0, W, H); },
    /** Puntos de 1 o 2 píxeles. */
    specks(count, alpha, light = 0.5, size = 2) {
      for (let i = 0; i < count; i++) { ctx.fillStyle = shade(rand() < light, rand() * alpha); ctx.fillRect(Math.floor(rand() * W), Math.floor(rand() * H), 1 + Math.floor(rand() * size), 1 + Math.floor(rand() * size)); }
    },
    /** Manchas grandes de bordes suaves, que continúan del otro lado. */
    blots(count, radius, alpha, light = 0.4, color = null) {
      for (let i = 0; i < count; i++) {
        const x = rand() * W, y = rand() * H, r = radius * (0.4 + rand()), tone = color ?? (rand() < light ? '255,250,240' : '20,14,8'), a = rand() * alpha;
        for (const ox of [-W, 0, W]) for (const oy of [-H, 0, H]) {
          if (x + ox + r < 0 || x + ox - r > W || y + oy + r < 0 || y + oy - r > H) continue;
          const g = ctx.createRadialGradient(x + ox, y + oy, 0, x + ox, y + oy, r);
          g.addColorStop(0, `rgba(${tone},${a})`); g.addColorStop(1, `rgba(${tone},0)`);
          ctx.fillStyle = g; ctx.fillRect(x + ox - r, y + oy - r, r * 2, r * 2);
        }
      }
    },
    /** Rayas a lo largo de X (o de Y con vertical). */
    streaks(count, alpha, { vertical = false, length = 1, light = 0.5, thick = 1.5 } = {}) {
      for (let i = 0; i < count; i++) {
        ctx.fillStyle = shade(rand() < light, rand() * alpha);
        const l = (0.2 + rand() * 0.8) * length, t = 0.5 + rand() * thick;
        if (vertical) ctx.fillRect(rand() * W, rand() * H * (1 - l), t, l * H); else ctx.fillRect(rand() * W * (1 - l), rand() * H, l * W, t);
      }
    },
    /** Grieta o raspón: línea quebrada, con alguna rama. */
    crack(x, y, angle, steps, step, color, width = 1) {
      ctx.strokeStyle = color; ctx.lineWidth = width; ctx.beginPath(); ctx.moveTo(x, y);
      let turn = angle;
      for (let i = 0; i < steps; i++) {
        turn = angle + (rand() - 0.5) * 2.2; const l = step * (0.3 + rand());
        x += Math.cos(turn) * l; y += Math.sin(turn) * l; ctx.lineTo(x, y);
        if (steps > 8 && rand() > 0.82) { const t = turn + (rand() > 0.5 ? 1 : -1); ctx.lineTo(x + Math.cos(t) * l * 1.6, y + Math.sin(t) * l * 1.6); ctx.moveTo(x, y); }
      }
      ctx.stroke();
    },
    /** Pintura saltada: un hueco de bordes angulosos, con sombra arriba. */
    chip(x, y, r, color) {
      const points = Array.from({ length: 9 }, (_, i) => { const a = i / 9 * 6.283, k = r * (0.45 + rand() * 0.75); return [x + Math.cos(a) * k * 1.3, y + Math.sin(a) * k * 0.8]; });
      for (const [dy, tone] of [[-1, 'rgba(26,20,10,.55)'], [0, color]]) { ctx.fillStyle = tone; ctx.beginPath(); points.forEach(([px, py]) => ctx.lineTo(px, py + dy)); ctx.fill(); }
    }
  };
}

/** Pared pintada hace años. marks: [x, y, ancho, alto] en metros, lugares donde se ensució. */
export function drawWall(ctx, W, H, { base, under = '214,206,186', seed, damp = 0.5, marks = [], height = 2.55, wear = 0 }) {
  const b = createBrush(ctx, W, H, seed), m = H / height;
  b.fill(base);
  b.blots(70, 60, 0.1, 0.45);
  b.streaks(220, 0.035, { vertical: true, length: 0.35, thick: 5 });  // pasadas de rodillo
  b.specks(5200, 0.07, 0.5);
  if (wear) { // retoques de otra lata, zonas que comió el sol, chorreaduras y roce a la altura de la mano
    b.blots(Math.round(W / 34), 78, 0.3 * wear, 1, '214,222,120'); b.blots(Math.round(W / 40), 84, 0.3 * wear, 0, '24,74,48');
    for (let i = 0; i < W / 90; i++) {
      const x = b.rand() * W, y = H * (0.25 + b.rand() * 0.4), w = 26 + b.rand() * 44, h = 18 + b.rand() * 34;
      ctx.fillStyle = b.rand() > 0.5 ? `rgba(178,222,120,${0.16 * wear})` : `rgba(52,112,52,${0.16 * wear})`;
      for (let k = 0; k < 6; k++) ctx.fillRect(x + (b.rand() - 0.5) * 12, y + k * h / 6, w + (b.rand() - 0.5) * 14, h / 6 + 1); // rodillo
    }
    for (let i = 0; i < W / 26; i++) {
      const x = b.rand() * W, l = H * (0.1 + b.rand() * 0.34), g = ctx.createLinearGradient(0, 0, 0, l), a = (0.1 + b.rand() * 0.16) * wear;
      g.addColorStop(0, `rgba(58,50,24,${a})`); g.addColorStop(1, 'rgba(58,50,24,0)'); ctx.fillStyle = g; ctx.fillRect(x, 0, 1 + b.rand() * 4, l);
    }
    for (let i = 0; i < W / 9; i++) b.crack(b.rand() * W, H * (0.52 + b.rand() * 0.36), (b.rand() - 0.5) * 0.5, 2, 12, b.rand() > 0.5 ? 'rgba(214,232,170,.34)' : 'rgba(34,60,26,.34)', 0.8);
  }
  const low = ctx.createLinearGradient(0, H * 0.72, 0, H);             // roce y humedad de abajo
  low.addColorStop(0, 'rgba(50,34,18,0)'); low.addColorStop(1, `rgba(50,34,18,${0.34 * damp + 0.12})`);
  ctx.fillStyle = low; ctx.fillRect(0, 0, W, H);
  const top = ctx.createLinearGradient(0, 0, 0, H * 0.12);
  top.addColorStop(0, 'rgba(40,30,18,.26)'); top.addColorStop(1, 'rgba(40,30,18,0)');
  ctx.fillStyle = top; ctx.fillRect(0, 0, W, H);
  for (let i = 0; i < 11 * damp; i++) { // pintura saltada contra el zócalo: aparece la capa de abajo
    const x = b.rand() * W, y = H * (0.97 - b.rand() ** 3 * 0.2);
    for (let k = 0; k < 9; k++) b.chip(x + (b.rand() + b.rand() - 1) * 26, y + (b.rand() + b.rand() - 1) * 9, 1 + b.rand() ** 2 * 7, `rgba(${under},.8)`);
  }
  for (let i = 0; i < 2; i++) b.crack(b.rand() * W, b.rand() * H * 0.12, 1.2 + b.rand() * 0.7, 16, 9, 'rgba(38,30,16,.45)', 1);
  for (let i = 0; i < 4; i++) b.chip(b.rand() * W, H * (0.25 + b.rand() * 0.3), 1.6, `rgba(${under},.7)`); // agujeros de clavos
  if (seed > 20) { // donde hubo un cuadro colgado la pintura quedó más clara
    ctx.fillStyle = 'rgba(255,252,226,.13)'; ctx.fillRect(W * 0.74, H * 0.3, 62, 44); ctx.strokeStyle = 'rgba(40,30,16,.16)'; ctx.strokeRect(W * 0.74, H * 0.3, 62, 44);
  }
  for (const [x, y, w, h] of marks) { // manos sucias, alrededor de lo que se toca
    ctx.save(); ctx.translate(x * m, H - y * m); ctx.scale(w * m, h * m);
    const g = ctx.createRadialGradient(0, 0, 0, 0, 0, 1);
    g.addColorStop(0, 'rgba(40,28,16,.42)'); g.addColorStop(0.6, 'rgba(40,28,16,.2)'); g.addColorStop(1, 'rgba(40,28,16,0)');
    ctx.fillStyle = g; ctx.fillRect(-1, -1, 2, 2); ctx.restore();
  }
}

/** Hoja: 'cuadriculada', 'rayada' o 'lisa'. Queda con dobleces y borde gastado. */
export function drawSheet(ctx, W, H, { kind = 'lisa', color = '#efede6', seed = 3, step = W / 22 } = {}) {
  const b = createBrush(ctx, W, H, seed);
  b.fill(color);
  ctx.lineWidth = Math.max(1, W / 420);
  if (kind !== 'lisa') {
    ctx.strokeStyle = 'rgba(70,110,170,.42)'; ctx.beginPath();
    for (let y = step; y < H; y += step) { ctx.moveTo(0, y); ctx.lineTo(W, y); }
    if (kind === 'cuadriculada') for (let x = step; x < W; x += step) { ctx.moveTo(x, 0); ctx.lineTo(x, H); }
    ctx.stroke();
    if (kind === 'rayada') { ctx.strokeStyle = 'rgba(200,60,60,.6)'; ctx.beginPath(); ctx.moveTo(W * 0.13, 0); ctx.lineTo(W * 0.13, H); ctx.stroke(); }
  }
  b.blots(9, W * 0.3, 0.09, 0.2, '90,70,30');
  ctx.fillStyle = 'rgba(0,0,0,.1)'; ctx.fillRect(0, H * 0.5, W, Math.max(1, H / 260));
  ctx.fillStyle = 'rgba(255,255,255,.5)'; ctx.fillRect(0, H * 0.5 + Math.max(1, H / 260), W, Math.max(1, H / 260));
  ctx.strokeStyle = 'rgba(60,45,20,.3)'; ctx.lineWidth = W / 130; ctx.strokeRect(0, 0, W, H);
  return b;
}

/** Tira de cinta de enmascarar, centrada en x, y. */
export function drawTape(ctx, x, y, w, h, angle = 0) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(angle);
  ctx.fillStyle = 'rgba(214,190,128,.93)'; ctx.fillRect(-w / 2, -h / 2, w, h);
  ctx.fillStyle = 'rgba(120,92,40,.16)'; for (let i = 0; i < 6; i++) ctx.fillRect(-w / 2 + (i + 0.3) * w / 6, -h / 2, w / 60 + 1, h);
  ctx.restore();
}

/** Escribe un texto en varias líneas y devuelve la altura que ocupó. */
export function writeLines(ctx, text, x, y, width, lineHeight) {
  let line = '', n = 0;
  for (const word of text.split(' ')) {
    const next = line ? `${line} ${word}` : word;
    if (ctx.measureText(next).width > width && line) { ctx.fillText(line, x, y + n++ * lineHeight); line = word; } else line = next;
  }
  ctx.fillText(line, x, y + n * lineHeight);
  return (n + 1) * lineHeight;
}

/** Textura de papel para la interfaz: se pinta una sola vez, chica, y se repite. */
export function paintGrain() {
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 256;
  const ctx = canvas.getContext('2d'), b = createBrush(ctx, 256, 256, 4);
  b.blots(7, 110, 0.07, 0.3, '96,70,30'); b.specks(900, 0.1, 0.3, 1);
  document.documentElement.style.setProperty('--grain', `url(${canvas.toDataURL()})`);
}
