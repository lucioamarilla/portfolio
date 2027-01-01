/* Cabeza del personaje: cráneo con la cara modelada y pelo largo, ondulado y con raya al medio.
   Mira hacia -Z. El centro del cráneo está en y = CENTER; la cara se pinta en engine/skins.js. */

import * as THREE from 'three';
import { sculpt } from '../engine/geometry.js';
import { lerp, saturate } from '../lib/math.js';

const CENTER = 0.14, FACE_SPAN = 0.36;
const bell = (v, center, width) => Math.exp(-(((v - center) / width) ** 2));

/** Cráneo de pocas caras: mandíbula ancha, cachetes llenos y mentón corto. */
function createSkull() {
  const skull = sculpt(new THREE.SphereGeometry(0.16, 14, 10), (p) => {
    const low = saturate(-p.y / 0.16), full = Math.min(1.55, Math.cbrt(1 - low ** 3) / Math.sqrt(Math.max(1e-4, 1 - low * low)));
    p.x *= full * 0.95 * (1 - 0.2 * low * low); p.z *= full * 0.98;
    p.y *= p.y < 0 ? 1.09 : 1.03;
    if (p.z < -0.02) p.z -= 0.01 * bell(p.y, -0.14, 0.04) * bell(p.x, 0, 0.06); // mentón
  });
  const at = skull.attributes.position, uv = new Float32Array(at.count * 2);
  for (let i = 0; i < at.count; i++) uv.set([at.getZ(i) > 0.03 ? 0.04 : 0.5 + at.getX(i) / FACE_SPAN, 0.5 - at.getY(i) / FACE_SPAN], i * 2);
  skull.setAttribute('uv', new THREE.BufferAttribute(uv, 2));
  return skull;
}

/** Nariz: una cuña recta, más ancha abajo. */
function createNose() {
  const at = [[-0.008, 0.004, 0], [0.008, 0.004, 0], [-0.014, -0.048, -0.03], [0.014, -0.048, -0.03], [-0.025, -0.064, 0.004], [0.025, -0.064, 0.004]];
  const faces = [0, 1, 2, 1, 3, 2, 0, 2, 4, 1, 5, 3, 2, 3, 4, 3, 5, 4], g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(faces.flatMap((i) => at[i]), 3));
  g.computeVertexNormals();
  return g;
}

/** Mechón: un volumen chato que sigue una curva y termina en punta. */
function createLock(points, width, thick, { steps = 6, sides = 4 } = {}) {
  const curve = new THREE.CatmullRomCurve3(points.map((p) => new THREE.Vector3(...p))), at = [], uv = [], index = [];
  const p = new THREE.Vector3(), along = new THREE.Vector3(), out = new THREE.Vector3(), across = new THREE.Vector3();
  for (let i = 0; i <= steps; i++) {
    const t = i / steps, size = Math.min(1, 0.35 + t * 4) * Math.min(1, Math.sqrt((1 - t) * 2.6) + 0.02);
    curve.getPoint(t, p); curve.getTangent(t, along);
    out.set(p.x, Math.max(0, p.y - 0.03), p.z).normalize();
    across.crossVectors(along, out).normalize(); out.crossVectors(across, along).normalize();
    for (let k = 0; k < sides; k++) {
      const a = k / sides * Math.PI * 2, c = Math.cos(a) * width * size, s = Math.sin(a) * thick * size;
      at.push(p.x + across.x * c + out.x * s, p.y + across.y * c + out.y * s, p.z + across.z * c + out.z * s);
      uv.push(k / sides, t * 1.6);
      if (i < steps) { const q = i * sides + k, r = i * sides + (k + 1) % sides; index.push(q, r, q + sides, r, r + sides, q + sides); }
    }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(at, 3));
  g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  g.setIndex(index);
  g.computeVertexNormals();
  return g;
}

/** Pelo: base pegada al cráneo, dos capas de mechones alrededor y los que enmarcan la cara. */
function addHair(b, colors) {
  const pos = [0, CENTER, 0], gloss = 0.12;
  const add = (points, width, thick, light) => b.add(createLock(points, width, thick), light ? colors.hairLight : colors.hair, { pos, gloss, flat: true });
  b.add(sculpt(new THREE.SphereGeometry(0.174, 14, 10), (p) => {
    const front = -p.z / 0.174, line = 0.14 - 0.55 * Math.abs(p.x); // nacimiento del pelo
    if (front > 0.2 && p.y < line) p.multiplyScalar(0.82);
    else if (p.z > 0 && p.y < -0.02) { const k = 0.172 / Math.max(0.05, Math.hypot(p.x, p.z)); p.x *= k; p.z *= k; p.y = Math.max(-0.17, p.y * 1.25); } // por atrás llega a la nuca
    else if (p.y < -0.06) p.multiplyScalar(0.86);
    p.x *= 0.97; p.y *= p.y > 0 ? 1.07 : 1;
  }), colors.hair, { pos, gloss, flat: true });

  for (const [layer, count] of [[0, 9], [1, 8]]) for (let i = 0; i < count; i++) {
    const t = (i + layer * 0.5) / (count - 1 + layer), a = lerp(-1.95, 1.95, t) + Math.PI, s = Math.sin(a), c = -Math.cos(a); // de sien a sien, por atrás
    const n = i * 5.3 + layer * 2.1, wave = Math.sin(n) * 0.014, r = 0.164 + layer * 0.012 + Math.sin(n * 1.7) * 0.004, back = saturate(c);
    const end = lerp(-0.215, -0.235, back) + Math.sin(n * 2.3) * 0.01 + layer * 0.022;
    add([
      [Math.sign(s || 1) * 0.012 + s * 0.02, 0.168 + layer * 0.004, c * 0.05 - 0.01],
      [s * r * 0.72, 0.132 + layer * 0.008, c * r * 0.74],
      [s * (r + 0.004), 0.035, c * (r + 0.004)],
      [s * (r + 0.012) + c * wave, -0.06, c * (r + 0.008) - s * wave],
      [s * (r + 0.002) - c * wave * 1.5, -0.14, c * (r + 0.006) + s * wave * 1.5],
      [s * (r + 0.03) + c * wave, end, c * (r + 0.026) - s * wave]
    ], 0.058, 0.026, (i + layer) % 3 === 0);
  }
  // De la raya hacia los costados: pasan por el borde de la ceja y bajan junto al cachete
  for (const s of [-1, 1]) {
    add([[s * 0.004, 0.176, -0.03], [s * 0.054, 0.158, -0.1], [s * 0.118, 0.098, -0.104], [s * 0.158, 0.016, -0.062], [s * 0.15, -0.066, -0.05], [s * 0.172, -0.14, -0.05], [s * 0.16, -0.21, -0.044]], 0.04, 0.022, false);
    add([[s * 0.004, 0.18, 0], [s * 0.07, 0.164, -0.05], [s * 0.144, 0.096, -0.05], [s * 0.174, 0.005, -0.016], [s * 0.166, -0.08, 0], [s * 0.188, -0.15, -0.006], [s * 0.176, -0.22, 0]], 0.048, 0.024, true);
    add([[s * 0.006, 0.166, -0.07], [s * 0.04, 0.142, -0.13], [s * 0.094, 0.088, -0.138], [s * 0.136, 0.024, -0.106], [s * 0.13, -0.03, -0.1], [s * 0.15, -0.085, -0.084]], 0.018, 0.012, s < 0);
  }
  // Mechón suelto que cae sobre la frente
  add([[0.008, 0.16, -0.08], [0.03, 0.128, -0.14], [0.072, 0.082, -0.157], [0.1, 0.03, -0.145], [0.106, -0.012, -0.132]], 0.01, 0.007, true);
}

export function buildHead(b, colors) {
  b.add(createSkull(), colors.skin, { pos: [0, CENTER, 0], skin: 'face', uv: [1, 1], flat: true })
    .add(createNose(), colors.skin, { pos: [0, CENTER, -0.15], flat: true });
  for (const s of [-1, 1]) b.add(new THREE.SphereGeometry(0.03, 5, 4), colors.skin, { pos: [s * 0.15, CENTER - 0.015, 0.01], scale: [0.45, 1, 0.7] });
  addHair(b, colors);
}
