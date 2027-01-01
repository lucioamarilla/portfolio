/* Cada objeto se arma con piezas simples fusionadas en UNA malla con
   color por vértice: un objeto = una llamada de dibujo. */

import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { mergeGeometries, mergeVertices } from 'three/addons/utils/BufferGeometryUtils.js';
import { MATERIALS } from './material.js';
import { SKINS, SKIN_OF } from './skins.js';

/** Parte los triángulos grandes: la luz se guarda por vértice y necesita densidad. */
function tessellate(geometry, maxEdge) {
  const names = ['position', 'normal', 'uv'], sizes = [3, 3, 2];
  const source = names.map((n) => geometry.attributes[n].array);
  const out = [[], [], []];
  const limit = maxEdge * maxEdge, thinLimit = limit * 6.25; // las tiras finas necesitan menos cortes
  const stack = [];
  for (let i = 0; i < source[0].length / 3; i += 3) {
    stack.push([i, i + 1, i + 2].map((v) => names.flatMap((_, k) => [...source[k].slice(v * sizes[k], (v + 1) * sizes[k])])));
    while (stack.length) {
      const t = stack.pop();
      const lengths = [0, 1, 2].map((k) => {
        const a = t[k], b = t[(k + 1) % 3];
        return (a[0] - b[0]) ** 2 + (a[1] - b[1]) ** 2 + (a[2] - b[2]) ** 2;
      });
      const longest = Math.max(...lengths);
      const shortest = Math.min(...lengths);
      if (longest <= (shortest < limit * 0.03 ? thinLimit : limit)) {
        for (const v of t) { out[0].push(v[0], v[1], v[2]); out[1].push(v[3], v[4], v[5]); out[2].push(v[6], v[7]); }
        continue;
      }
      const k = lengths.indexOf(longest);
      const a = t[k], b = t[(k + 1) % 3], c = t[(k + 2) % 3];
      const m = a.map((x, j) => (x + b[j]) / 2);
      stack.push([a, m, c], [m, b, c]);
    }
  }
  const g = new THREE.BufferGeometry();
  names.forEach((n, i) => g.setAttribute(n, new THREE.Float32BufferAttribute(out[i], sizes[i])));
  return g;
}

/** Apoya la textura en cada cara, en metros y con la veta a lo largo de la pieza. */
function projectSkin(g, density, shift) {
  g.computeBoundingBox();
  const size = g.boundingBox.getSize(new THREE.Vector3()).toArray();
  const long = size.indexOf(Math.max(...size));
  const { position } = g.attributes, uv = new Float32Array(position.count * 2);
  const v = [new THREE.Vector3(), new THREE.Vector3(), new THREE.Vector3()], n = new THREE.Vector3();
  for (let i = 0; i < position.count; i += 3) {
    v.forEach((p, k) => p.fromBufferAttribute(position, i + k));
    n.copy(v[1]).sub(v[0]).cross(v[2].clone().sub(v[0]));
    const a = n.toArray().map(Math.abs), axis = a.indexOf(Math.max(...a));
    const rest = [0, 1, 2].filter((k) => k !== axis);
    if (rest[1] === long) rest.reverse();
    v.forEach((p, k) => uv.set([p.getComponent(rest[0]) * density + shift, p.getComponent(rest[1]) * density + shift * 1.7], (i + k) * 2));
  }
  g.setAttribute('uv', new THREE.BufferAttribute(uv, 2));
}

export const UP = new THREE.Vector3(0, 1, 0);

/** Une los vértices iguales de triángulos vecinos: la placa calcula cada uno una sola vez. */
function shareVertices(g) {
  const list = Object.values(g.attributes), count = g.attributes.position.count, stride = list.reduce((n, a) => n + a.itemSize, 0);
  const row = new Int32Array(stride), kept = [], index = new Uint32Array(count), buckets = new Map();
  const rows = new Int32Array(count * stride);
  for (let i = 0; i < count; i++) {
    let k = 0, hash = 17;
    for (const a of list) for (let c = 0; c < a.itemSize; c++) { row[k] = Math.round(a.array[i * a.itemSize + c] * 20000); hash = Math.imul(hash ^ row[k++], 16777619); }
    const bucket = buckets.get(hash) ?? [];
    let found = bucket.find((n) => { for (let j = 0; j < stride; j++) if (rows[n * stride + j] !== row[j]) return false; return true; });
    if (found === undefined) { found = kept.length; kept.push(i); rows.set(row, found * stride); bucket.push(found); buckets.set(hash, bucket); }
    index[i] = found;
  }
  const out = new THREE.BufferGeometry();
  for (const [name, a] of Object.entries(g.attributes)) {
    const data = new Float32Array(kept.length * a.itemSize);
    kept.forEach((from, to) => { for (let c = 0; c < a.itemSize; c++) data[to * a.itemSize + c] = a.array[from * a.itemSize + c]; });
    out.setAttribute(name, new THREE.BufferAttribute(data, a.itemSize));
  }
  out.setIndex(new THREE.BufferAttribute(kept.length < 65536 ? new Uint16Array(index) : index, 1));
  g.dispose();
  return out;
}

export class PartBuilder {
  parts = [];
  static count = 0;
  /** density: cuántas veces se repite la textura por metro. */
  constructor({ maxEdge = 0.14, density = 2.2, look = null } = {}) { this.maxEdge = maxEdge; this.density = density; this.look = look; } // look: color -> [otro color, textura]

  /** flat: caras planas (rocas, hojas). gloss y glow van de 0 a 1. */
  add(geometry, color, { pos = [0, 0, 0], rot = [0, 0, 0], scale = [1, 1, 1], flat = false, gloss = 0.15, glow = 0, key = null, skin = null, uv = null } = {}) {
    let g = geometry.index ? geometry.toNonIndexed() : geometry;
    const other = this.look?.get(color);
    if (other) { color = other[0]; skin ??= other[1]; }
    const layer = SKINS.indexOf(skin ?? SKIN_OF.get(color) ?? 'plain'), turn = (++PartBuilder.count * 0.618) % 1;
    if (uv) { const a = g.attributes.uv; for (let i = 0; i < a.count; i++) a.setXY(i, a.getX(i) * uv[0], a.getY(i) * uv[1]); } // uv: usa la envoltura propia de la pieza
    else projectSkin(g, this.density, turn);
    g.applyMatrix4(new THREE.Matrix4().compose(
      new THREE.Vector3(...pos), new THREE.Quaternion().setFromEuler(new THREE.Euler(...rot)), new THREE.Vector3(...scale)));
    if (flat) g.computeVertexNormals();
    g = tessellate(g, this.maxEdge * 1.4);
    const count = g.attributes.position.count;
    const c = new THREE.Color(color).multiplyScalar(0.93 + turn * 0.12); // ninguna pieza sale igual a la otra
    const tint = new Float32Array(count * 3), finish = new Float32Array(count * 2);
    for (let i = 0; i < count; i++) { c.toArray(tint, i * 3); finish[i * 2] = gloss; finish[i * 2 + 1] = glow; }
    g.setAttribute('tint', new THREE.BufferAttribute(tint, 3));
    g.setAttribute('finish', new THREE.BufferAttribute(finish, 2));
    const at = g.attributes.uv, coords = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) coords.set([at.getX(i), at.getY(i), layer], i * 3);
    g.setAttribute('skin', new THREE.BufferAttribute(coords, 3));
    g.deleteAttribute('uv');
    if (key !== null) g.setAttribute('keyId', new THREE.BufferAttribute(new Float32Array(count).fill(key), 1));
    this.parts.push(g);
    return this;
  }

  /** Caja de aristas vivas. Solo lo blando (almohadones, zapatillas) lleva bordes redondeados. */
  box(w, h, d, color, { bevel = 0, segments = 1, ...rest } = {}) {
    return this.add(bevel >= 0.02 ? new RoundedBoxGeometry(w, h, d, 1, bevel) : new THREE.BoxGeometry(w, h, d), color, rest);
  }

  cylinder(rTop, rBottom, h, color, { sides = 10, open = false, ...rest } = {}) {
    return this.add(new THREE.CylinderGeometry(rTop, rBottom, h, Math.min(sides, 12), 1, open), color, rest);
  }

  /** Barra cilíndrica entre dos puntos. */
  rod(from, to, radius, color, { sides = 6, ...rest } = {}) {
    const a = new THREE.Vector3(...from), b = new THREE.Vector3(...to);
    const dir = b.clone().sub(a);
    const g = new THREE.CylinderGeometry(radius, radius, dir.length(), sides);
    g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(UP, dir.normalize()));
    return this.add(g, color, { pos: a.add(b).multiplyScalar(0.5).toArray(), ...rest });
  }

  /** Cable o caño que pasa por una lista de puntos. */
  tube(points, radius, color, { steps = 16, sides = 4, tension = 0.5, ...rest } = {}) {
    const curve = new THREE.CatmullRomCurve3(points.map((p) => new THREE.Vector3(...p)), false, 'catmullrom', tension);
    return this.add(new THREE.TubeGeometry(curve, steps, radius, sides), color, rest);
  }

  /** Perfil [radio, altura] girado alrededor del eje Y: tazas, macetas, pantallas. */
  lathe(profile, color, { sides = 12, ...rest } = {}) {
    return this.add(new THREE.LatheGeometry(profile.map(([r, y]) => new THREE.Vector2(r, y)), Math.min(sides, 14)), color, rest);
  }

  /** Silueta simétrica (se pasa la mitad derecha) extruida con bisel; `smooth` la redondea. */
  extrude(half, depth, bevel, color, { holes = [], smooth = 0, ...rest } = {}) {
    const points = [...half, ...half.slice().reverse().map(([x, y]) => [-x, y])].map(([x, y]) => new THREE.Vector2(x, y));
    const outline = smooth ? new THREE.SplineCurve([...points, points[0]]).getPoints(points.length * smooth).slice(0, -1) : points;
    const shape = new THREE.Shape(outline);
    shape.holes = holes.map((h) => new THREE.Path(h.map(([x, y]) => new THREE.Vector2(x, y))));
    return this.add(new THREE.ExtrudeGeometry(shape, { depth, bevelEnabled: true, bevelSize: bevel, bevelThickness: bevel, bevelSegments: 1, curveSegments: 3 }), color, rest);
  }

  build(name, material = MATERIALS.solid) {
    const geometry = shareVertices(mergeGeometries(this.parts));
    this.parts.forEach((g) => g.dispose());
    if (material.isMeshBasicMaterial) geometry.setAttribute('color', geometry.attributes.tint);
    const mesh = new THREE.Mesh(geometry, material);
    mesh.name = name;
    if (!material.isMeshBasicMaterial) mesh.layers.enable(LAYER.occluder); // proyecta sombra
    return mesh;
  }
}

export const LAYER = { occluder: 1, sunOnly: 3 };

export function createGroup(name, ...children) {
  const group = new THREE.Group();
  group.name = name;
  if (children.length) group.add(...children);
  return group;
}

/** Deforma una geometría punto por punto y le recalcula las normales, sin costuras. */
export function sculpt(geometry, fn) {
  geometry.deleteAttribute('uv');
  geometry.deleteAttribute('normal');
  const g = mergeVertices(geometry, 1e-5), { position } = g.attributes, p = new THREE.Vector3();
  for (let i = 0; i < position.count; i++) { fn(p.fromBufferAttribute(position, i)); position.setXYZ(i, p.x, p.y, p.z); }
  g.computeVertexNormals();
  return g;
}
