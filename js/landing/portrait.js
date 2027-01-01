/* Retrato de partículas. El archivo de puntos sale del personaje del cuarto,
   con tools/export.html:
   'PTS1', cantidad (uint32), posiciones (int16 x 3) y colores (uint8 x 3). */

import * as THREE from 'three';
import { LEAVE, cutUp, gridFor, pairUp } from './pieces.js';

export async function loadPoints(parts) {
  const loaded = await Promise.all(parts.map(async (url) => {
    const response = await fetch(url);
    if (!response.ok) throw new Error(`No se encontró ${url}`);
    return unpack(new Uint8Array(await response.arrayBuffer()));
  }));
  const count = loaded.reduce((n, part) => n + part.count, 0), positions = new Int16Array(count * 3), colors = new Uint8Array(count * 3);
  let at = 0;
  for (const part of loaded) { positions.set(part.positions, at * 3); colors.set(part.colors, at * 3); at += part.count; }
  return { count, positions, colors };
}

/** Cada canal viene como diferencias con el punto anterior: así se comprime a la mitad. Lo escribe tools/build.mjs. */
function unpack(bytes) {
  const count = bytes.length / 9, positions = new Int16Array(count * 3), colors = new Uint8Array(count * 3);
  for (let c = 0; c < 3; c++) {
    const low = c * 2 * count, tone = (6 + c) * count;
    for (let i = 0, place = 0, value = 0; i < count; i++) {
      const step = bytes[low + i] | bytes[low + count + i] << 8;
      place += step >>> 1 ^ -(step & 1);
      value = value + bytes[tone + i] & 255;
      positions[i * 3 + c] = place * 8; colors[i * 3 + c] = value;
    }
  }
  return { count, positions, colors };
}

const VERTEX = /* glsl */`
  ${LEAVE}
  attribute vec3 tone, sceneTone; attribute vec4 chance; attribute vec2 sceneAt;
  uniform float uBuild, uSize, uPush, uTime, uScene, uUnit, uCellSize; uniform vec2 uPointer, uWind; uniform vec4 uField, uFrame; // uField: centro y mitad de la pared visible
  varying vec3 vTone;
  void main() {
    vec3 home = (modelMatrix * vec4(position * 2.0, 1.0)).xyz;
    float t = uTime * 0.5, wait, flight;
    vec3 origin;
    if (uScene > 0.5) { // viene de la escena anterior: sale del píxel que era, en el fondo
      wait = leave(sceneAt); flight = 1.25 + chance.w * 0.35;
      origin = vec3(sceneAt * uFrame.xy - uFrame.zw, -1.2);
      origin.xy *= vec2(1.0, -1.0) * uUnit * ${(6.1 / 4.9).toFixed(4)};
    } else { // primera vez: polvo repartido por toda la pared
      wait = chance.w * 1.1 + (position.y + 0.5) * 0.5; flight = 1.5;
      origin = vec3(uField.xy + (chance.xy * 2.0 - 1.0) * uField.zw * 1.25, (chance.z - 0.5) * 2.2);
      origin.xy += vec2(sin(t + chance.z * 40.0 + origin.y * 2.0), cos(t * 0.9 + chance.w * 40.0 + origin.x * 2.0)) * 0.14;
    }
    float k = clamp((uBuild - wait) / flight, 0.0, 1.0);
    k = k * k * (3.0 - 2.0 * k);
    float air = sin(k * 3.14159);
    vec3 world = mix(origin, home, k);
    vec2 path = home.xy - origin.xy;
    if (uScene > 0.5) { // una misma corriente los lleva: los vecinos viajan juntos
      world.xy += (vec2(-path.y, path.x) * 0.28 + vec2(sin(origin.y * 3.0 + uBuild * 2.0), cos(origin.x * 3.0 + uBuild * 1.7)) * 0.16) * air * (0.6 + chance.z * 0.6);
    } else world.xy += vec2(-path.y, path.x) * air * (chance.z - 0.5) * 0.8;
    // Uno de cada diez nunca se queda quieto: se suelta, da una vuelta por el aire y regresa
    float trip = sin(fract(uTime * (0.025 + chance.x * 0.035) + chance.y) * 3.14159);
    trip *= trip * step(0.9, chance.w) * k;
    world.xy += normalize(home.xy + (chance.xz - 0.5) * 1.3 + 0.001) * trip * (0.2 + chance.z * chance.z * 1.7);
    world.xy += vec2(sin(t * 1.3 + chance.y * 30.0), cos(t * 1.1 + chance.x * 30.0)) * 0.12 * trip;
    // El cursor abre un hueco y arrastra consigo a los más livianos
    vec2 away = world.xy - uPointer; float d = length(away), f = uPush * k * 0.5 * exp(-d * d * 42.0);
    world.xy += (away / max(d, 0.02) * 0.2 + (chance.xy - 0.5) * 0.22) * f;
    world.xy += uWind * uPush * k * exp(-d * d * 7.0) * chance.z * chance.z;
    world.z += f * (0.15 + chance.z * 0.55);
    vec4 eye = viewMatrix * vec4(world, 1.0);
    gl_Position = projectionMatrix * eye;
    float own = uSize * (0.8 + min(chance.w, 0.9) * 0.5) * (1.0 - trip * 0.4) / -eye.z;
    float size = uScene > 0.5 ? mix(uCellSize, own, smoothstep(0.0, 0.7, k)) : own * mix(0.45, 1.0, k);
    gl_PointSize = max(1.0, floor(size + 0.5)) * (uScene > 0.5 ? step(wait, uBuild) : step(chance.w * 0.35, uBuild));
    vTone = uScene > 0.5 ? mix(sceneTone, tone, smoothstep(0.3, 0.95, k)) : tone;
  }`;
const FRAGMENT = /* glsl */`
  varying vec3 vTone;
  float bayer(vec2 p) {
    ivec2 i = ivec2(p) & 3; int k = i.x + i.y * 4;
    int m[16] = int[16](0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5);
    return (float(m[k]) + 0.5) / 16.0 - 0.5;
  }
  void main() { gl_FragColor = vec4(floor((vTone + bayer(gl_FragCoord.xy) / 32.0) * 32.0 + 0.5) / 32.0, 1.0); }`;

/** Lo que todavía no se desprendió de la escena anterior, tal cual se veía. */
const SCENE_FRAGMENT = /* glsl */`
  ${LEAVE}
  uniform sampler2D uShot; uniform float uBuild; uniform vec2 uCover;
  varying vec2 vAt;
  void main() {
    vec2 at = vAt * uCover;
    if (at.x > 1.0 || at.y > 1.0 || uBuild >= leave(at)) discard;
    gl_FragColor = vec4(texture(uShot, vec2(at.x, 1.0 - at.y)).rgb, 1.0);
  }`;

/** canvas: toda la entrada de la página. spot: el lugar donde va la cara. */
export function createPortraitView({ canvas, spot }, points, calm) {
  const { count } = points;
  let busy = 1;
  const geometry = new THREE.BufferGeometry(), chance = new Float32Array(count * 4).map(() => Math.random());
  geometry.setAttribute('position', new THREE.BufferAttribute(points.positions.subarray(0, count * 3), 3, true));
  geometry.setAttribute('tone', new THREE.BufferAttribute(points.colors.subarray(0, count * 3), 3, true));
  geometry.setAttribute('chance', new THREE.BufferAttribute(chance, 4));
  geometry.setAttribute('sceneAt', new THREE.BufferAttribute(new Float32Array(count * 2), 2));
  geometry.setAttribute('sceneTone', new THREE.BufferAttribute(new Uint8Array(count * 3), 3, true));
  const fromScene = { // ver pieces.js
    uScene: { value: 0 }, uUnit: { value: 1 }, uCellSize: { value: 3 }, uFrame: { value: new THREE.Vector4() }, uCover: { value: new THREE.Vector2(1, 1) },
    uShot: { value: null }, uHeart: { value: new THREE.Vector2(0.5, 0.5) }, uCells: { value: new THREE.Vector2(1, 1) }, uAspect: { value: 1 }
  };
  const uniforms = { ...fromScene, uBuild: { value: 0 }, uSize: { value: 6 }, uPush: { value: 0 }, uTime: { value: 0 }, uPointer: { value: new THREE.Vector2(9, 9) }, uWind: { value: new THREE.Vector2() }, uField: { value: new THREE.Vector4(0, 0, 1, 1) } };
  const cloud = new THREE.Points(geometry, new THREE.ShaderMaterial({ vertexShader: VERTEX, fragmentShader: FRAGMENT, uniforms }));
  cloud.frustumCulled = false;
  const rest = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), new THREE.ShaderMaterial({
    uniforms, fragmentShader: SCENE_FRAGMENT, depthTest: false, depthWrite: false,
    vertexShader: 'varying vec2 vAt; void main() { vAt = vec2(uv.x, 1.0 - uv.y); gl_Position = vec4(position.xy, 0.0, 1.0); }'
  }));
  rest.frustumCulled = rest.visible = false;
  rest.renderOrder = -1; // detrás de los puntos
  const scene = new THREE.Scene().add(rest, cloud), camera = new THREE.PerspectiveCamera(26, 1, 0.1, 20), frame = { x: 0, y: 0, scale: 1 };
  camera.position.z = 4.9;
  const { uBuild, uPush, uPointer, uWind, uTime } = uniforms, goal = { x: 0, y: 0, push: 0, yaw: 0, pitch: 0 };

  const view = {
    canvas, scene, camera, block: 2,
    resize(w, h) {
      const whole = canvas.getBoundingClientRect(), box = spot.getBoundingClientRect(), block = whole.height / h;
      // La cara entra siempre completa en su lugar; lo demás es pared libre
      frame.scale = 2 * Math.max(1.04, 0.98 / (box.width / box.height)) / box.height; // unidades por píxel de la página
      frame.x = box.left - whole.left + box.width / 2;
      frame.y = box.top - whole.top + box.height / 2;
      const { x, y, scale } = frame;
      camera.fov = 2 * THREE.MathUtils.radToDeg(Math.atan(whole.height * scale / 2 / camera.position.z));
      camera.setViewOffset(whole.width, whole.height, whole.width / 2 - x, whole.height / 2 - y, whole.width, whole.height);
      uniforms.uField.value.set((whole.width / 2 - x) * scale, (y - whole.height / 2) * scale, whole.width * scale / 2, whole.height * scale / 2);
      uniforms.uSize.value = box.height / block / 148 * camera.position.z * Math.sqrt(24000 / count) * Math.min(1, box.width / box.height / 0.9);
    },
    restart() { uBuild.value = calm.matches ? 9 : 0; uniforms.uScene.value = 0; rest.visible = false; },
    /** Arranca desde la foto de lo que se veía: cada punto de la cara fue un pedazo de esa imagen. */
    startFrom(photo) {
      const whole = canvas.getBoundingClientRect(), W = window.innerWidth, H = window.innerHeight, grid = gridFor(count, W, H), pieces = cutUp(photo, grid);
      this.resize(Math.round(whole.width / 2), Math.round(whole.height / 2)); // la cara ya ocupa su lugar
      const homes = { count, at: new Float32Array(count * 2), tone: points.colors };
      for (let i = 0; i < count; i++) { homes.at[i * 2] = points.positions[i * 3]; homes.at[i * 2 + 1] = -points.positions[i * 3 + 1]; }
      const pair = pairUp(pieces, homes), { sceneAt, sceneTone } = geometry.attributes;
      for (let i = 0; i < count; i++) for (const [target, source, n] of [[sceneAt.array, pieces.at, 2], [sceneTone.array, pieces.tone, 3]]) for (let c = 0; c < n; c++) target[i * n + c] = source[pair[i] * n + c];
      sceneAt.needsUpdate = sceneTone.needsUpdate = true;
      uniforms.uShot.value?.dispose();
      const shot = uniforms.uShot.value = new THREE.CanvasTexture(photo);
      shot.minFilter = shot.magFilter = THREE.NearestFilter; shot.generateMipmaps = false;
      uniforms.uScene.value = 1; uniforms.uUnit.value = frame.scale; uniforms.uCellSize.value = Math.ceil(W / grid.cols / 2) + 0.01;
      uniforms.uFrame.value.set(W, H, frame.x, frame.y); uniforms.uCover.value.set(whole.width / W, whole.height / H);
      uniforms.uHeart.value.set(frame.x / W, frame.y / H); uniforms.uCells.value.set(grid.cols, grid.rows); uniforms.uAspect.value = W / H;
      uBuild.value = 0; goal.push = uPush.value = 0; goal.yaw = goal.pitch = 0;
      cloud.rotation.set(0, 0, 0);
      rest.visible = true;
    },
    /** Cuánto falta, en segundos, para que se haya ido el último pedazo y para que la cara esté armada. */
    timing: { clear: 1.25 / 1.15, whole: 2.9 / 1.15 },
    /** Con el retrato armado y sin cursor, los puntos sueltos van tan lento que alcanza con la mitad de los cuadros. */
    get slow() { return busy <= 0; },
    update(dt) {
      const ease = 1 - Math.exp(-7 * dt);
      uBuild.value = Math.min(9, uBuild.value + dt * 1.15);
      if (rest.visible && uBuild.value > 1.3) { rest.visible = false; uniforms.uShot.value.dispose(); uniforms.uShot.value = null; }
      if (!calm.matches) uTime.value += dt;
      uWind.value.set(goal.x - uPointer.value.x, goal.y - uPointer.value.y).clampLength(0, 0.5);
      uPointer.value.addScaledVector(uWind.value, Math.min(1, ease * 1.6));
      uPush.value += (goal.push - uPush.value) * ease;
      cloud.rotation.y += (goal.yaw - cloud.rotation.y) * ease * 0.5;
      cloud.rotation.x += (goal.pitch - cloud.rotation.x) * ease * 0.5;
      busy = uBuild.value < 3.4 || uPush.value > 0.02 || uWind.value.length() > 0.01 || Math.abs(goal.yaw - cloud.rotation.y) + Math.abs(goal.pitch - cloud.rotation.x) > 0.004 ? 0.3 : busy - dt;
      return !calm.matches; // siempre hay puntos en el aire; fuera de la pantalla se apaga solo
    }
  };
  view.restart();

  if (!calm.matches) {
    window.addEventListener('pointermove', (event) => {
      const box = canvas.getBoundingClientRect(), x = (event.clientX - box.left - frame.x) * frame.scale, y = (frame.y - event.clientY + box.top) * frame.scale;
      const inside = event.clientY < box.bottom;
      if (goal.push === 0) uPointer.value.set(x, y);
      Object.assign(goal, { x, y, push: inside ? 1 : 0, yaw: THREE.MathUtils.clamp(x, -2, 1.4) * 0.22, pitch: THREE.MathUtils.clamp(-y, -1, 1) * 0.1 });
    }, { passive: true });
    for (const type of ['pointerup', 'pointercancel']) window.addEventListener(type, (event) => { if (event.pointerType === 'touch') goal.push = 0; });
    document.documentElement.addEventListener('pointerleave', () => { goal.push = 0; });
  }
  return view;
}

/** Sin WebGL: los mismos puntos, quietos, del más lejano al más cercano. */
export function drawFlatPortrait({ canvas, spot }, { count, positions, colors }) {
  const whole = canvas.getBoundingClientRect(), box = spot.getBoundingClientRect(), ctx = canvas.getContext('2d');
  canvas.width = Math.round(whole.width / 2); canvas.height = Math.round(whole.height / 2);
  const w = box.width / 2, h = box.height / 2, x = (box.left - whole.left + w) / 2, y = (box.top - whole.top + h) / 2;
  const scale = Math.min(h / 2.08, w / 1.96) / 16384, dot = Math.max(1, Math.round(h / 130));
  const order = Uint32Array.from({ length: count }, (_, i) => i).sort((a, b) => positions[a * 3 + 2] - positions[b * 3 + 2]);
  for (const i of order) {
    ctx.fillStyle = `rgb(${colors[i * 3]},${colors[i * 3 + 1]},${colors[i * 3 + 2]})`;
    ctx.fillRect(Math.round(x + positions[i * 3] * scale), Math.round(y - positions[i * 3 + 1] * scale), dot, dot);
  }
}
