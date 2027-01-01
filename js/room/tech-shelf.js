/* Repisas de tecnologías, en la pared de la puerta: las mismas figuras que el inventario de la página. */

import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { LAYER, PartBuilder, createGroup } from '../engine/geometry.js';
import { MATERIALS } from '../engine/material.js';
import { COLORS } from '../engine/palette.js';
import { createFigure } from '../figures/index.js';
import { LAYOUT } from './layout.js';

const PER_ROW = 9, SIZE = 0.142;

export function createTechShelf(tech) {
  const { x, y, width: W, depth: D, gap } = LAYOUT.techShelf, rows = Math.ceil(tech.length / PER_ROW);
  const wood = new PartBuilder({ maxEdge: 0.16 });
  for (let r = 0; r < rows; r++) {
    wood.box(W, 0.022, D, COLORS.woodTop, { pos: [0, r * gap, D / 2], gloss: 0.3 });
    for (const s of [-1, 1]) wood.box(0.016, 0.07, D * 0.7, COLORS.handle, { pos: [s * W * 0.4, r * gap - 0.045, D * 0.35] });
  }
  // Todas las figuras en una sola malla: una llamada de dibujo
  const place = new THREE.Matrix4(), turn = new THREE.Quaternion(), up = new THREE.Vector3(0, 1, 0), scale = new THREE.Vector3().setScalar(SIZE);
  const pieces = tech.map(({ id }, i) => {
    const row = Math.floor(i / PER_ROW), inRow = Math.min(PER_ROW, tech.length - row * PER_ROW), col = i % PER_ROW;
    turn.setFromAxisAngle(up, Math.sin(i * 2.4) * 0.35);
    place.compose(new THREE.Vector3((col - (inRow - 1) / 2) * (W / PER_ROW), (rows - 1 - row) * gap + 0.011, D * 0.54), turn, scale);
    return createFigure(id, MATERIALS.solid).geometry.applyMatrix4(place);
  });
  const figures = new THREE.Mesh(mergeGeometries(pieces), MATERIALS.solid);
  pieces.forEach((g) => g.dispose());
  figures.name = 'Tech_Figures';
  figures.layers.enable(LAYER.occluder);
  const shelf = createGroup('Tech_Shelf', wood.build('Tech_Shelf_Wood'), figures);
  shelf.position.set(x, y, LAYOUT.room.front);
  shelf.rotation.y = Math.PI;
  return shelf;
}
