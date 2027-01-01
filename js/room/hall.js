/* Puerta y pasillo. */

import * as THREE from 'three';
import { FONT, createBrush, drawTape, drawWall } from '../engine/brush.js';
import { LAYER, PartBuilder, createGroup } from '../engine/geometry.js';
import { createGlow } from '../engine/material.js';
import { COLORS } from '../engine/palette.js';
import { SCREEN_VERTEX } from '../engine/pass.js';
import { addFinish, createCanvasTexture, createSurface, createSurfaceMaterial, createWallArt } from '../engine/surface.js';
import { LAYOUT } from './layout.js';

/** Puerta: un grupo que gira sobre las bisagras. */
export function createDoor(name) {
  const { front, wall } = LAYOUT.room, { x, width: W, height: H } = LAYOUT.door;
  const T = 0.045, w = W - 0.012, h = H - 0.012;
  const leaf = new PartBuilder({ maxEdge: 0.2 }).box(w, h, T, COLORS.drawer, { pos: [w / 2, h / 2 + 0.006, 0], bevel: 0.005, gloss: 0.35 });
  for (const side of [-1, 1]) {
    const z = side * (T / 2);
    for (const [py, ph] of [[1.42, 0.86], [0.5, 0.62]]) { // paneles
      leaf.box(w - 0.2, ph, 0.012, COLORS.woodFrame, { pos: [w / 2, py, z], bevel: 0.005 });
      leaf.box(w - 0.29, ph - 0.09, 0.02, COLORS.drawer, { pos: [w / 2, py, z], bevel: 0.007, gloss: 0.35 });
    }
    leaf.box(0.05, 0.2, 0.01, COLORS.handle, { pos: [w - 0.06, 0.98, side * (T / 2 + 0.004)], bevel: 0.004, gloss: 0.8 });
  }
  const door = createGroup('Door', leaf.build('Door_Leaf'));

  const knob = new PartBuilder({ maxEdge: 0.1 });
  for (const s of [-1, 1]) {
    knob.cylinder(0.012, 0.012, 0.05, COLORS.handle, { pos: [0, 0, s * 0.045], rot: [Math.PI / 2, 0, 0], gloss: 0.9 });
    knob.box(0.12, 0.02, 0.018, COLORS.handle, { pos: [-0.05, 0, s * 0.068], bevel: 0.007, gloss: 0.9 });
  }
  const handle = knob.build('Door_Handle');
  handle.position.set(w - 0.06, 1.02, 0);
  door.add(handle);

  // El nombre, escrito con marcador sobre cinta de enmascarar
  const tape = createCanvasTexture(256, 72, (ctx) => {
    drawTape(ctx, 128, 36, 250, 62, -0.02);
    ctx.fillStyle = '#1d1a18'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.font = `62px ${FONT.marker}`;
    ctx.save(); ctx.translate(128, 40); ctx.rotate(-0.035); ctx.fillText(name.split(' ')[0].toUpperCase(), 0, 0); ctx.restore();
  });
  const sign = new THREE.Mesh(addFinish(new THREE.PlaneGeometry(0.42, 0.118), 0xffffff, 0), null);
  sign.name = 'Door_Sign';
  sign.position.set(w / 2 - 0.02, 1.52, T / 2 + 0.017);
  sign.rotation.z = 0.03;
  door.add(sign);
  /** La cinta toma la luz de la pared del pasillo. */
  const addArt = (surface) => { const { O, A, B, lightmap } = surface.userData.surface; sign.material = createSurfaceMaterial({ O, A, B }, lightmap.texture, tape); sign.material.transparent = true; };

  door.position.set(x - W / 2 + 0.006, 0, front + wall / 2);
  door.userData = { handle, addArt, open: 0, set(v) { door.rotation.y = v * 1.75; }, turn(v) { handle.rotation.z = v * 0.6; } };
  return door;
}

/** Marco de la puerta y pasillo desde el que se entra: pared de dos colores y un aplique de los de patio. */
export function createHall() {
  const { front, height, wall } = LAYOUT.room, { x, width: W, height: H } = LAYOUT.door, { left, right, depth } = LAYOUT.hall;
  const z = front + wall, wide = right - left;
  const cement = createCanvasTexture(768, 344, (ctx) => {
    const b = createBrush(ctx, 768, 344, 57), S = 34;
    b.fill('#3b3631');
    for (let r = 0; r * S < 344; r++) for (let c = 0; c * S < 768; c++) { const l = 104 + b.rand() * 22; ctx.fillStyle = `rgb(${l * 1.06},${l * 0.97},${l * 0.85})`; ctx.fillRect(c * S + 1, r * S + 1, S - 1.5, S - 1.5); }
    b.blots(40, 60, 0.16, 0.3); b.blots(12, 70, 0.3, 0, '150,66,34'); b.specks(4200, 0.13);
    for (let i = 0; i < 6; i++) b.crack(b.rand() * 768, b.rand() * 344, b.rand() * 6, 10, 9, 'rgba(20,16,12,.6)');
  });
  const floor = createSurface('Hall_Floor', { origin: [left, 0, z + depth], u: [wide, 0, 0], v: [0, 0, -depth], size: 512, texture: cement, gloss: 0 });
  const paint = createCanvasTexture(836, 280, (ctx) => {
    drawWall(ctx, 836, 280, { base: '#cbc3a9', under: '150,158,150', seed: 91, damp: 1, marks: [[x + W / 2 + 0.2 - left, 1.15, 0.24, 0.26]] });
    const line = 280 * (1 - 1.18 / height), b = createBrush(ctx, 836, 280, 17); // friso al aceite
    ctx.globalAlpha = 0.86; ctx.fillStyle = '#4d6f55'; ctx.fillRect(0, line, 836, 280 - line); ctx.globalAlpha = 1;
    ctx.fillStyle = 'rgba(30,24,16,.7)'; ctx.fillRect(0, line - 1, 836, 2);
    ctx.save(); ctx.beginPath(); ctx.rect(0, line + 1, 836, 280 - line); ctx.clip();
    b.blots(26, 44, 0.16, 0.3); b.streaks(60, 0.1, { vertical: true, length: 0.4, light: 0.2, thick: 2 });
    for (let i = 0; i < 16; i++) { const cx = b.rand() * 836, cy = 280 - b.rand() ** 3 * 60; for (let k = 0; k < 7; k++) b.chip(cx + (b.rand() + b.rand() - 1) * 24, cy + (b.rand() + b.rand() - 1) * 9, 1 + b.rand() ** 2 * 6, 'rgba(184,176,150,.85)'); }
    for (let i = 0; i < 26; i++) b.crack(b.rand() * 836, line + b.rand() * (280 - line), (b.rand() - 0.5) * 0.4, 2, 10, 'rgba(190,196,170,.3)', 0.8); // roces
    ctx.restore();
  });
  const u = x - W / 2 - left;
  const face = createSurface('Hall_Wall', {
    origin: [left, 0, z], u: [wide, 0, 0], v: [0, height, 0], size: 1024, gloss: 0, texture: paint,
    holes: [[[u, 0.001], [u, H], [u + W, H], [u + W, 0.001]]]
  });
  face.layers.disable(LAYER.occluder);

  const parts = new PartBuilder({ maxEdge: 0.3 });
  for (const s of [-1, 1]) parts.box(0.07, H + 0.07, wall + 0.04, 0x8d8468, { pos: [x + s * (W / 2 + 0.03), (H + 0.07) / 2, front + wall / 2], skin: 'painted' });
  parts.box(W + 0.13, 0.07, wall + 0.04, 0x8d8468, { pos: [x, H + 0.035, front + wall / 2], skin: 'painted' });
  parts.box(W, 0.012, wall + 0.02, 0x8b867c, { pos: [x, 0.004, front + wall / 2], skin: 'concrete' });
  // Felpudo gastado
  parts.box(0.8, 0.016, 0.46, 0x5b4630, { pos: [x + 0.03, 0.008, z + 0.4], rot: [0, 0.05, 0], skin: 'bark' });
  // Aplique redondo con reja, arriba de la puerta, y su caño
  const top = [x, 2.27, z];
  parts.cylinder(0.1, 0.105, 0.05, 0x54605a, { pos: [top[0], top[1], z + 0.025], rot: [Math.PI / 2, 0, 0], sides: 12, skin: 'metal' });
  for (const k of [-0.045, 0, 0.045]) parts.box(0.18, 0.008, 0.008, 0x2e3431, { pos: [top[0], top[1] + k, z + 0.106], skin: 'metal' });
  parts.box(0.008, 0.18, 0.008, 0x2e3431, { pos: [top[0], top[1], z + 0.106], skin: 'metal' });
  parts.rod([x + 0.1, 2.27, z + 0.018], [2.05, 2.27, z + 0.018], 0.011, 0xa8a18c, { skin: 'plastic' });
  parts.rod([2.05, 2.27, z + 0.018], [2.05, 1.72, z + 0.018], 0.011, 0xa8a18c, { skin: 'plastic' });
  // Caja de la térmica
  parts.box(0.3, 0.38, 0.09, 0x9b9a8c, { pos: [2.05, 1.53, z + 0.045], skin: 'painted' });
  parts.box(0.26, 0.34, 0.012, 0x8a897c, { pos: [2.05, 1.53, z + 0.094], skin: 'metal' });
  parts.box(0.02, 0.05, 0.02, 0x2a2a28, { pos: [2.15, 1.53, z + 0.105] });
  // Llave de luz
  parts.box(0.075, 0.12, 0.012, 0xd8d0b8, { pos: [x + W / 2 + 0.17, 1.15, z + 0.006] });
  parts.box(0.02, 0.034, 0.012, 0xbdb498, { pos: [x + W / 2 + 0.17, 1.15, z + 0.015] });
  // Escoba apoyada en la esquina de la puerta
  parts.rod([x - W / 2 - 0.3, 0.1, z + 0.16], [x - W / 2 - 0.22, 1.36, z + 0.02], 0.012, 0xb03a2c, { skin: 'painted' });
  parts.box(0.26, 0.13, 0.05, 0xb99b52, { pos: [x - W / 2 - 0.305, 0.075, z + 0.165], rot: [0.1, 0, -0.06], skin: 'hair' });
  const glow = new PartBuilder({ maxEdge: 9 }).add(new THREE.SphereGeometry(0.082, 10, 6, 0, Math.PI * 2, 0, Math.PI / 2), 0xffdca0, { pos: [top[0], top[1], z + 0.045], rot: [Math.PI / 2, 0, 0], scale: [1, 0.68, 1] });

  // Luz del cuarto que se escapa por debajo de la puerta
  const leak = new THREE.Mesh(new THREE.PlaneGeometry(W * 1.25, 0.55).rotateX(-Math.PI / 2), new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: { uAmount: { value: 1 } },
    vertexShader: SCREEN_VERTEX.replace('vec4(position.xy, 0.0, 1.0)', 'projectionMatrix * modelViewMatrix * vec4(position, 1.0)'),
    fragmentShader: 'varying vec2 vUv; uniform float uAmount; void main() { float a = pow(vUv.y, 2.5) * smoothstep(0.0, 0.2, vUv.x) * smoothstep(1.0, 0.8, vUv.x); gl_FragColor = vec4(vec3(0.8, 0.9, 0.5) * a * 0.4 * uAmount, 1.0); }'
  }));
  leak.position.set(x, 0.022, z + 0.27);
  leak.name = 'Hall_Leak';
  const hall = createGroup('Hall', floor, face, parts.build('Hall_Parts'), glow.build('Hall_Sconces', createGlow(1.8)), leak);
  hall.userData = { leak: leak.material.uniforms.uAmount };
  return hall;
}

/** El nombre, pintado a pincel en la pared del pasillo. */
export function createTitle({ profile, ui }, surface) {
  const art = createCanvasTexture(640, 340, (ctx) => {
    const { rand } = createBrush(ctx, 640, 340, 15);
    ctx.fillStyle = '#1b1916'; ctx.textBaseline = 'alphabetic';
    ctx.font = `176px ${FONT.marker}`;
    ctx.save(); ctx.rotate(-0.025); profile.name.split(' ').forEach((word, i) => ctx.fillText(word, 14 + i * 22, 142 + i * 128)); ctx.restore();
    for (let i = 0; i < 5; i++) { ctx.globalAlpha = 0.7; ctx.fillRect(60 + rand() * 440, 150 + rand() * 120, 2, 16 + rand() * 40); } // chorreaduras
    ctx.globalAlpha = 1; ctx.font = `33px ${FONT.pen}`; ctx.fillText(ui.start.tagline, 42, 322);
    ctx.globalCompositeOperation = 'destination-out'; // el pincel casi seco deja huecos
    for (let i = 0; i < 1500; i++) { ctx.fillStyle = `rgba(0,0,0,${rand() * 0.7})`; ctx.fillRect(rand() * 640, rand() * 340, 1 + rand() * 9, 1); }
  });
  const title = createWallArt('Hall_Title', 1.72, 0.914, surface, art, 0);
  title.material.transparent = true;
  title.position.set(-0.62, 1.62, LAYOUT.room.front + LAYOUT.room.wall + 0.004);
  return title;
}
