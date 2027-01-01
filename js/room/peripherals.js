/* Teclado, mouse, micrófono, auriculares y joystick. */

import * as THREE from 'three';
import { LAYER, PartBuilder, createGroup } from '../engine/geometry.js';
import { createMaterial } from '../engine/material.js';
import { COLORS } from '../engine/palette.js';
import { damp } from '../lib/math.js';
import { LAYOUT } from './layout.js';

// Distribución 60 %: [código del navegador, ancho en teclas]
const KEY_ROWS = [
  [['Escape', 1], ...'1234567890'.split('').map((d) => [`Digit${d}`, 1]), ['Minus', 1], ['Equal', 1], ['Backspace', 2]],
  [['Tab', 1.5], ...'QWERTYUIOP'.split('').map((l) => [`Key${l}`, 1]), ['BracketLeft', 1], ['BracketRight', 1], ['Backslash', 1.5]],
  [['CapsLock', 1.75], ...'ASDFGHJKL'.split('').map((l) => [`Key${l}`, 1]), ['Semicolon', 1], ['Quote', 1], ['Enter', 2.25]],
  [['ShiftLeft', 2.25], ...'ZXCVBNM'.split('').map((l) => [`Key${l}`, 1]), ['Comma', 1], ['Period', 1], ['Slash', 1], ['ShiftRight', 2.75]],
  [['ControlLeft', 1.25], ['MetaLeft', 1.25], ['AltLeft', 1.25], ['Space', 6.25], ['AltRight', 1.25], ['MetaRight', 1.25], ['ContextMenu', 1.25], ['ControlRight', 1.25]]
];

const KEY_CODES = KEY_ROWS.flat().map(([code]) => code);

export function createKeyboard() {
  const PITCH = 0.0215; // ancho de una tecla
  const base = new PartBuilder({ maxEdge: 0.06 })
    .box(PITCH * 15 + 0.02, 0.022, PITCH * 5 + 0.02, COLORS.black, { pos: [0, 0.012, 0], bevel: 0.007, segments: 2, gloss: 0.4 })
    .build('Keyboard_Base');
  const caps = new PartBuilder({ maxEdge: 0.09 });
  const special = { Escape: COLORS.alert };
  let key = 0;
  KEY_ROWS.forEach((row, r) => {
    let x = -7.5;
    for (const [code, w] of row) {
      const modifier = w > 1 && w < 6;
      caps.box(w * PITCH - 0.0028, 0.012, PITCH - 0.0028, special[code] ?? (modifier ? COLORS.blackEdge : 0x3c4246), {
        pos: [(x + w / 2) * PITCH, 0.0285, (r - 2) * PITCH], bevel: 0.0026, segments: 1, gloss: 0.35, key: key++
      });
      x += w;
    }
  });
  const press = new Float32Array(KEY_CODES.length);
  const keys = caps.build('Keyboard_Keys', createMaterial({ defines: { KEYS: KEY_CODES.length }, uniforms: { uPress: { value: press } } }));
  keys.layers.disable(LAYER.occluder);
  const keyboard = createGroup('Keyboard', base, keys);
  keyboard.rotation.x = 0.06;
  keyboard.position.set(-0.05, LAYOUT.desk.top + 0.009, 0.155);

  const targets = new Float32Array(KEY_CODES.length);
  let active = 0;
  keyboard.userData = {
    /** Hunde una tecla un instante. Sin código conocido, usa una cualquiera. */
    tap(code) {
      let i = KEY_CODES.indexOf(code);
      if (i < 0) i = 14 + Math.floor(Math.random() * 34);
      targets[i] = 0.09;
      active = 0.4;
    },
    update(dt) {
      if (active <= 0) return false;
      active -= dt;
      for (let i = 0; i < press.length; i++) {
        targets[i] = Math.max(0, targets[i] - dt);
        press[i] = damp(press[i], targets[i] > 0 ? 1 : 0, 34, dt);
      }
      return true;
    }
  };
  return keyboard;
}

export function createMouse() {
  const mouse = new PartBuilder({ maxEdge: 0.03 })
    .add(new THREE.SphereGeometry(1, 10, 5, 0, Math.PI * 2, 0, Math.PI / 2), COLORS.black, { scale: [0.031, 0.036, 0.056], gloss: 0.6 })
    .box(0.0012, 0.02, 0.05, COLORS.blackEdge, { pos: [0, 0.0265, -0.026], rot: [-0.42, 0, 0] })
    .cylinder(0.0085, 0.0085, 0.006, COLORS.handle, { pos: [0, 0.0315, -0.024], rot: [0, 0, Math.PI / 2], sides: 14 })
    .build('Mouse');
  mouse.position.set(0.245, LAYOUT.desk.top + 0.006, 0.16);
  mouse.rotation.y = -0.12;
  return mouse;
}

export function createMicrophone() {
  const { black, blackEdge } = COLORS;
  const elbow = [-0.1, 0.42, 0.05], tip = [0.17, 0.4, 0.26];
  const mic = new PartBuilder({ maxEdge: 0.06 })
    .box(0.055, 0.055, 0.06, blackEdge, { pos: [0, 0.02, 0], bevel: 0.01 }) // pinza
    .cylinder(0.014, 0.018, 0.06, black, { pos: [0, 0.07, 0] });
  for (const s of [-1, 1]) { // brazo de dos varillas
    mic.rod([s * 0.007, 0.09, s * 0.006], [elbow[0] + s * 0.007, elbow[1], elbow[2] + s * 0.006], 0.0045, blackEdge, { gloss: 0.6 });
    mic.rod([elbow[0] - s * 0.005, elbow[1] + s * 0.008, elbow[2]], [tip[0] - s * 0.005, tip[1] + s * 0.008, tip[2]], 0.0045, blackEdge, { gloss: 0.6 });
  }
  const [x, y, z] = tip;
  mic.cylinder(0.018, 0.018, 0.034, black, { pos: elbow, rot: [Math.PI / 2, 0, 0.4], gloss: 0.5 })
    .cylinder(0.014, 0.014, 0.03, black, { pos: tip, rot: [Math.PI / 2, 0, 0.6], gloss: 0.5 })
    .rod(tip, [x, y - 0.05, z], 0.006, blackEdge)
    .add(new THREE.TorusGeometry(0.036, 0.0035, 4, 12), blackEdge, { pos: [x, y - 0.1, z], rot: [Math.PI / 2, 0, 0], gloss: 0.6 })
    .add(new THREE.CapsuleGeometry(0.0255, 0.075, 3, 10), black, { pos: [x, y - 0.115, z], gloss: 0.5 })
    .cylinder(0.0262, 0.0262, 0.006, blackEdge, { pos: [x, y - 0.105, z], sides: 20 });
  const mesh = mic.build('Microphone');
  mesh.position.set(-0.9, LAYOUT.desk.top, -0.3);
  return mesh;
}

export function createHeadphones() {
  const { black, blackEdge, chairDark } = COLORS;
  const hp = new PartBuilder({ maxEdge: 0.05 })
    .add(new THREE.TorusGeometry(0.082, 0.0095, 6, 12, Math.PI), black, { pos: [0, 0.035, 0], scale: [1, 1.12, 1.7], gloss: 0.5 })
    .add(new THREE.TorusGeometry(0.071, 0.009, 5, 8, Math.PI * 0.64), chairDark, { pos: [0, 0.036, 0], rot: [0, 0, Math.PI * 0.18], scale: [1, 1.12, 1.9] });
  for (const s of [-1, 1]) {
    const rot = [0, 0, Math.PI / 2];
    hp.box(0.01, 0.06, 0.022, blackEdge, { pos: [s * 0.084, 0.035, 0], bevel: 0.003, gloss: 0.7 });
    hp.add(new THREE.CapsuleGeometry(0.043, 0.004, 3, 10), black, { pos: [s * 0.086, 0, 0], rot, scale: [0.38, 1, 1], gloss: 0.6 });
    hp.cylinder(0.0225, 0.0225, 0.006, blackEdge, { pos: [s * 0.101, 0, 0], rot, sides: 24, gloss: 0.7 });
    hp.add(new THREE.TorusGeometry(0.029, 0.0125, 5, 10), chairDark, { pos: [s * 0.063, 0, 0], rot: [0, Math.PI / 2, 0] });
  }
  const headphones = hp.build('Headphones');
  // Parados sobre las copas, con la vincha apenas inclinada hacia atrás
  headphones.rotation.set(-0.35, 0.35, 0, 'YXZ');
  headphones.position.set(-0.88, LAYOUT.desk.top + 0.043, 0.14);
  return headphones;
}

export function createGamepad() {
  const { white, whiteShade, black, blackEdge, accent, alert } = COLORS;
  const outline = [[0.03, -0.02], [0.05, -0.036], [0.066, -0.052], [0.08, -0.046], [0.081, -0.012], [0.071, 0.024], [0.05, 0.036], [0.024, 0.031]];
  const TOP = 0.0375;
  const pad = new PartBuilder({ maxEdge: 0.04 })
    .extrude(outline, 0.016, 0.0105, white, { pos: [0, 0.0105, 0], rot: [-Math.PI / 2, 0, 0], smooth: 3, gloss: 0.6 })
    .box(0.044, 0.003, 0.022, whiteShade, { pos: [0, TOP, -0.016], bevel: 0.0014 })
    .box(0.026, 0.006, 0.009, blackEdge, { pos: [-0.05, TOP, -0.012], bevel: 0.002 })
    .box(0.009, 0.006, 0.026, blackEdge, { pos: [-0.05, TOP, -0.012], bevel: 0.002 });
  for (const x of [-0.026, 0.026]) { // palancas
    pad.cylinder(0.006, 0.0085, 0.012, blackEdge, { pos: [x, TOP + 0.004, 0.01] });
    pad.cylinder(0.0115, 0.0095, 0.006, black, { pos: [x, TOP + 0.012, 0.01], sides: 20, gloss: 0.4 });
  }
  [[0, -0.01, accent], [0, 0.01, blackEdge], [-0.01, 0, blackEdge], [0.01, 0, alert]].forEach(([dx, dz, color]) =>
    pad.cylinder(0.0046, 0.0046, 0.006, color, { pos: [0.05 + dx, TOP, -0.012 + dz], gloss: 0.7 }));
  for (const s of [-1, 1]) pad.box(0.034, 0.012, 0.014, blackEdge, { pos: [s * 0.05, 0.026, -0.04], bevel: 0.004 }); // gatillos
  const gamepad = pad.build('Gamepad');
  gamepad.position.set(-0.62, LAYOUT.desk.top, 0.2);
  gamepad.rotation.y = 0.35;
  return gamepad;
}
