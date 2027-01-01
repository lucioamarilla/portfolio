/* Gabinete, botón de encendido y router. */

import * as THREE from 'three';
import { LAYER, PartBuilder, createGroup } from '../engine/geometry.js';
import { createBlinkMaterial, createGlow } from '../engine/material.js';
import { COLORS } from '../engine/palette.js';
import { LAYOUT } from './layout.js';

export const CASE = { w: 0.22, h: 0.48, d: 0.44 };

export function createPCCase() {
  const { w: W, h: H, d: D } = CASE;
  const { black, blackEdge } = COLORS;
  const front = D / 2, foot = 0.018, RECESS = 0.045, T = 0.014;
  const body = new PartBuilder({ maxEdge: 0.13 })
    .box(W, H, D - RECESS, black, { pos: [0, foot + H / 2, -RECESS / 2], bevel: 0.01, segments: 2, gloss: 0.45 })
    // Marco del frente, que deja un hueco para los ventiladores
    .box(T, H, RECESS + 0.012, blackEdge, { pos: [-W / 2 + T / 2, foot + H / 2, front - RECESS / 2], bevel: 0.005 })
    .box(T, H, RECESS + 0.012, blackEdge, { pos: [W / 2 - T / 2, foot + H / 2, front - RECESS / 2], bevel: 0.005 })
    .box(W, T, RECESS + 0.012, blackEdge, { pos: [0, foot + T / 2, front - RECESS / 2], bevel: 0.005 })
    .box(W, 0.05, RECESS + 0.012, blackEdge, { pos: [0, foot + H - 0.025, front - RECESS / 2], bevel: 0.008, segments: 2, gloss: 0.4 })
    // Costado de vidrio y rejilla superior
    .box(0.004, H - 0.07, D - 0.12, 0x24282b, { pos: [-W / 2 - 0.0015, foot + H / 2 - 0.005, -0.03], gloss: 1 })
    .box(W - 0.05, 0.006, D - 0.16, blackEdge, { pos: [0, foot + H + 0.001, -0.03], bevel: 0.002 });
  for (let i = 0; i < 9; i++) body.box(W - 0.08, 0.003, 0.012, black, { pos: [0, foot + H + 0.0045, -0.15 + i * 0.03] });
  for (const x of [-0.075, 0.075]) for (const z of [-0.16, 0.16]) body.box(0.035, foot, 0.05, blackEdge, { pos: [x, foot / 2, z], bevel: 0.004 });
  for (const x of [0.03, 0.052]) body.box(0.014, 0.006, 0.002, black, { pos: [x, foot + H - 0.025, front + 0.0065] }); // USB

  const pcCase = createGroup('PC_Case', body.build('PC_Case_Body'));
  const innerH = H - T - 0.05, innerY = foot + T + innerH / 2;
  pcCase.userData = { fans: [], rings: [] };
  for (let i = 0; i < 3; i++) {
    const y = innerY + (1 - i) * 0.134;
    const frame = new PartBuilder({ maxEdge: 0.05 })
      .add(new THREE.TorusGeometry(0.062, 0.0045, 4, 16), blackEdge, { gloss: 0.4 })
      .build(`PC_Fan_Frame_${i + 1}`);
    frame.position.set(0, y, front - 0.018);
    const blades = new PartBuilder({ maxEdge: 0.05 }).cylinder(0.018, 0.02, 0.014, black, { rot: [Math.PI / 2, 0, 0], sides: 18, gloss: 0.6 });
    for (let k = 0; k < 9; k++) {
      const a = (k / 9) * Math.PI * 2;
      blades.box(0.04, 0.02, 0.0025, 0x4a5155, { pos: [Math.cos(a) * 0.036, Math.sin(a) * 0.036, 0], rot: [0.55, 0, a], gloss: 0.5 });
    }
    const fan = blades.build(`PC_Fan_${i + 1}`);
    fan.layers.disable(LAYER.occluder);
    fan.position.set(0, y, front - 0.024);
    fan.rotation.z = i * 0.4;
    const ring = new PartBuilder({ maxEdge: 1 }).add(new THREE.TorusGeometry(0.0565, 0.0024, 4, 18), COLORS.accent).build(`PC_Ring_${i + 1}`, createGlow(0.12));
    ring.position.set(0, y, front - 0.012);
    pcCase.userData.fans.push(fan);
    pcCase.userData.rings.push(ring);
    pcCase.add(frame, fan, ring);
  }
  pcCase.position.set(LAYOUT.pcCase.x, LAYOUT.desk.top, LAYOUT.pcCase.z);
  return pcCase;
}

/** Botón de encendido: va aparte para poder señalarlo y hundirlo. */
export function createPowerButton() {
  const { w, h, d } = CASE;
  const cap = new PartBuilder({ maxEdge: 0.02 }).cylinder(0.0145, 0.0145, 0.008, COLORS.whiteShade, { rot: [Math.PI / 2, 0, 0], sides: 28, gloss: 0.9 }).build('Power_Cap');
  const ring = new PartBuilder({ maxEdge: 1 })
    .add(new THREE.TorusGeometry(0.018, 0.002, 6, 32), 0xffffff)
    .add(new THREE.TorusGeometry(0.0065, 0.0011, 5, 20, Math.PI * 1.5), 0xffffff, { pos: [0, 0, 0.0048], rot: [0, 0, Math.PI * 0.75] })
    .box(0.0022, 0.0075, 0.001, 0xffffff, { pos: [0, 0.0062, 0.0048] })
    .build('Power_Ring', createGlow(1));
  const button = createGroup('Power_Button', cap, ring);
  button.position.set(LAYOUT.pcCase.x - w / 2 + 0.05, LAYOUT.desk.top + 0.018 + h - 0.025, LAYOUT.pcCase.z + d / 2 + 0.0085);
  button.userData = { cap, ring };
  return button;
}

export function createRouter() {
  const body = new PartBuilder({ maxEdge: 0.06 })
    .box(0.19, 0.115, 0.034, COLORS.white, { pos: [0, 0, 0.02], bevel: 0.014, segments: 2, gloss: 0.5 })
    .box(0.15, 0.02, 0.004, COLORS.blackEdge, { pos: [0, -0.03, 0.0365], bevel: 0.0018 });
  for (let i = 0; i < 6; i++) body.box(0.012, 0.022, 0.002, COLORS.whiteShade, { pos: [-0.045 + i * 0.018, 0.02, 0.0372] });
  for (const x of [-0.07, 0.07]) {
    body.cylinder(0.01, 0.01, 0.024, COLORS.whiteShade, { pos: [x, 0.066, 0.02] });
    body.cylinder(0.005, 0.0085, 0.16, COLORS.white, { pos: [x * 1.06, 0.15, 0.02], rot: [0, 0, -Math.sign(x) * 0.06], gloss: 0.4 });
  }
  const leds = new PartBuilder();
  for (let i = 0; i < 4; i++) leds.box(0.008, 0.006, 0.002, i === 3 ? COLORS.alert : COLORS.accent, { pos: [-0.033 + i * 0.022, -0.03, 0.0392] });
  const router = createGroup('Router', body.build('Router_Body'), leds.build('Router_LEDs', createBlinkMaterial(4, 0.8)));
  router.position.set(LAYOUT.router.x, LAYOUT.router.y, LAYOUT.room.back);
  return router;
}
