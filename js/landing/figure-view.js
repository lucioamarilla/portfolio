/* La pieza elegida del inventario, en grande. Da una vuelta al elegirla y se gira arrastrando. */

import * as THREE from 'three';
import { createStudioMaterial } from '../engine/studio.js';
import { createFigure } from '../figures/index.js';

const REST = 0.5;

export function createFigureView(canvas, calm) {
  const material = createStudioMaterial(), made = new Map();
  const scene = new THREE.Scene(), camera = new THREE.PerspectiveCamera(28, 1, 0.1, 20), turntable = new THREE.Group();
  camera.position.set(0, 1.1, 2.9);
  camera.lookAt(0, 0.45, 0);
  scene.add(turntable);
  let turn = REST, goal = REST, drag = null;

  const view = {
    canvas, scene, camera, block: 3,
    resize(w, h) { camera.fov = 2 * THREE.MathUtils.radToDeg(Math.atan(Math.max(0.64, 0.66 / (w / h)) / 2.97)); },
    update(dt) {
      turn += (goal - turn) * (1 - Math.exp(-(drag ? 18 : 3.2) * dt));
      turntable.rotation.y = turn;
      return Math.abs(goal - turn) > 0.002 || Boolean(drag);
    },
    show(id) {
      if (!made.has(id)) made.set(id, createFigure(id, material));
      const figure = made.get(id);
      if (!figure.geometry.boundingBox) figure.geometry.computeBoundingBox();
      figure.position.y = 0.45 - (figure.geometry.boundingBox.max.y + figure.geometry.boundingBox.min.y) / 2; // siempre al medio
      turntable.clear().add(figure);
      goal = REST;
      turn = calm.matches ? REST : REST - Math.PI * 2;
      canvas.classList.add('is-live');
    }
  };
  canvas.addEventListener('pointerdown', (event) => { drag = { x: event.clientX, from: goal }; canvas.setPointerCapture(event.pointerId); view.onWake?.(); });
  canvas.addEventListener('pointermove', (event) => { if (drag) { goal = drag.from + (event.clientX - drag.x) * 0.012; view.onWake?.(); } });
  for (const type of ['pointerup', 'pointercancel']) canvas.addEventListener(type, () => { drag = null; });
  return view;
}
