/* El dibujo de un enlace: el color y el movimiento cuentan su estado. */

import * as THREE from 'three';
import { SCREEN_VERTEX } from '../engine/pass.js';
import { U } from '../engine/uniforms.js';

const LINK_STATE = { up: 0, standby: 1, cut: 2, converging: 3 };

export function createLinkMesh(path, backup) {
  const length = path.getLength();
  const g = new THREE.TubeGeometry(path, Math.max(8, Math.round(length * 26)), backup ? 0.0055 : 0.0075, 4);
  const uniforms = { uTime: U.uTime, uLength: { value: length }, uState: { value: 0 }, uFocus: { value: 0 } };
  const mesh = new THREE.Mesh(g, new THREE.ShaderMaterial({
    uniforms,
    vertexShader: SCREEN_VERTEX.replace('vec4(position.xy, 0.0, 1.0)', 'projectionMatrix * modelViewMatrix * vec4(position, 1.0)'),
    fragmentShader: `varying vec2 vUv; uniform float uTime, uLength, uState, uFocus;
      void main() {
        float d = vUv.x * uLength;
        vec3 green = vec3(0.24, 0.62, 0.12), red = vec3(0.72, 0.09, 0.05), gray = vec3(0.055, 0.06, 0.065);
        vec3 c;
        if (uState < 0.5) c = green * (0.14 + uFocus * 0.5) + vec3(0.03) + green * 1.5 * step(0.86, sin(d * 26.0 + uTime * 5.0));
        else if (uState < 1.5) c = step(0.5, fract(d * 16.0)) > 0.5 ? vec3(0.75, 0.78, 0.8) * (0.7 + uFocus) : gray;
        else if (uState < 2.5) c = abs(vUv.x - 0.5) * uLength < 0.06 ? gray : red * (1.0 + 0.8 * sin(uTime * 7.0));
        else c = mix(vec3(0.9, 0.62, 0.1), gray, step(0.5, fract(d * 16.0 - uTime * 3.0))) * 1.4;
        gl_FragColor = vec4(c, 1.0);
      }`
  }));
  return { mesh, path, length, uniforms, set state(v) { uniforms.uState.value = LINK_STATE[v]; }, set focus(v) { uniforms.uFocus.value = v ? 1 : 0; } };
}
