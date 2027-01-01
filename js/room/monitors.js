/* Monitores -> { *_Body, *_Screen } */

import * as THREE from 'three';
import { PartBuilder, createGroup } from '../engine/geometry.js';
import { createGlow } from '../engine/material.js';
import { COLORS } from '../engine/palette.js';
import { U } from '../engine/uniforms.js';
import { clamp } from '../lib/math.js';
import { seededRandom } from '../lib/random.js';
import { LAYOUT } from './layout.js';

/** Panel de la pantalla. */
function createScreen(name, w, h, { cols, rows, bottom, top, noise }) {
  const rand = seededRandom(41);
  let g = new THREE.PlaneGeometry(w, h, cols, rows);
  const { position, uv } = g.attributes;
  for (let r = 1; r < rows; r++) {
    for (let c = 1; c < cols; c++) {
      const i = r * (cols + 1) + c;
      const u = uv.getX(i) + (rand() - 0.5) * 0.7 / cols;
      const v = uv.getY(i) + (rand() - 0.5) * 0.7 / rows;
      uv.setXY(i, u, v);
      position.setXY(i, (u - 0.5) * w, (v - 0.5) * h);
    }
  }
  g = g.toNonIndexed();
  const uvs = g.attributes.uv;
  const colors = new Float32Array(uvs.count * 3);
  const a = new THREE.Color(bottom), b = new THREE.Color(top), mix = new THREE.Color();
  for (let i = 0; i < uvs.count; i += 3) {
    const v = (uvs.getY(i) + uvs.getY(i + 1) + uvs.getY(i + 2)) / 3;
    mix.lerpColors(a, b, clamp(v + (rand() - 0.5) * noise, 0, 1));
    for (let k = 0; k < 3; k++) mix.toArray(colors, (i + k) * 3);
  }
  g.setAttribute('color', new THREE.BufferAttribute(colors, 3));
  // Apagada: vidrio negro con un reflejo suave. Encendida: el fondo de escritorio.
  const power = { value: 0 };
  const screen = new THREE.Mesh(g, new THREE.ShaderMaterial({
    vertexColors: true, uniforms: { uPower: power, uSky: U.uSky },
    vertexShader: 'varying vec3 vC, vW, vN; varying vec2 vUv; void main() { vC = color; vUv = uv; vN = mat3(modelMatrix) * normal; vec4 w = modelMatrix * vec4(position, 1.0); vW = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }',
    fragmentShader: `varying vec3 vC, vW, vN; varying vec2 vUv; uniform float uPower; uniform vec3 uSky;
      void main() {
        vec3 r = reflect(normalize(vW - cameraPosition), normalize(vN));
        float band = smoothstep(0.02, 0.0, abs(vUv.x * 0.9 + vUv.y * 0.45 - 0.62 + r.x * 0.5) - 0.13) * 0.6 + smoothstep(0.02, 0.0, abs(vUv.x * 0.9 + vUv.y * 0.45 - 0.9 + r.x * 0.5) - 0.035) * 0.45;
        vec3 off = vec3(0.004, 0.005, 0.006) + uSky * (0.012 + band * 0.022);
        float open = smoothstep(0.0, 0.06, uPower * 0.56 - abs(vUv.y - 0.5)); // se abre desde el centro
        gl_FragColor = vec4(mix(off, vC * 1.1, open) + open * (1.0 - uPower) * 1.6, 1.0);
      }`
  }));
  screen.name = name;
  screen.userData = { width: w, height: h, power };
  return screen;
}

/** Monitor genérico. El origen queda en la base, apoyado en la superficie. */
function createMonitor({ name, width, height, lift, riser = 0, screen }) {
  const cy = riser + lift + height / 2;
  const { black, blackEdge } = COLORS;
  const body = new PartBuilder({ maxEdge: 0.13 });

  if (riser) { // caja de cartón kraft
    body.box(0.5, riser, 0.25, COLORS.kraft, { pos: [0, riser / 2, 0], bevel: 0.006 });
    body.box(0.44, riser - 0.035, 0.006, COLORS.kraftDark, { pos: [0, riser / 2, 0.1235] });
    body.box(0.09, 0.022, 0.004, COLORS.woodDark, { pos: [0, riser / 2, 0.1275], bevel: 0.0018 });
    body.box(0.505, 0.002, 0.045, 0xc9bb93, { pos: [0, riser + 0.0004, 0] }).box(0.045, 0.03, 0.002, 0xc9bb93, { pos: [0, riser - 0.014, 0.1262] }); // cinta
  }
  // Pie: base redondeada y brazo
  body.cylinder(0.105, 0.112, 0.01, blackEdge, { pos: [0, riser + 0.006, -0.005], scale: [1, 1, 0.8], sides: 32, gloss: 0.6 });
  body.cylinder(0.022, 0.026, lift + height * 0.45, blackEdge, { pos: [0, riser + (lift + height * 0.45) / 2, -0.052], gloss: 0.6 });
  body.box(0.09, 0.09, 0.03, black, { pos: [0, cy, -0.044], bevel: 0.01 });
  // Carcasa: marco fino y espalda abultada
  body.box(width, height, 0.022, black, { pos: [0, cy, 0.0005], bevel: 0.007, segments: 2, gloss: 0.5 });
  body.box(width * 0.82, height * 0.74, 0.034, blackEdge, { pos: [0, cy, -0.018], bevel: 0.016, segments: 2 });
  body.box(0.05, 0.003, 0.002, COLORS.whiteShade, { pos: [0, cy - height / 2 + 0.006, 0.0118] });
  body.box(width - 0.012, height - 0.018, 0.002, 0x0b0c0d, { pos: [0, cy + 0.003, 0.0112] });

  const panel = createScreen(`${name}_Screen`, width - 0.02, height - 0.026, screen);
  panel.position.set(0, cy + 0.003, 0.0126);
  const led = new PartBuilder().box(0.008, 0.0025, 0.002, COLORS.accent, { pos: [width / 2 - 0.03, cy - height / 2 + 0.006, 0.0122] }).build(`${name}_LED`, createGlow(0.1));
  return createGroup(name, body.build(`${name}_Body`), panel, led);
}

export function createMonitors() {
  const place = (monitor, { x, z, rotY }) => {
    monitor.position.set(x, LAYOUT.desk.top, z);
    monitor.rotation.y = rotY;
    return monitor;
  };
  return [
    place(createMonitor({
      name: 'Monitor_Main', width: 0.68, height: 0.395, lift: 0.06, riser: 0.09,
      screen: { cols: 2, rows: 2, bottom: 0x000000, top: 0x050505, noise: 0 }
    }), LAYOUT.monitorMain),
    place(createMonitor({
      name: 'Monitor_Secondary', width: 0.48, height: 0.285, lift: 0.11,
      screen: { cols: 2, rows: 2, bottom: 0x000000, top: 0x050505, noise: 0 }
    }), LAYOUT.monitorSecondary)
  ];
}
