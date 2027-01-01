/* De la página al cuarto: la página se desprende en cuadraditos y esos mismos arman la otra escena.
   Es una vista de stage.js sobre toda la pantalla. */

import * as THREE from 'three';
import { el } from '../lib/dom.js';
import { LEAVE, cutUp, gridFor, pairUp } from './pieces.js';

const FLIGHT = 0.95, END = 1.25 + FLIGHT + 0.1;

/** before y after: fotos de las dos escenas. door: lo que no cambia, en píxeles de la pantalla (o null). */
export function createRecompose(before, after, door) {
  const width = window.innerWidth, height = window.innerHeight, grid = gridFor(Math.min(36000, width * height / 20), width, height);
  const from = cutUp(before, grid), to = cutUp(after, grid), pair = pairUp(from, to), { count } = to;
  const start = new Float32Array(count * 2), tone = new Uint8Array(count * 3);
  for (let i = 0; i < count; i++) { start.set(from.at.subarray(pair[i] * 2, pair[i] * 2 + 2), i * 2); tone.set(from.tone.subarray(pair[i] * 3, pair[i] * 3 + 3), i * 3); }

  const still = door ? new THREE.Vector4(door.left / width, door.top / height, (door.left + door.width) / width, (door.top + door.height) / height) : new THREE.Vector4(2, 2, 2, 2);
  const texture = new THREE.CanvasTexture(after);
  texture.minFilter = texture.magFilter = THREE.NearestFilter; texture.generateMipmaps = false;
  const uniforms = {
    uT: { value: 0 }, uAfter: { value: texture }, uStill: { value: still }, uSize: { value: 3 }, uAspect: { value: width / height }, uCells: { value: new THREE.Vector2(grid.cols, grid.rows) },
    uHeart: { value: door ? new THREE.Vector2((still.x + still.z) / 2, (still.y + still.w) / 2) : new THREE.Vector2(0.5, 0.5) }
  };
  const common = `${LEAVE}\n uniform float uT; uniform vec4 uStill;\n bool isStill(vec2 uv) { return uv.x > uStill.x && uv.y > uStill.y && uv.x < uStill.z && uv.y < uStill.w; }`;
  const flat = { uniforms, transparent: true, depthTest: false, depthWrite: false };

  // Lo que queda detrás de los que ya salieron: la escena nueva, que se aclara a medida que llegan
  const back = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), new THREE.ShaderMaterial({
    ...flat,
    vertexShader: 'varying vec2 vAt; void main() { vAt = vec2(uv.x, 1.0 - uv.y); gl_Position = vec4(position.xy, 0.0, 1.0); }',
    fragmentShader: `${common} uniform sampler2D uAfter; varying vec2 vAt;
      void main() {
        vec3 next = texture(uAfter, vec2(vAt.x, 1.0 - vAt.y)).rgb;
        if (isStill(vAt)) { gl_FragColor = vec4(next, smoothstep(0.0, 0.9, uT)); return; } // la puerta solo cambia de luz
        float t = (uT - leave(vAt)) / ${FLIGHT};
        if (t < 0.0) discard;
        gl_FragColor = vec4(next * mix(0.55, 1.0, smoothstep(0.3, 1.0, t)), 1.0);
      }`
  }));
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.BufferAttribute(new Float32Array(count * 3), 3));
  geometry.setAttribute('start', new THREE.BufferAttribute(start, 2));
  geometry.setAttribute('goal', new THREE.BufferAttribute(to.at, 2));
  geometry.setAttribute('tone', new THREE.BufferAttribute(tone, 3, true));
  geometry.setAttribute('nextTone', new THREE.BufferAttribute(to.tone, 3, true));
  const pieces = new THREE.Points(geometry, new THREE.ShaderMaterial({
    ...flat,
    vertexShader: `${common} uniform float uSize; attribute vec2 start, goal; attribute vec3 tone, nextTone; varying vec3 vTone;
      void main() {
        float t = clamp((uT - leave(start)) / ${FLIGHT}, 0.0, 1.0), k = t * t * (3.0 - 2.0 * t), air = sin(k * 3.14159), own = hash(start * 91.0);
        // Una misma corriente los lleva a todos: los vecinos viajan juntos
        vec2 flow = vec2(sin(start.y * 9.0 + uT * 2.2) + sin(start.x * 5.0 - uT), cos(start.x * 8.0 * uAspect + uT * 1.8) - 0.5) * 0.045;
        vec2 away = normalize((start - uHeart) * vec2(uAspect, 1.0) + 0.0001) * 0.07;
        vec2 p = mix(start, goal, k) + (flow + away) * air * (0.35 + own * 1.1) / vec2(uAspect, 1.0);
        bool quiet = isStill(start) || isStill(goal) || t <= 0.0 || t >= 1.0;
        gl_Position = quiet ? vec4(3.0, 3.0, 0.0, 1.0) : vec4(p.x * 2.0 - 1.0, 1.0 - p.y * 2.0, 0.0, 1.0);
        gl_PointSize = ceil(uSize * (1.0 - air * 0.35 * own) + air * own * 1.5);
        vTone = mix(tone, nextTone, smoothstep(0.25, 0.9, k));
      }`,
    fragmentShader: 'varying vec3 vTone; void main() { gl_FragColor = vec4(vTone, 1.0); }'
  }));
  back.frustumCulled = pieces.frustumCulled = false;
  pieces.renderOrder = 1;

  const canvas = el('canvas', { class: 'recompose', 'aria-hidden': 'true' });
  canvas.style.width = `${width}px`; canvas.style.height = `${height}px`; // incluye lo que ocupa la barra de desplazamiento
  document.body.append(canvas);
  let finish;
  return {
    canvas, scene: new THREE.Scene().add(back, pieces), camera: new THREE.PerspectiveCamera(), block: 2,
    done: new Promise((resolve) => { finish = resolve; }),
    resize(w) { uniforms.uSize.value = Math.ceil(w / grid.cols) + 0.01; },
    update(dt) {
      uniforms.uT.value += dt * 1.45;
      if (uniforms.uT.value >= END) finish();
      return uniforms.uT.value < END;
    },
    dispose() { canvas.remove(); geometry.dispose(); back.geometry.dispose(); back.material.dispose(); pieces.material.dispose(); texture.dispose(); }
  };
}
