/* Aire del cuarto: polvo en el rayo de la ventana y sombras de contacto bajo los muebles. */

import * as THREE from 'three';
import { createGroup } from '../engine/geometry.js';
import { U } from '../engine/uniforms.js';
import { seededRandom } from '../lib/random.js';
import { LAYOUT, LIGHT } from './layout.js';

function createDust(count = 150) {
  const { z, y, width, height } = LAYOUT.window, rand = seededRandom(83), ray = new THREE.Vector3(...LIGHT.sunDirection).normalize().negate();
  const at = new Float32Array(count * 3), chance = new Float32Array(count);
  for (let i = 0; i < count; i++) {
    const far = rand() * 1.9; // cuánto entró por la ventana
    at.set([LAYOUT.room.left + 0.05 + ray.x * far, y + (rand() - 0.5) * height * 0.9 + ray.y * far, z + (rand() - 0.5) * width * 0.9 + ray.z * far], i * 3);
    chance[i] = rand();
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.BufferAttribute(at, 3));
  g.setAttribute('chance', new THREE.BufferAttribute(chance, 1));
  const dust = new THREE.Points(g, new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: { uTime: U.uTime, uSun: U.uSun },
    vertexShader: `attribute float chance; uniform float uTime; varying float vGlow;
      void main() {
        float t = uTime * 0.16 + chance * 40.0;
        vec4 eye = viewMatrix * vec4(position + vec3(sin(t), sin(t * 0.7 + chance * 9.0) * 0.8, cos(t * 0.9)) * 0.06, 1.0);
        vGlow = 0.05 + 0.14 * pow(0.5 + 0.5 * sin(t * 2.3), 3.0);
        gl_Position = projectionMatrix * eye;
        gl_PointSize = chance > 0.86 && eye.z > -1.6 ? 2.0 : 1.0;
      }`,
    fragmentShader: 'uniform vec3 uSun; varying float vGlow; void main() { gl_FragColor = vec4(uSun * vGlow, 1.0); }'
  }));
  dust.name = 'Dust';
  return dust;
}

/** rects: [x, z, ancho, profundidad, fuerza]. Se oscurece el piso justo donde algo se apoya. */
function createContactShadows(rects) {
  const corners = [[-1, -1], [-1, 1], [1, 1], [-1, -1], [1, 1], [1, -1]], SOFT = 0.1, at = [], box = [];
  for (const [x, z, w, d, force] of rects) for (const [sx, sz] of corners) {
    const hx = w / 2 + SOFT, hz = d / 2 + SOFT;
    at.push(x + sx * hx, 0.004, z + sz * hz);
    box.push(sx * hx, sz * hz, w / 2, d / 2, force);
  }
  const g = new THREE.BufferGeometry(), data = new THREE.InterleavedBuffer(new Float32Array(box), 5);
  g.setAttribute('position', new THREE.Float32BufferAttribute(at, 3));
  g.setAttribute('spot', new THREE.InterleavedBufferAttribute(data, 4, 0));
  g.setAttribute('force', new THREE.InterleavedBufferAttribute(data, 1, 4));
  const shadows = new THREE.Mesh(g, new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -1,
    vertexShader: 'attribute vec4 spot; attribute float force; varying vec4 vSpot; varying float vForce; void main() { vSpot = spot; vForce = force; gl_Position = projectionMatrix * viewMatrix * vec4(position, 1.0); }',
    fragmentShader: `varying vec4 vSpot; varying float vForce;
      void main() { float d = length(max(abs(vSpot.xy) - vSpot.zw, 0.0)) / ${SOFT.toFixed(2)}; gl_FragColor = vec4(0.0, 0.0, 0.0, vForce * pow(max(1.0 - d, 0.0), 1.8)); }`
  }));
  shadows.name = 'Contact_Shadows';
  return shadows;
}

export function createAtmosphere() {
  const { desk, cabinet, lamp } = LAYOUT, x = desk.width / 2 - 0.08, z = desk.depth / 2 - 0.08;
  return createGroup('Atmosphere', createDust(), createContactShadows([
    ...[-1, 1].flatMap((sx) => [-1, 1].map((sz) => [sx * x, desk.z + sz * z, 0.07, 0.07, 0.6])),
    [cabinet.x, cabinet.z, 0.36, 1.26, 0.55], [lamp.x, lamp.z, 0.2, 0.2, 0.5], [1.43, -0.12, 0.26, 0.26, 0.5]
  ]));
}
