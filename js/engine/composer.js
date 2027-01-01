/* Imagen final: resplandor, color de 16 bits con trama y salida a pantalla. */

import * as THREE from 'three';
import { createPass } from './pass.js';

/** Cuatro o cinco pasadas chicas: la escena, un resplandor a un cuarto de tamaño y la salida.
    El lienzo mide lo mismo que la imagen; el navegador lo agranda con píxeles parejos. */
export function createComposer(renderer, scene) {
  const hdr = { type: THREE.UnsignedInt101111Type, format: THREE.RGBFormat, internalFormat: 'R11F_G11F_B10F' }; // la mitad de memoria que 16 bits por canal
  const main = new THREE.WebGLRenderTarget(4, 4, { ...hdr, minFilter: THREE.LinearFilter });
  const glow = [0, 1].map(() => new THREE.WebGLRenderTarget(4, 4, { ...hdr, depthBuffer: false }));

  const bright = createPass(renderer, `
    varying vec2 vUv; uniform sampler2D uImage; uniform vec2 uTexel;
    vec3 pick(vec2 o) { vec3 c = min(texture2D(uImage, vUv + o * uTexel).rgb, vec3(6.0)); return c * smoothstep(0.95, 1.6, max(c.r, max(c.g, c.b))); }
    void main() { gl_FragColor = vec4((pick(vec2(-1.0)) + pick(vec2(1.0)) + pick(vec2(-1.0, 1.0)) + pick(vec2(1.0, -1.0))) * 0.25, 1.0); }`,
  { uImage: { value: main.texture }, uTexel: { value: new THREE.Vector2() } });
  const blur = createPass(renderer, `
    varying vec2 vUv; uniform sampler2D uImage; uniform vec2 uStep;
    void main() {
      vec3 c = texture2D(uImage, vUv).rgb * 0.227;
      c += (texture2D(uImage, vUv + uStep * 1.385).rgb + texture2D(uImage, vUv - uStep * 1.385).rgb) * 0.316;
      c += (texture2D(uImage, vUv + uStep * 3.231).rgb + texture2D(uImage, vUv - uStep * 3.231).rgb) * 0.0703;
      gl_FragColor = vec4(c, 1.0);
    }`, { uImage: { value: null }, uStep: { value: new THREE.Vector2() } });
  const final = createPass(renderer, `
    varying vec2 vUv;
    uniform sampler2D uImage, uGlow; uniform float uBloom, uFade;
    float bayer(vec2 p) { // trama de 4 x 4 para pasar a 16 bits de color
      ivec2 i = ivec2(p) & 3; int k = i.x + i.y * 4;
      int m[16] = int[16](0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5);
      return (float(m[k]) + 0.5) / 16.0 - 0.5;
    }
    void main() {
      vec3 c = texture2D(uImage, vUv).rgb;
      if (uBloom > 0.0) c += texture2D(uGlow, vUv).rgb * 0.45;
      float peak = max(c.r, max(c.g, c.b));
      if (peak > 0.72) { float t = 0.72 + 0.28 * (1.0 - exp(-(peak - 0.72) / 0.42)); c = mix(c * t / peak, vec3(t), clamp((peak - 1.0) * 0.16, 0.0, 0.5)); }
      c = mix(vec3(dot(c, vec3(0.3, 0.59, 0.11))), c, 0.9) * uFade;
      c = mix(c * 12.92, 1.055 * pow(max(c, vec3(0.0)), vec3(1.0 / 2.4)) - 0.055, step(0.0031308, c));
      gl_FragColor = vec4(floor((c + bayer(gl_FragCoord.xy) / 40.0) * 40.0 + 0.5) / 40.0, 1.0);
    }`,
  { uImage: { value: main.texture }, uGlow: { value: glow[0].texture }, uBloom: { value: 1 }, uFade: { value: 1 } });

  return {
    final, bloom: true, background: new THREE.Color(),
    setSize(width, height) {
      renderer.setPixelRatio(1);
      renderer.setSize(width, height, false);
      main.setSize(width, height);
      glow.forEach((t) => t.setSize(Math.max(8, width >> 2), Math.max(8, height >> 2)));
      bright.uniforms.uTexel.value.set(1 / width, 1 / height);
    },
    render(camera) {
      renderer.setRenderTarget(main);
      renderer.setClearColor(this.background, 1);
      renderer.clear();
      renderer.render(scene, camera);
      final.uniforms.uBloom.value = this.bloom ? 1 : 0;
      if (this.bloom) {
        bright.render(glow[0]);
        blur.uniforms.uImage.value = glow[0].texture; blur.uniforms.uStep.value.set(1.4 / glow[0].width, 0); blur.render(glow[1]);
        blur.uniforms.uImage.value = glow[1].texture; blur.uniforms.uStep.value.set(0, 1.4 / glow[0].height); blur.render(glow[0]);
      }
      final.render(null);
    }
  };
}
