/* Planta de Papel Misionero. La ubicación de los edificios sigue el plano
   general; el recorrido de los ductos es ilustrativo, las distancias son reales. */

import * as THREE from 'three';

export const SITE = {
  origin: [0, 0, 0], width: 3.4, depth: 2.44,
  person: 0.074, // tamaño del personaje respecto del cuarto
  start: [-1.3, 0.39, -1.52], // por dónde se llega: x, z, hacia dónde mira
  // [x, z, ancho, profundidad] de cada lote
  lots: {
    produccion: [-1.262, -0.707, 0.767, 0.511], acopio: [-1.262, -0.085, 0.767, 0.511],
    calidad: [-0.353, -0.565, 0.706, 0.60], empaque: [-0.353, 0.144, 0.706, 0.60],
    guardias: [-0.911, 0.851, 0.706, 0.511], recepcion: [0.175, 0.938, 0.6, 0.46],
    basculas: [0.95, 0.938, 0.6, 0.46], administracion: [1.12, -0.652, 0.98, 0.72]
  },
  rack: [0.8, -0.6],
  // Ductos: del rack a cada edificio
  routes: {
    produccion: [[0.7, -0.66], [0.45, -0.66], [0.45, -1.06], [-0.79, -1.06], [-0.79, -0.75], [-0.96, -0.75]],
    acopio: [[0.7, -0.6], [0.36, -0.6], [0.36, -0.215], [-0.79, -0.215], [-0.79, -0.08], [-0.96, -0.08]],
    calidad: [[0.7, -0.63], [-0.06, -0.63]],
    empaque: [[0.7, -0.56], [0.41, -0.56], [0.41, 0.1], [-0.06, 0.1]],
    guardias: [[0.7, -0.52], [0.47, -0.52], [0.47, 0.54], [-0.46, 0.54], [-0.46, 0.8], [-0.66, 0.8]],
    recepcion: [[0.66, -0.48], [0.66, 0.9], [0.42, 0.9]],
    basculas: [[0.72, -0.48], [0.72, 0.5], [0.86, 0.5], [0.86, 0.76]],
    administracion: [[0.9, -0.62], [1.1, -0.62]]
  },
  backups: {
    produccion: [[0.7, -0.7], [0.51, -0.7], [0.51, -1.12], [-0.85, -1.12], [-0.85, -0.67], [-0.96, -0.67]],
    guardias: [[0.72, -0.5], [0.54, -0.5], [0.54, 0.6], [-0.4, 0.6], [-0.4, 0.9], [-0.66, 0.9]],
    basculas: [[0.79, -0.48], [0.79, 0.42], [0.97, 0.42], [0.97, 0.76]],
    administracion: [[0.9, -0.54], [1.1, -0.54]]
  },
  carriers: { A: [[0.95, -0.48], [0.95, -0.17], [1.52, -0.17]], B: [[0.88, -0.48], [0.88, 0.17], [1.52, 0.17]] }
};

export const siteBake = { value: null };

/** Convierte un recorrido con esquinas en una línea con curvas suaves, sobre el piso. */
export function roundedPath(points, y = 0.014, radius = 0.07) {
  const path = new THREE.CurvePath();
  const V = ([x, z]) => new THREE.Vector3(x, y, z);
  let last = V(points[0]);
  for (let i = 1; i < points.length - 1; i++) {
    const corner = V(points[i]), before = V(points[i - 1]).sub(corner), after = V(points[i + 1]).sub(corner);
    const r = Math.min(radius, before.length() / 2, after.length() / 2);
    const a = corner.clone().add(before.setLength(r)), b = corner.clone().add(after.setLength(r));
    path.add(new THREE.LineCurve3(last, a));
    path.add(new THREE.QuadraticBezierCurve3(a, corner, b));
    last = b;
  }
  path.add(new THREE.LineCurve3(last, V(points.at(-1))));
  return path;
}
