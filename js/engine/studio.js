/* Luz de estudio para mostrar piezas sueltas, sin cuarto ni luz precalculada.
   Lee los mismos atributos que arma PartBuilder: tint, skin y finish. */

import * as THREE from 'three';
import { U } from './uniforms.js';

export function createStudioMaterial() {
  return new THREE.ShaderMaterial({
    uniforms: { uSkins: U.uSkins },
    vertexShader: /* glsl */`
      attribute vec3 tint, skin; attribute vec2 finish;
      varying vec3 vTint, vSkin, vN, vView; varying vec2 vFinish; varying float vUp;
      void main() {
        vec4 eye = modelViewMatrix * vec4(position, 1.0);
        vTint = tint; vSkin = skin; vFinish = finish; vUp = position.y;
        vN = normalize(normalMatrix * normal); vView = -eye.xyz;
        gl_Position = projectionMatrix * eye;
      }`,
    fragmentShader: /* glsl */`
      precision highp sampler2DArray;
      uniform sampler2DArray uSkins;
      varying vec3 vTint, vSkin, vN, vView; varying vec2 vFinish; varying float vUp;
      float bayer(vec2 p) {
        ivec2 i = ivec2(p) & 3; int k = i.x + i.y * 4;
        int m[16] = int[16](0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5);
        return (float(m[k]) + 0.5) / 16.0 - 0.5;
      }
      void main() {
        vec3 n = normalize(vN), view = normalize(vView);
        vec3 albedo = vTint * texture(uSkins, vSkin).rgb * 2.0;
        // Foco cálido arriba a la izquierda, rebote verde de la pared y contraluz
        float key = max(dot(n, normalize(vec3(-0.55, 0.75, 0.6))), 0.0), back = max(dot(n, normalize(vec3(0.8, 0.25, -0.5))), 0.0);
        vec3 light = vec3(0.20, 0.23, 0.23) + vec3(0.10, 0.16, 0.11) * (0.5 - 0.5 * n.y) + vec3(1.75, 1.45, 1.05) * key + vec3(0.35, 0.5, 0.55) * back;
        light *= 0.7 + 0.3 * smoothstep(0.0, 0.3, vUp);
        vec3 c = albedo * light;
        if (vFinish.x > 0.5) c += vec3(1.0, 0.9, 0.7) * (vFinish.x - 0.4) * pow(max(dot(n, normalize(view + normalize(vec3(-0.55, 0.75, 0.6)))), 0.0), 24.0) * 0.6;
        c += vTint * vFinish.y;
        c = mix(c * 12.92, 1.055 * pow(max(c, vec3(0.0)), vec3(1.0 / 2.4)) - 0.055, step(0.0031308, c));
        gl_FragColor = vec4(floor((c + bayer(gl_FragCoord.xy) / 32.0) * 32.0 + 0.5) / 32.0, 1.0);
      }`
  });
}
