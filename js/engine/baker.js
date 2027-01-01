/* Luz precalculada en la GPU. Al cargar, la escena se mira desde unas cien
   direcciones y desde cada fuente de luz, y se anota qué recibe luz. */

import * as THREE from 'three';
import { UP } from './geometry.js';
import { createDepthTarget, createPass, renderDepth } from './pass.js';
import { lerp } from '../lib/math.js';

/** Direcciones repartidas de forma pareja sobre la esfera. */
function sphereDirections(count) {
  return Array.from({ length: count }, (_, i) => {
    const y = 1 - (2 * (i + 0.5)) / count, r = Math.sqrt(1 - y * y), a = i * 2.39996;
    return new THREE.Vector3(Math.cos(a) * r, y, Math.sin(a) * r);
  });
}

/** emitters: [{ channel, from, direction, fov, power, soft }]. Devuelve un proceso que avanza de a pasos. */
export function createBaker(renderer, scene, root, { bake, emitters = [], center, radius, directions = 72 }) {
  root.updateWorldMatrix(true, true);
  const meshes = [], surfaces = [];
  root.traverse((o) => {
    if (!o.isMesh) return;
    if (o.userData.surface) surfaces.push(o);
    else if (o.geometry.attributes.finish && !o.material.isMeshBasicMaterial && !o.material.defines?.SURFACE && !o.material.defines?.DYNAMIC) meshes.push(o);
  });

  // Todos los vértices en una textura: posición y normal en el mundo
  const total = meshes.reduce((n, m) => n + m.geometry.attributes.position.count, 0);
  const width = 256, height = Math.ceil(total / width);
  const positions = new Float32Array(width * height * 4), normals = new Float32Array(width * height * 4);
  const p = new THREE.Vector3(), normalMatrix = new THREE.Matrix3();
  let id = 0;
  for (const mesh of meshes) {
    const { position, normal } = mesh.geometry.attributes;
    const ids = new Float32Array(position.count);
    normalMatrix.getNormalMatrix(mesh.matrixWorld);
    for (let i = 0; i < position.count; i++, id++) {
      p.fromBufferAttribute(position, i).applyMatrix4(mesh.matrixWorld).toArray(positions, id * 4);
      p.fromBufferAttribute(normal, i).applyMatrix3(normalMatrix).normalize().toArray(normals, id * 4);
      ids[i] = id;
    }
    mesh.geometry.setAttribute('bakeId', new THREE.BufferAttribute(ids, 1));
  }
  const dataTexture = (data) => {
    const t = new THREE.DataTexture(data, width, height, THREE.RGBAFormat, THREE.FloatType);
    t.needsUpdate = true;
    return t;
  };
  const vertexLight = new THREE.WebGLRenderTarget(width, height, { type: THREE.HalfFloatType, depthBuffer: false, minFilter: THREE.NearestFilter, magFilter: THREE.NearestFilter });
  bake.value = vertexLight.texture;

  const depth = createDepthTarget(1024);
  const light = {
    uDepth: { value: depth.depthTexture }, uMatrix: { value: new THREE.Matrix4() }, uChannel: { value: new THREE.Vector4() },
    uFrom: { value: new THREE.Vector4() }, uAim: { value: new THREE.Vector3() }, uRange: { value: new THREE.Vector2() }, uSoft: { value: 0.02 }
  };
  const accumulate = (source) => /* glsl */`
    varying vec2 vUv;
    uniform sampler2D uDepth; uniform mat4 uMatrix;
    uniform vec4 uChannel, uFrom;   // uFrom.w: 0 = dirección, 1 = punto
    uniform vec3 uAim; uniform vec2 uRange; uniform float uSoft;
    ${source}
    void main() {
      vec3 p, n; readSample(p, n);
      vec3 q = p + n * 0.01;
      vec4 clip = uMatrix * vec4(q, 1.0);
      vec3 s = clip.xyz / clip.w * 0.5 + 0.5;
      bool inside = clip.w > 0.0 && s.x > 0.0 && s.x < 1.0 && s.y > 0.0 && s.y < 1.0 && s.z < 1.0;
      float d = texture2D(uDepth, s.xy).r, amount;
      if (uFrom.w < 0.5) {
        amount = max(dot(n, uFrom.xyz), 0.0);
        if (inside && s.z - d > 0.0012) amount = 0.0;
      } else {
        if (!inside) discard;
        vec3 L = uFrom.xyz - q; float len = length(L); L /= len;
        float near = uRange.x, far = uRange.y;
        float blocker = near * far / (far - d * (far - near)), own = near * far / (far - s.z * (far - near));
        amount = own - blocker > 0.012 ? 0.0 : max(dot(n, L), 0.0) * max(dot(-L, uAim), 0.0) / max(len * len, uSoft);
      }
      gl_FragColor = uChannel * amount;
    }`;
  const additive = { blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneFactor, blendSrcAlpha: THREE.OneFactor, blendDstAlpha: THREE.OneFactor };
  const vertexPass = createPass(renderer, accumulate(`
    uniform sampler2D uPositions, uNormals;
    void readSample(out vec3 p, out vec3 n) { p = texture2D(uPositions, vUv).xyz; n = texture2D(uNormals, vUv).xyz; }`),
  { ...light, uPositions: { value: dataTexture(positions) }, uNormals: { value: dataTexture(normals) } }, additive);
  const surfacePass = createPass(renderer, accumulate(`
    uniform vec3 uO, uA, uB, uN;
    void readSample(out vec3 p, out vec3 n) { p = uO + uA * vUv.x + uB * vUv.y; n = uN; }`),
  { ...light, uO: { value: null }, uA: { value: null }, uB: { value: null }, uN: { value: null } }, additive);

  // Desenfoque corto de los mapas de luz: borra el grano sin perder el contacto
  const soften = createPass(renderer, `
    varying vec2 vUv; uniform sampler2D uImage; uniform vec2 uStep;
    void main() { vec4 c = texture2D(uImage, vUv) * 0.227;
      c += (texture2D(uImage, vUv + uStep * 1.385) + texture2D(uImage, vUv - uStep * 1.385)) * 0.316;
      c += (texture2D(uImage, vUv + uStep * 3.231) + texture2D(uImage, vUv - uStep * 3.231)) * 0.0703;
      gl_FragColor = c; }`, { uImage: { value: null }, uStep: { value: new THREE.Vector2() } });
  function blurSurfaces() {
    for (const { userData: { surface: { lightmap: map } } } of surfaces) {
      const temp = map.clone();
      for (const spread of [0.6, 1]) {
        soften.uniforms.uImage.value = map.texture; soften.uniforms.uStep.value.set(spread / map.width, 0); soften.render(temp);
        soften.uniforms.uImage.value = temp.texture; soften.uniforms.uStep.value.set(0, spread / map.height); soften.render(map);
      }
      temp.dispose();
    }
  }

  const targets = [vertexLight, ...surfaces.map((s) => s.userData.surface.lightmap)];
  targets.forEach((t) => { renderer.setRenderTarget(t); renderer.setClearColor(0x000000, 0); renderer.clear(); });

  // Lista de pasadas: primero el cielo, después cada fuente
  const steps = [];
  const sky = new THREE.OrthographicCamera(-radius, radius, radius, -radius, 0.1, radius * 4);
  const list = sphereDirections(directions).filter((d) => d.y > -0.35);
  // Más luz desde arriba y desde el frente abierto del cuarto
  const strength = (d) => (d.y < 0 ? 0.35 : 0.75 + 0.35 * d.y) + 0.55 * Math.max(d.z, 0);
  const reference = (n) => list.reduce((sum, d) => sum + strength(d) * Math.max(d.dot(n), 0), 0);
  const scale = 1 / lerp(reference(UP), reference(new THREE.Vector3(0, 0, 1)), 0.5);
  for (const d of list) {
    steps.push(() => {
      sky.position.copy(center).addScaledVector(d, radius * 2);
      sky.up.set(Math.abs(d.y) > 0.95 ? 1 : 0, Math.abs(d.y) > 0.95 ? 0 : 1, 0);
      sky.lookAt(center);
      light.uFrom.value.set(d.x, d.y, d.z, 0);
      light.uChannel.value.set(strength(d) * scale, 0, 0, 0);
      return sky;
    });
  }
  const spot = new THREE.PerspectiveCamera(140, 1, 0.012, 6);
  const target = new THREE.Vector3();
  for (const { channel, from, direction, fov = 140, power, soft = 0.02 } of emitters) {
    steps.push(() => {
      spot.fov = fov;
      spot.updateProjectionMatrix();
      spot.position.copy(from);
      spot.up.set(Math.abs(direction.y) > 0.9 ? 1 : 0, Math.abs(direction.y) > 0.9 ? 0 : 1, 0);
      spot.lookAt(target.copy(from).add(direction));
      light.uFrom.value.set(from.x, from.y, from.z, 1);
      light.uAim.value.copy(direction);
      light.uSoft.value = soft;
      light.uRange.value.set(spot.near, spot.far);
      light.uChannel.value.set(0, 0, 0, 0).setComponent(channel, power);
      return spot;
    });
  }

  let done = 0;
  return {
    total,
    get progress() { return done / steps.length; },
    /** Avanza hasta gastar `budget` milisegundos. Devuelve true al terminar. */
    run(budget) {
      const { autoClear } = renderer;
      renderer.autoClear = false;
      const start = performance.now();
      while (done < steps.length && performance.now() - start < budget) {
        const camera = steps[done++]();
        renderDepth(renderer, scene, camera, depth);
        light.uMatrix.value.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse);
        vertexPass.render(vertexLight);
        for (const { userData: { surface } } of surfaces) {
          const u = surfacePass.uniforms;
          u.uO.value = surface.O; u.uA.value = surface.A; u.uB.value = surface.B; u.uN.value = surface.normal;
          surfacePass.render(surface.lightmap);
        }
      }
      const finished = done >= steps.length;
      if (finished) blurSurfaces();
      renderer.setRenderTarget(null);
      renderer.autoClear = autoClear;
      if (!finished) return false;
      depth.dispose();
      return true;
    }
  };
}
