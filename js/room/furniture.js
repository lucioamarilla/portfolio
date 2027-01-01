/* Muebles: silla, lámpara, mueble bajo, sillón y ventilador. */

import * as THREE from 'three';
import { LAYER, PartBuilder, createGroup } from '../engine/geometry.js';
import { createGlow, createMaterial } from '../engine/material.js';
import { COLORS } from '../engine/palette.js';
import { damp } from '../lib/math.js';
import { LAYOUT } from './layout.js';

/** Silla de oficina usada: tela descolorida, apoyabrazos pelados y una costura tapada con cinta. */
export function createChair() {
  const base = new PartBuilder({ maxEdge: 0.12 })
    .cylinder(0.045, 0.06, 0.06, COLORS.chairDark, { pos: [0, 0.115, 0], skin: 'plastic' })
    .cylinder(0.028, 0.028, 0.18, COLORS.black, { pos: [0, 0.2, 0] })
    .cylinder(0.02, 0.02, 0.16, COLORS.handle, { pos: [0, 0.33, 0], gloss: 0.9 });
  for (let i = 0; i < 5; i++) {
    const a = (i / 5) * Math.PI * 2 + 0.3, x = Math.cos(a) * 0.3, z = Math.sin(a) * 0.3;
    base.box(0.29, 0.03, 0.05, COLORS.chairDark, { pos: [x * 0.52, 0.102, z * 0.52], rot: [0, -a, -0.09], skin: 'plastic' });
    base.cylinder(0.031, 0.031, 0.042, COLORS.black, { pos: [x, 0.031, z], rot: [Math.PI / 2, 0, a], sides: 8, skin: 'rubber' });
  }
  const cloth = 0x4b4f52, dark = 0x2a2c2d;
  const seat = new PartBuilder({ maxEdge: 0.1 })
    .box(0.24, 0.045, 0.26, COLORS.black, { pos: [0, 0.4, 0] })
    .box(0.48, 0.03, 0.46, COLORS.black, { pos: [0, 0.437, -0.005] })
    .box(0.5, 0.085, 0.48, cloth, { pos: [0, 0.492, -0.01], bevel: 0.03, skin: 'fabric' })
    .box(0.075, 0.003, 0.05, 0xb9a878, { pos: [0.15, 0.536, 0.1], rot: [0, 0.3, 0], skin: 'plain' });
  for (const s of [-1, 1]) {
    seat.box(0.13, 0.022, 0.05, COLORS.black, { pos: [s * 0.25, 0.42, 0.05] });
    seat.box(0.03, 0.22, 0.05, COLORS.black, { pos: [s * 0.305, 0.52, 0.05] });
    seat.box(0.075, 0.03, 0.25, dark, { pos: [s * 0.305, 0.645, 0.01], skin: 'leather' });
  }
  const T = 0.16, onBack = (y, dz, x = 0) => [x, 0.49 + Math.cos(T) * y - Math.sin(T) * dz, 0.21 + Math.sin(T) * y + Math.cos(T) * dz], rot = [T, 0, 0];
  seat.box(0.07, 0.4, 0.02, COLORS.black, { pos: onBack(0.05, 0.05), rot });
  seat.box(0.46, 0.5, 0.075, cloth, { pos: onBack(0.42, 0), rot, bevel: 0.03, skin: 'fabric' });
  seat.box(0.42, 0.44, 0.02, dark, { pos: onBack(0.42, 0.04), rot, skin: 'plastic' });

  const group = createGroup('Chair', base.build('Chair_Base'), seat.build('Chair_Seat'));
  const { x, z, rotY } = LAYOUT.chair;
  group.position.set(x, 0, z);
  group.rotation.y = rotY; // con rotY = 0 mira derecho a la pared
  return group;
}

export function createLamp() {
  const { x, z } = LAYOUT.lamp;
  const H = 1.62;
  const body = new PartBuilder({ maxEdge: 0.3 })
    .cylinder(0.13, 0.14, 0.025, COLORS.black, { pos: [0, 0.0125, 0], sides: 24, gloss: 0.5 })
    .cylinder(0.011, 0.011, H - 0.1, COLORS.blackEdge, { pos: [0, H / 2 - 0.02, 0], gloss: 0.7 })
    .build('Lamp_Body');
  // La pantalla de tela se ilumina desde adentro
  const shade = new PartBuilder({ maxEdge: 0.13 })
    .lathe([[0.105, H + 0.02], [0.165, H - 0.23]], COLORS.kraft, { skin: 'fabric' })
    .lathe([[0.163, H - 0.231], [0.103, H + 0.018]], 0xffe9c8, { skin: 'fabric' })
    .build('Lamp_Shade', createMaterial({ uniforms: { uLit: { value: new THREE.Color(0, 0, 0) } }, side: THREE.DoubleSide }));
  shade.material.fragmentShader = shade.material.fragmentShader
    .replace('varying vec3 vTint,', 'uniform vec3 uLit; varying vec3 vTint,')
    .replace('color += vTint * vFinish.y;', 'color += vTint * uLit;');
  const bulb = new PartBuilder().add(new THREE.SphereGeometry(0.032, 12, 8), 0xffc98a, { pos: [0, H - 0.12, 0] }).build('Lamp_Bulb', createGlow(0));
  const lamp = createGroup('Lamp', body, shade, bulb);
  lamp.position.set(x, 0, z);
  lamp.userData = { bulbY: H - 0.12, setLevel(v) { shade.material.uniforms.uLit.value.setRGB(1.25, 0.72, 0.36).multiplyScalar(v); bulb.material.color.setScalar(0.35 + v * 3); } };
  return lamp;
}

/** Ventilador de pie. Se prende y se apaga. */
export function createFloorFan() {
  const { black, blackEdge, handle } = COLORS;
  const stand = new PartBuilder({ maxEdge: 0.2 })
    .cylinder(0.17, 0.18, 0.03, black, { pos: [0, 0.015, 0], sides: 12 })
    .cylinder(0.013, 0.013, 0.95, handle, { pos: [0, 0.5, 0], sides: 8, gloss: 0.8 })
    .cylinder(0.02, 0.02, 0.36, blackEdge, { pos: [0, 0.22, 0], sides: 8 })
    .box(0.06, 0.1, 0.05, blackEdge, { pos: [0, 0.94, 0] })
    .build('Fan_Stand');
  const cage = new PartBuilder({ maxEdge: 0.3 }).cylinder(0.055, 0.045, 0.13, black, { pos: [0, 0, -0.06], rot: [Math.PI / 2, 0, 0], sides: 10 });
  for (const [r, z] of [[0.19, 0.03], [0.155, 0.066], [0.1, 0.082], [0.045, 0.088], [0.155, -0.012]]) cage.add(new THREE.TorusGeometry(r, 0.0034, 3, 18), handle, { pos: [0, 0, z] });
  for (let i = 0; i < 14; i++) {
    const a = (i / 14) * Math.PI * 2, at = (r, z) => [Math.cos(a) * r, Math.sin(a) * r, z];
    cage.rod(at(0.045, 0.088), at(0.155, 0.066), 0.0018, handle, { sides: 3 }).rod(at(0.155, 0.066), at(0.19, 0.03), 0.0018, handle, { sides: 3 }).rod(at(0.19, 0.03), at(0.05, -0.03), 0.0018, handle, { sides: 3 });
  }
  const wings = new PartBuilder({ maxEdge: 0.2 }).cylinder(0.03, 0.03, 0.04, blackEdge, { rot: [Math.PI / 2, 0, 0], sides: 8 });
  for (let i = 0; i < 3; i++) { const a = i * 2.094; wings.box(0.13, 0.095, 0.004, 0x5d7f8f, { pos: [Math.cos(a) * 0.09, Math.sin(a) * 0.09, 0], rot: [0.42, 0, a], skin: 'plastic' }); }
  const blades = wings.build('Fan_Blades');
  blades.position.z = 0.03;
  blades.layers.disable(LAYER.occluder);
  const head = createGroup('Fan_Head', cage.build('Fan_Cage'), blades);
  head.position.set(0, 1.06, 0.03);
  const fan = createGroup('Floor_Fan', stand, head);
  fan.position.set(1.43, 0, -0.12);
  let speed = 0, sweep = 0;
  fan.userData = {
    on: false,
    get moving() { return this.on || speed >= 0.004; },
    update(dt) {
      speed = damp(speed, this.on ? 1 : 0, this.on ? 1.8 : 0.9, dt);
      if (speed < 0.004) return false;
      blades.rotation.z -= speed * dt * 21;
      sweep += speed * dt * 0.7;
      head.rotation.y = Math.sin(sweep) * 0.55;
      return true;
    }
  };
  head.rotation.y = 0.2;
  return fan;
}

/** Silla de plástico blanca, la de cualquier patio. */
export function createPlasticChair() {
  const c = 0xd6d2c4, b = new PartBuilder({ maxEdge: 0.16 }), skin = 'plastic';
  b.box(0.44, 0.022, 0.42, c, { pos: [0, 0.43, 0], skin }).box(0.46, 0.05, 0.02, c, { pos: [0, 0.41, -0.21], skin });
  for (const s of [-1, 1]) {
    b.rod([s * 0.2, 0.43, -0.19], [s * 0.255, 0, -0.25], 0.021, c, { skin }).rod([s * 0.2, 0.43, 0.18], [s * 0.245, 0, 0.27], 0.021, c, { skin });
    b.rod([s * 0.235, 0.43, -0.17], [s * 0.255, 0.63, -0.13], 0.017, c, { skin }).box(0.05, 0.018, 0.36, c, { pos: [s * 0.255, 0.64, 0.02], skin });
    b.box(0.045, 0.44, 0.02, c, { pos: [s * 0.205, 0.65, 0.235], rot: [0.2, 0, 0], skin });
  }
  for (let i = 0; i < 4; i++) b.box(0.045, 0.36, 0.014, c, { pos: [-0.12 + i * 0.08, 0.62, 0.228], rot: [0.2, 0, 0], skin });
  b.box(0.45, 0.08, 0.022, c, { pos: [0, 0.85, 0.272], rot: [0.2, 0, 0], skin });
  // Una campera tirada encima
  b.box(0.47, 0.32, 0.05, 0x3a4a5c, { pos: [0.02, 0.74, 0.262], rot: [0.2, 0, 0.05], bevel: 0.02, skin: 'denim' }).box(0.12, 0.3, 0.04, 0x33425a, { pos: [-0.21, 0.6, 0.21], rot: [0.16, 0, -0.16], bevel: 0.02, skin: 'denim' });
  const chair = b.build('Plastic_Chair');
  chair.position.set(1.92, 0, 3.15);
  chair.rotation.y = 0.75;
  return chair;
}

/** Mueble bajo contra la pared derecha. */
export function createCabinet() {
  const W = 1.3, H = 0.62, D = 0.4;
  const body = new PartBuilder({ maxEdge: 0.16 })
    .box(W, 0.03, D, COLORS.woodTop, { pos: [0, H - 0.015, 0], bevel: 0.006, gloss: 0.3 })
    .box(W - 0.02, H - 0.13, D - 0.03, COLORS.woodFrame, { pos: [0, (H - 0.13) / 2 + 0.1, -0.008], bevel: 0.006 });
  for (const s of [-1, 1]) for (const d of [-1, 1]) body.cylinder(0.018, 0.013, 0.1, COLORS.woodDark, { pos: [s * (W / 2 - 0.07), 0.05, d * (D / 2 - 0.06)], sides: 12 });
  for (let i = 0; i < 3; i++) {
    const x = (i - 1) * (W - 0.05) / 3;
    body.box((W - 0.05) / 3 - 0.012, H - 0.17, 0.018, COLORS.drawer, { pos: [x, (H - 0.13) / 2 + 0.1, D / 2 - 0.012], bevel: 0.006, gloss: 0.3 });
    body.box(0.012, 0.11, 0.014, COLORS.handle, { pos: [x + 0.15, 0.4, D / 2 + 0.005], bevel: 0.004, gloss: 0.8 });
  }
  const cabinet = createGroup('Cabinet', body.build('Cabinet_Body'));
  cabinet.position.set(LAYOUT.cabinet.x, 0, LAYOUT.cabinet.z);
  cabinet.rotation.y = -Math.PI / 2;
  return cabinet;
}
