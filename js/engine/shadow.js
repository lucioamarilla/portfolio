/* Sombra del sol, la única luz en tiempo real. */

import * as THREE from 'three';
import { LAYER } from './geometry.js';
import { createDepthTarget, renderDepth } from './pass.js';
import { U } from './uniforms.js';

/** Sombra del sol: se recalcula solo si se mueve un mueble o la puerta, y a lo sumo un cuadro de cada tres. */
export function createSunShadow(renderer, scene) {
  const target = createDepthTarget(2048, true);
  U.uShadow.value = target.depthTexture;
  const camera = new THREE.OrthographicCamera(-2.9, 2.9, 2.6, -2.6, 0.5, 13);
  const toUv = new THREE.Matrix4().set(0.5, 0, 0, 0.5, 0, 0.5, 0, 0.5, 0, 0, 0.5, 0.5, 0, 0, 0, 1);
  return {
    dirty: true, turn: 0,
    aim(center, size = 2.9) {
      Object.assign(camera, { left: -size, right: size, top: size * 0.9, bottom: -size * 0.9 });
      camera.updateProjectionMatrix();
      camera.position.copy(center).addScaledVector(U.uSunDir.value, 6);
      camera.lookAt(center);
      camera.updateMatrixWorld();
      U.uShadowMatrix.value.multiplyMatrices(toUv, camera.projectionMatrix).multiply(camera.matrixWorldInverse);
      this.dirty = true; this.turn = 0;
    },
    update() {
      if (!this.dirty || this.turn++ % 3) return;
      this.dirty = false;
      renderDepth(renderer, scene, camera, target, LAYER.sunOnly);
    }
  };
}
