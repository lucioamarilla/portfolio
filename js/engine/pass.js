/* Pasadas a pantalla completa y mapas de profundidad. */

import * as THREE from 'three';
import { LAYER } from './geometry.js';

export const SCREEN_VERTEX = 'varying vec2 vUv; void main() { vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }';

const screenTriangle = new THREE.BufferGeometry();

screenTriangle.setAttribute('position', new THREE.Float32BufferAttribute([-1, -1, 0, 3, -1, 0, -1, 3, 0], 3));

screenTriangle.setAttribute('uv', new THREE.Float32BufferAttribute([0, 0, 2, 0, 0, 2], 2));

/** Dibuja un shader sobre toda la pantalla o sobre una textura. */
export function createPass(renderer, fragmentShader, uniforms, options = {}) {
  const material = new THREE.ShaderMaterial({ vertexShader: SCREEN_VERTEX, fragmentShader, uniforms, depthTest: false, depthWrite: false, ...options });
  const mesh = new THREE.Mesh(screenTriangle, material);
  mesh.frustumCulled = false;
  const scene = new THREE.Scene().add(mesh), camera = new THREE.Camera();
  return { uniforms, render(target) { renderer.setRenderTarget(target); renderer.render(scene, camera); } };
}

export const depthMaterial = new THREE.MeshBasicMaterial({ colorWrite: false, side: THREE.DoubleSide });

/** Mapa de profundidad de los objetos de la capa `occluder`. */
export function renderDepth(renderer, scene, camera, target, extraLayer = null) {
  scene.overrideMaterial = depthMaterial;
  camera.layers.set(LAYER.occluder);
  if (extraLayer) camera.layers.enable(extraLayer);
  renderer.setRenderTarget(target);
  renderer.clear();
  renderer.render(scene, camera);
  scene.overrideMaterial = null;
}

export function createDepthTarget(size, compare = false) {
  const depthTexture = new THREE.DepthTexture(size, size, THREE.UnsignedIntType);
  if (compare) {
    depthTexture.compareFunction = THREE.LessEqualCompare;
    depthTexture.minFilter = depthTexture.magFilter = THREE.LinearFilter; // PCF por hardware
  }
  return new THREE.WebGLRenderTarget(size, size, { depthTexture, minFilter: THREE.NearestFilter, magFilter: THREE.NearestFilter });
}
