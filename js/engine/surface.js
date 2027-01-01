/* Superficies planas con su propio mapa de luz, y láminas que las usan. */

import * as THREE from 'three';
import { LAYER } from './geometry.js';
import { FRAGMENT, VERTEX } from './material.js';
import { U } from './uniforms.js';

export function createCanvasTexture(width, height, draw) {
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  draw(canvas.getContext('2d'));
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 2;
  return texture;
}

/** Superficie grande y plana (piso, paredes, tapa del escritorio) con su propio mapa de luz.
    origin: esquina en el mundo. u y v: lados. */
export function createSurface(name, { origin, u, v, size = 512, texture, color = 0xffffff, gloss = 0.1, holes = [] }) {
  const O = new THREE.Vector3(...origin), A = new THREE.Vector3(...u), B = new THREE.Vector3(...v);
  const normal = A.clone().cross(B).normalize();
  const W = A.length(), H = B.length();
  const shape = new THREE.Shape([[0, 0], [W, 0], [W, H], [0, H]].map((p) => new THREE.Vector2(...p)));
  shape.holes = holes.map((h) => new THREE.Path(h.map((p) => new THREE.Vector2(...p))));
  const g = new THREE.ShapeGeometry(shape);
  const { position } = g.attributes;
  const a = A.clone().normalize(), b = B.clone().normalize(), p = new THREE.Vector3();
  const uv = new Float32Array(position.count * 2);
  for (let i = 0; i < position.count; i++) {
    const x = position.getX(i), y = position.getY(i);
    uv.set([x / W, y / H], i * 2);
    p.copy(O).addScaledVector(a, x).addScaledVector(b, y);
    position.setXYZ(i, p.x, p.y, p.z);
    g.attributes.normal.setXYZ(i, normal.x, normal.y, normal.z);
  }
  g.setAttribute('uv', new THREE.BufferAttribute(uv, 2));
  addFinish(g, color, gloss);
  size = Math.round(size / 4); // luz pintada sobre la textura, con pocos puntos
  const lightmap = new THREE.WebGLRenderTarget(size, Math.max(32, Math.round(size * H / W)), { type: THREE.HalfFloatType, depthBuffer: false });
  const mesh = new THREE.Mesh(g, createSurfaceMaterial({ O, A, B }, lightmap.texture, texture));
  mesh.name = name;
  mesh.layers.enable(LAYER.occluder);
  mesh.userData.surface = { O, A, B, normal, lightmap };
  mesh.renderOrder = 1; // después de los objetos: lo que ellos tapan no se calcula
  return mesh;
}

export function addFinish(g, color, gloss) {
  const count = g.attributes.position.count, c = new THREE.Color(color);
  const tint = new Float32Array(count * 3), finish = new Float32Array(count * 2);
  for (let i = 0; i < count; i++) { c.toArray(tint, i * 3); finish[i * 2] = gloss; }
  g.setAttribute('tint', new THREE.BufferAttribute(tint, 3));
  g.setAttribute('finish', new THREE.BufferAttribute(finish, 2));
  g.setAttribute('skin', new THREE.BufferAttribute(new Float32Array(count * 3), 3));
  return g;
}

const whiteTexture = new THREE.DataTexture(new Uint8Array([255, 255, 255, 255]), 1, 1);

whiteTexture.needsUpdate = true;

/** Material de superficie: ubica cada punto en el mapa de luz por su posición en el mundo. */
export function createSurfaceMaterial({ O, A, B }, lightmap, texture = whiteTexture) {
  const a = A.clone().divideScalar(A.lengthSq()), b = B.clone().divideScalar(B.lengthSq());
  const plane = new THREE.Matrix3().set(a.x, a.y, a.z, b.x, b.y, b.z, 0, 0, 0);
  const material = new THREE.ShaderMaterial({
    vertexShader: VERTEX, fragmentShader: FRAGMENT, defines: { SURFACE: 1 },
    uniforms: { ...U, uMap: { value: texture }, uLightmap: { value: lightmap }, uPlane: { value: plane }, uLightOffset: { value: new THREE.Vector2(O.dot(a), O.dot(b)) } }
  });
  return material;
}

/** Lámina plana que usa el mapa de luz de la pared donde está colgada. */
export function createWallArt(name, w, h, surface, texture, z) {
  const { O, A, B, lightmap } = surface.userData.surface;
  const mesh = new THREE.Mesh(addFinish(new THREE.PlaneGeometry(w, h), 0xffffff, 0.08), createSurfaceMaterial({ O, A, B }, lightmap.texture, texture));
  mesh.position.z = z;
  mesh.name = name;
  return mesh;
}
