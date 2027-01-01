/* Piezas que comparten varias figuras. */

import * as THREE from 'three';
import { UP } from '../engine/geometry.js';

const V = (p) => new THREE.Vector3(...p);

/** Bola facetada; `scale` la vuelve huevo, panza o mechón. */
export function ball(b, r, color, pos, { sides = 7, rings = 5, ...rest } = {}) {
  return b.add(new THREE.SphereGeometry(r, sides, rings), color, { pos, flat: true, ...rest });
}

/** Tubo facetado de grosor variable que pasa por los puntos: colas, cuellos, trompas. */
export function loft(b, points, radii, color, { sides = 7, steps = 16, ...rest } = {}) {
  const curve = new THREE.CatmullRomCurve3(points.map(V)), frames = curve.computeFrenetFrames(steps, false);
  const rings = [], centers = [];
  for (let i = 0; i <= steps; i++) {
    const u = i / steps, k = u * (radii.length - 1), j = Math.min(Math.floor(k), radii.length - 2);
    const r = THREE.MathUtils.lerp(radii[j], radii[j + 1], k - j), c = curve.getPoint(u);
    centers.push(c);
    rings.push(Array.from({ length: sides }, (_, s) => {
      const a = s / sides * Math.PI * 2;
      return c.clone().addScaledVector(frames.normals[i], Math.cos(a) * r).addScaledVector(frames.binormals[i], Math.sin(a) * r);
    }));
  }
  const out = [], tri = (...v) => v.forEach((p) => out.push(p.x, p.y, p.z));
  for (let s = 0; s < sides; s++) {
    const t = (s + 1) % sides;
    for (let i = 0; i < steps; i++) { tri(rings[i][s], rings[i][t], rings[i + 1][s]); tri(rings[i][t], rings[i + 1][t], rings[i + 1][s]); }
    tri(centers[0], rings[0][t], rings[0][s]);
    tri(centers[steps], rings[steps][s], rings[steps][t]);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(out, 3));
  g.setAttribute('uv', new THREE.Float32BufferAttribute(new Float32Array(out.length / 3 * 2), 2));
  g.computeVertexNormals();
  return b.add(g, color, { flat: true, ...rest });
}

/** Silueta libre [x, y] con espesor, centrada en z: aletas, alas, hojas, orejas. */
export function slab(b, outline, depth, color, { bevel = 0, ...rest } = {}) {
  const shape = new THREE.Shape(outline.map(([x, y]) => new THREE.Vector2(x, y)));
  const g = new THREE.ExtrudeGeometry(shape, { depth, bevelEnabled: bevel > 0, bevelSize: bevel, bevelThickness: bevel, bevelSegments: 1 });
  g.translate(0, 0, -depth / 2);
  return b.add(g, color, { flat: true, ...rest });
}

/** Cono que apunta hacia `dir`: cuernos, dientes, picos. */
export function spike(b, from, dir, length, radius, color, { sides = 5, ...rest } = {}) {
  const d = V(dir).normalize(), g = new THREE.ConeGeometry(radius, length, sides);
  g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(UP, d));
  return b.add(g, color, { pos: V(from).addScaledVector(d, length / 2).toArray(), flat: true, ...rest });
}

/** Ojo con blanco, pupila y brillo, mirando hacia `dir`. */
export function eye(b, pos, r, dir = [0, 0, 1], white = 0xf1ead8) {
  const d = V(dir).normalize(), at = (k, up = 0) => V(pos).addScaledVector(d, r * k).addScaledVector(UP, r * up).toArray();
  ball(b, r, white, pos, { sides: 6, rings: 4 });
  ball(b, r * 0.62, 0x1d1a24, at(0.6), { sides: 5, rings: 3, gloss: 0.6 });
  ball(b, r * 0.2, 0xffffff, at(1.15, 0.28), { sides: 3, rings: 2, glow: 0.5 });
}

/** Al final de cada figura: la apoya en y = 0, la centra y lleva su lado mayor a `size`. */
export function fit(b, size = 0.95) {
  const box = new THREE.Box3();
  for (const g of b.parts) { g.computeBoundingBox(); box.union(g.boundingBox); }
  const s = box.getSize(new THREE.Vector3()), c = box.getCenter(new THREE.Vector3()), k = size / Math.max(s.x, s.y, s.z);
  for (const g of b.parts) g.translate(-c.x, -box.min.y, -c.z).scale(k, k, k);
}
