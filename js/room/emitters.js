/* Fuentes de luz del cuarto, para la luz precalculada. */

import * as THREE from 'three';
import { lerp } from '../lib/math.js';
import { LAYOUT } from './layout.js';
import { CASE } from './pc.js';

export function roomEmitters(scene) {
  const emitters = [];
  const V = (x, y, z) => new THREE.Vector3(x, y, z);
  scene.updateMatrixWorld(true);

  // Monitores: una grilla de puntos sobre cada pantalla
  for (const [name, cols, rows, power] of [['Monitor_Main_Screen', 3, 1, 0.09], ['Monitor_Secondary_Screen', 2, 1, 0.06]]) {
    const screen = scene.getObjectByName(name);
    const { width, height } = screen.userData;
    const direction = V(0, 0, 1).transformDirection(screen.matrixWorld);
    for (let c = 0; c < cols; c++) for (let r = 0; r < rows; r++) {
      const from = V(((c + 0.5) / cols - 0.5) * width, ((r + 0.5) / rows - 0.5) * height, 0.004).applyMatrix4(screen.matrixWorld);
      emitters.push({ channel: 2, from, direction, power: power / 0.8 });
    }
  }

  // Lámpara: hacia abajo y hacia arriba; la pantalla de tela recorta los conos
  const { x, z } = LAYOUT.lamp;
  for (let i = 0; i < 5; i++) {
    const a = i * 2.4, r = 0.075 * Math.sqrt((i + 0.5) / 5);
    for (const down of [1, -1]) {
      emitters.push({ channel: 1, from: V(x + Math.cos(a) * r, 1.5 + (i / 5 - 0.5) * 0.07, z + Math.sin(a) * r), direction: V(0, -down, 0), fov: 150, power: down > 0 ? 0.125 : 0.0624 });
    }
  }
  // Luz que atraviesa la tela, pareja hacia el cuarto
  for (const [dx, dz] of [[1, 0], [0, 1], [0.7, 0.7]]) emitters.push({ channel: 1, from: V(x + dx * 0.2, 1.5, z + dz * 0.2), direction: V(dx, 0, dz).normalize(), fov: 160, power: 0.075 });

  // PC: los tres aros del frente y una tira detrás del escritorio
  const { x: px, z: pz } = LAYOUT.pcCase, top = LAYOUT.desk.top;
  for (let i = 0; i < 3; i++) emitters.push({ channel: 3, from: V(px, top + 0.09 + i * 0.134, pz + CASE.d / 2 + 0.004), direction: V(0, 0, 1), power: 0.03 });
  for (let i = 0; i < 5; i++) {
    const sx = -0.95 + i * 0.47;
    emitters.push({ channel: 3, from: V(sx, top + 0.05, LAYOUT.room.back + 0.085), direction: V(0, 0.5, -0.86).normalize(), fov: 165, power: 0.054 });
    if (i % 2 === 0) emitters.push({ channel: 3, from: V(sx, top - 0.1, LAYOUT.room.back + 0.03), direction: V(0, -0.7, -0.7).normalize(), fov: 165, power: 0.034 });
  }
  // Rebote: la luz que devuelven el piso y las paredes, para que el techo y lo de abajo no queden negros
  const { left, right, back, front, height } = LAYOUT.room;
  for (let i = 0; i < 3; i++) for (let k = 0; k < 3; k++) {
    emitters.push({ channel: 0, from: V(lerp(left, right, (i + 0.5) / 3), 0.06, lerp(back, front, (k + 0.5) / 3)), direction: V(0, 1, 0), fov: 165, power: 0.355, soft: 1.3 });
  }
  // Claridad que entra por la ventana
  const { z: wz, y: wy } = LAYOUT.window;
  for (const [dy, dz] of [[-0.25, -0.25], [0.25, 0.25], [-0.25, 0.25], [0.25, -0.25]]) {
    emitters.push({ channel: 0, from: V(left + 0.03, wy + dy, wz + dz), direction: V(1, 0, 0), fov: 165, power: 0.2, soft: 0.5 });
  }
  // Aplique del pasillo, arriba de la puerta
  const { x: dx } = LAYOUT.door, hz = front + LAYOUT.room.wall;
  for (const [dy, dz, d, power] of [[-0.1, 0.16, V(0, -1, -0.12), 0.3], [0, 0.2, V(0, 0, 1), 0.4], [0.02, 0.3, V(-0.3, -0.35, -1), 0.2], [0.02, 0.3, V(0.3, -0.35, -1), 0.2]]) {
    emitters.push({ channel: 1, from: V(dx, 2.27 + dy, hz + dz), direction: d.normalize(), fov: 165, power, soft: 0.12 });
  }
  return emitters;
}
