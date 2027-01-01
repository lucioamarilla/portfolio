/* Valores que comparten todos los materiales: luces, sombra y bruma. */

import * as THREE from 'three';

export const U = {
  uTime: { value: 0 },
  uSky: { value: new THREE.Color() }, uFill: { value: new THREE.Color() }, uSun: { value: new THREE.Color() },
  uLamp: { value: new THREE.Color() }, uScreen: { value: new THREE.Color() }, uPC: { value: new THREE.Color() },
  uSunDir: { value: new THREE.Vector3(0, 1, 0) },
  uFog: { value: new THREE.Vector4(0, 0, 0, 0) }, uBoost: { value: 0 }, uSkins: { value: null },
  uShadow: { value: null }, uShadowMatrix: { value: new THREE.Matrix4() },
  uShadowTune: { value: new THREE.Vector3(0.012, 0.0032, 0.0012) }, // separación, suavidad y margen de la sombra
  // De dónde vienen el sol, la lámpara y los monitores: los ubica cada escena
  uLampAt: { value: new THREE.Vector3() }, uScreenAt: { value: new THREE.Vector3() }
};

export const bakeUniform = { value: null }; // luz horneada del cuarto, una muestra por vértice
