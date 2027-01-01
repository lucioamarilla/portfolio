/* Habitación. */

import * as THREE from 'three';
import { createBrush, drawWall } from '../engine/brush.js';
import { LAYER, PartBuilder, createGroup } from '../engine/geometry.js';
import { COLORS } from '../engine/palette.js';
import { depthMaterial } from '../engine/pass.js';
import { createCanvasTexture, createSurface } from '../engine/surface.js';
import { seededRandom } from '../lib/random.js';
import { LAYOUT } from './layout.js';

export function createRoom() {
  const { left, right, back, front, height, wall } = LAYOUT.room;
  const W = right - left, D = front - back;
  const { z: wz, y: wy, width: ww, height: wh } = LAYOUT.window;
  const { x: dx, width: dw, height: dh } = LAYOUT.door;

  // Piso: un canvas con todas las baldosas, gastadas donde más se pisa
  const TILE = 0.376, S = 56;
  const rand = seededRandom(7);
  const cols = Math.ceil(W / TILE), rows = Math.ceil(D / TILE);
  const tiles = createCanvasTexture(Math.round(W / TILE * S), Math.round(D / TILE * S), (ctx) => {
    const w = ctx.canvas.width, h = ctx.canvas.height, b = createBrush(ctx, w, h, 7);
    b.fill(COLORS.grout);
    for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
      const x = c * S, y = r * S;
      ctx.fillStyle = (r + c) % 2 ? COLORS.tileRed : COLORS.tileDark; ctx.fillRect(x + 1, y + 1, S - 2, S - 2);
      ctx.fillStyle = b.shade(rand() > 0.4, rand() * 0.13); ctx.fillRect(x + 1, y + 1, S - 2, S - 2);
      for (let k = 0; k < 14; k++) { ctx.fillStyle = b.shade(rand() > 0.4, rand() * 0.12); ctx.fillRect(x + 2 + rand() * (S - 12), y + 2 + rand() * (S - 8), 2 + rand() * 9, 1 + rand() * 4); }
      if (rand() > 0.8) b.crack(x + rand() * S, y + 1, 1.5, 6, 9, 'rgba(0,0,0,.6)');
      if (rand() > 0.86) { ctx.fillStyle = COLORS.grout; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + 6 + rand() * 9, y); ctx.lineTo(x, y + 5 + rand() * 9); ctx.fill(); }
    }
    // Camino gastado de la puerta al escritorio, y tierra colorada en los bordes
    const path = (px, pz, rx, rz, color) => { ctx.save(); ctx.translate((px - left) / W * w, (pz - back) / D * h); ctx.scale(rx / W * w, rz / D * h); const g = ctx.createRadialGradient(0, 0, 0, 0, 0, 1); g.addColorStop(0, `rgba(${color},.24)`); g.addColorStop(1, `rgba(${color},0)`); ctx.fillStyle = g; ctx.fillRect(-1, -1, 2, 2); ctx.restore(); };
    path(dx, 2.9, 0.6, 1.3, '176,150,128'); path(0.35, 1.5, 0.7, 1.2, '176,150,128'); path(-0.05, 0.75, 0.8, 0.5, '176,150,128');
    path(dx, front, 0.9, 0.6, '150,66,34'); path(right, front, 0.5, 1.8, '120,58,34'); path(left, back + 1, 0.4, 2.4, '120,58,34');
  });
  const wallpaint = (length, seed, damp, marks = []) => ({
    size: 768, gloss: 0,
    texture: createCanvasTexture(Math.round(length * 110), Math.round(height * 110), (ctx) => drawWall(ctx, ctx.canvas.width, ctx.canvas.height, { base: '#88C959', seed, damp, marks, wear: 1 }))
  });
  const floor = createSurface('Floor', { origin: [left, 0, front], u: [W, 0, 0], v: [0, 0, -D], size: 1024, texture: tiles, gloss: 0.55 });
  const backWall = createSurface('Wall_Back', { origin: [left, 0, back], u: [W, 0, 0], v: [0, height, 0], ...wallpaint(W, 3, 0.5, [[2.5, 1.3, 0.5, 0.3], [0.7, 0.9, 0.7, 0.3]]) });
  const u0 = front - wz - ww / 2, v0 = wy - wh / 2; // el lado u de esta pared va de adelante hacia atrás
  const leftWall = createSurface('Wall_Left', {
    origin: [left, 0, front], u: [0, 0, -D], v: [0, height, 0], ...wallpaint(D, 11, 1, [[front - wz, wy - wh / 2 - 0.25, 0.6, 0.4]]),
    holes: [[[u0, v0], [u0, v0 + wh], [u0 + ww, v0 + wh], [u0 + ww, v0]]]
  });
  const rightWall = createSurface('Wall_Right', { origin: [right, 0, back], u: [0, 0, D], v: [0, height, 0], ...wallpaint(D, 29, 0.7, [[1.6, 0.7, 0.8, 0.3]]) });
  const d0 = right - dx - dw / 2; // en esta pared el lado u va de derecha a izquierda
  const frontWall = createSurface('Wall_Front', {
    origin: [right, 0, front], u: [-W, 0, 0], v: [0, height, 0], ...wallpaint(W, 47, 0.6, [[right - dx - dw / 2 - 0.14, 1.15, 0.24, 0.3]]), holes: [[[d0, 0.001], [d0, dh], [d0 + dw, dh], [d0 + dw, 0.001]]]
  });
  const ceiling = createSurface('Ceiling', { origin: [left, height, back], u: [W, 0, 0], v: [0, 0, D], size: 256, gloss: 0,
    texture: createCanvasTexture(256, 256, (ctx) => { const b = createBrush(ctx, 256, 256, 71); b.fill('#fffbee'); b.blots(16, 60, 0.1, 0.4); b.blots(5, 50, 0.4, 0, '120,84,40'); b.specks(900, 0.08); b.crack(20, 60, 0.4, 24, 11, 'rgba(60,50,30,.5)'); }) });
  // Estas dos paredes y el techo no tapan la luz general: el cuarto queda claro aunque esté cerrado
  for (const s of [rightWall, frontWall, ceiling]) s.layers.disable(LAYER.occluder);

  const shell = new PartBuilder({ maxEdge: 0.3 });
  const skirting = (w, d, x, z) => shell.box(w, 0.1, d, COLORS.baseboard, { pos: [x, 0.05, z] });
  skirting(W, 0.018, (left + right) / 2, back + 0.009);
  skirting(0.018, D, left + 0.009, (front + back) / 2);
  skirting(0.018, D, right - 0.009, (front + back) / 2);
  skirting(dx - dw / 2 - 0.05 - left, 0.018, (left + dx - dw / 2 - 0.05) / 2, front - 0.009);
  skirting(right - dx - dw / 2 - 0.05, 0.018, (right + dx + dw / 2 + 0.05) / 2, front - 0.009);
  // Moldura contra el techo
  shell.box(W, 0.05, 0.04, COLORS.wallCap, { pos: [(left + right) / 2, height - 0.025, back + 0.02] });
  shell.box(0.04, 0.05, D, COLORS.wallCap, { pos: [left + 0.02, height - 0.025, (front + back) / 2] });
  shell.box(0.04, 0.05, D, COLORS.wallCap, { pos: [right - 0.02, height - 0.025, (front + back) / 2] });
  shell.box(W, 0.05, 0.04, COLORS.wallCap, { pos: [(left + right) / 2, height - 0.025, front - 0.02] });

  // Marco de la ventana
  const frame = new PartBuilder({ maxEdge: 0.25 });
  const x = left;
  for (const s of [-1, 1]) {
    frame.box(wall + 0.05, wh + 0.09, 0.045, COLORS.white, { pos: [x - wall / 2 + 0.012, wy, wz + s * (ww / 2 + 0.0225)], bevel: 0.008 });
    frame.box(wall + 0.05, 0.045, ww, COLORS.white, { pos: [x - wall / 2 + 0.012, wy + s * (wh / 2 + 0.0225), wz], bevel: 0.008 });
  }
  frame.box(0.03, wh, 0.04, COLORS.white, { pos: [x - 0.03, wy, wz] });
  // Reja
  for (let i = 0; i < 8; i++) frame.box(0.012, wh, 0.012, 0x2b2f2c, { pos: [x - 0.075, wy, wz - ww / 2 + (i + 0.5) * ww / 8], skin: 'metal' });
  for (const dy of [-0.3, 0.3]) frame.box(0.008, 0.024, ww, 0x2b2f2c, { pos: [x - 0.075, wy + dy, wz], skin: 'metal' });
  frame.box(0.15, 0.03, ww + 0.18, COLORS.white, { pos: [x + 0.06, wy - wh / 2 - 0.055, wz], bevel: 0.01 }); // antepecho
  const windowGroup = createGroup('Window', frame.build('Window_Frame'), createWindowView());

  // Paredes y techo que solo existen para el sol: así entra únicamente por la ventana
  const blocker = createGroup('Sun_Blockers');
  const block = (w, h, d, px, py, pz) => {
    const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), depthMaterial);
    m.position.set(px, py, pz);
    m.layers.set(LAYER.sunOnly);
    blocker.add(m);
  };
  const xw = left - wall / 2, up = 2.2, long = D + 8;
  block(wall, wy - wh / 2, D, xw, (wy - wh / 2) / 2, (front + back) / 2);
  block(wall, up, long, xw, wy + wh / 2 + up / 2, back + long / 2);
  block(wall, 4, wz - ww / 2 - back + 0.4, xw, 1.5, (back - 0.4 + wz - ww / 2) / 2);
  block(wall, 4, 7, xw, 1.5, wz + ww / 2 + 3.5);
  block(wall, 5, 6, LAYOUT.hall.left - 0.3, 2, front + 3); // el pasillo tampoco recibe sol
  block(8, wall, 6, 0.4, 2.75, front + 3.1);
  block(8, 5, wall, 0.4, 2, front + 4.6);

  return createGroup('Room', floor, backWall, leftWall, rightWall, frontWall, ceiling, shell.build('Room_Shell'), windowGroup, blocker);
}

/** Lo que se ve por la ventana: el barrio, pintado en una textura chica. El canal alfa marca lo que se prende de noche. */
function createWindowView() {
  const { left, wall } = LAYOUT.room, { z, y, width, height } = LAYOUT.window;
  const W = 256, H = 192;
  const view = createCanvasTexture(W, H, (ctx) => {
    const b = createBrush(ctx, W, H, 83), { rand } = b;
    const sky = ctx.createLinearGradient(0, 0, 0, H * 0.7);
    sky.addColorStop(0, '#6f9fc4'); sky.addColorStop(1, '#e6d9b8'); ctx.fillStyle = sky; ctx.fillRect(0, 0, W, H);
    for (let i = 0; i < 60; i++) { ctx.fillStyle = `rgba(250,244,230,${rand() * 0.24})`; const w = 14 + rand() * 60; ctx.fillRect(rand() * W, 12 + rand() * 58, w, 2 + rand() * 5); }
    for (let x = 0; x < W; x += 2) { ctx.fillStyle = `rgb(${58 + rand() * 22},${84 + rand() * 26},${50 + rand() * 14})`; const h = 16 + Math.sin(x / 19) * 6 + Math.sin(x / 7) * 4 + rand() * 5; ctx.fillRect(x, 112 - h, 2, h + 10); } // monte
    const house = (x, w, h, color, roof) => {
      ctx.fillStyle = color; ctx.fillRect(x, 150 - h, w, h + 20);
      ctx.fillStyle = 'rgba(40,26,14,.25)'; for (let i = 0; i < 7; i++) ctx.fillRect(x + rand() * w, 150 - h, 2, h * (0.3 + rand() * 0.7));
      ctx.fillStyle = roof; ctx.fillRect(x - 3, 146 - h, w + 6, 6);
      for (let i = 0; i < w - 3; i += 5) { ctx.fillStyle = 'rgba(0,0,0,.2)'; ctx.fillRect(x + i, 146 - h, 2, 6); }
      ctx.fillStyle = '#39454a'; ctx.fillRect(x + w * 0.25, 160 - h, 12, 11); ctx.strokeStyle = '#d8d2c0'; ctx.lineWidth = 1; ctx.strokeRect(x + w * 0.25, 160 - h, 12, 11);
    };
    house(6, 62, 34, '#c9b48a', '#8b8d88'); house(150, 74, 42, '#b98d78', '#74706a'); house(82, 56, 27, '#d8d3c4', '#9a4a34');
    ctx.fillStyle = '#4f5f73'; ctx.fillRect(172, 88, 22, 19); ctx.fillStyle = '#6d7c8e'; ctx.fillRect(172, 88, 6, 19); ctx.fillStyle = '#3b3b38'; ctx.fillRect(174, 107, 2, 3); ctx.fillRect(190, 107, 2, 3); // tanque
    for (const x of [74, 236]) { ctx.fillStyle = '#5a5248'; ctx.fillRect(x, 48, 4, 110); ctx.fillRect(x - 9, 55, 22, 3); }
    ctx.strokeStyle = 'rgba(34,32,30,.8)'; ctx.lineWidth = 1;
    for (const k of [0, 5, 13]) { ctx.beginPath(); ctx.moveTo(-90, 56 + k); ctx.quadraticCurveTo(-8, 74 + k, 76, 56 + k); ctx.quadraticCurveTo(156, 77 + k, 238, 56 + k); ctx.lineTo(262, 61 + k); ctx.stroke(); }
    ctx.fillStyle = '#a89a80'; ctx.fillRect(0, 160, W, 32); // medianera de ladrillo
    for (let r = 0; r < 7; r++) for (let x = -8 + (r % 2) * 7; x < W; x += 14) { ctx.fillStyle = `rgb(${142 + rand() * 34},${76 + rand() * 20},${52 + rand() * 14})`; ctx.fillRect(x, 161 + r * 5, 12.5, 4); }
    b.specks(1400, 0.1);
  });
  const mesh = new THREE.Mesh(new THREE.PlaneGeometry(width, height).rotateY(Math.PI / 2), new THREE.ShaderMaterial({
    uniforms: { uNight: { value: 0 }, uView: { value: view } },
    vertexShader: 'varying vec2 vUv; varying vec3 vW; void main() { vUv = uv; vec4 w = modelMatrix * vec4(position, 1.0); vW = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }',
    fragmentShader: `
      varying vec2 vUv; varying vec3 vW; uniform float uNight; uniform sampler2D uView;
      void main() {
        vec3 d = normalize(vW - cameraPosition); // el barrio queda lejos detrás del vidrio
        vec2 q = clamp(vUv * vec2(0.62, 0.72) + vec2(0.19, 0.2) + vec2(-d.z, d.y) / max(-d.x, 0.4) * 0.34, 0.01, 0.99);
        vec3 c = texture2D(uView, q).rgb;
        float glass = step(abs(c.b - 0.07) + abs(c.r - 0.04), 0.03); // las ventanas de enfrente
        vec3 night = c * vec3(0.045, 0.075, 0.17) + glass * vec3(1.3, 0.8, 0.3);
        gl_FragColor = vec4(mix(c * 1.25, night, uNight), 1.0);
      }`
  }));
  mesh.name = 'Window_View';
  mesh.position.set(left - wall + 0.01, y, z);
  return mesh;
}
