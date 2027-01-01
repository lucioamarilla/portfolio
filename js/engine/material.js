/* Material único de la escena. */

import * as THREE from 'three';
import { U, bakeUniform } from './uniforms.js';

export const VERTEX = /* glsl */`
  attribute vec3 tint, skin;        // skin = coordenadas de la textura y número de capa
  attribute vec2 finish;            // x = brillo especular, y = emisión propia
  varying vec3 vTint, vNormalW, vWorld, vSkin;
  varying vec2 vFinish;
  #ifdef SURFACE
    varying vec2 vMapUv;
    uniform mat3 uPlane;            // mundo -> uv del mapa de luz
    uniform vec2 uLightOffset;
    varying vec2 vLightUv;
  #elif defined(DYNAMIC)
    // Lo que se mueve toma la luz del punto del piso en el que está parado
    uniform mat3 uPlane; uniform vec2 uLightOffset; uniform vec3 uAnchor;
    uniform sampler2D uFloorLight;
    varying vec4 vBake;
  #else
    attribute float bakeId;
    uniform sampler2D uBake;
    varying vec4 vBake;
  #endif
  #ifdef KEYS
    attribute float keyId;
    uniform float uPress[KEYS];
  #endif
  #ifdef SWAY
    uniform float uTime;
  #endif
  void main() {
    vec3 p = position;
    #ifdef KEYS
      p.y -= uPress[int(keyId)] * 0.0045;
    #endif
    vec4 world = modelMatrix * vec4(p, 1.0);
    #ifdef SWAY
      float amount = finish.x;      // en las hojas, finish.x dice cuánto se mueven
      world.x += sin(uTime * 1.1 + world.z * 6.0 + world.y * 3.0) * 0.012 * amount;
      world.z += cos(uTime * 0.9 + world.x * 7.0) * 0.008 * amount;
    #endif
    vWorld = world.xyz;
    vNormalW = normalize(mat3(modelMatrix) * normal);
    vTint = tint;
    vSkin = skin;
    vFinish = finish;
    #ifdef SURFACE
      vMapUv = uv;
      vLightUv = (uPlane * world.xyz).xy - uLightOffset;
    #elif defined(DYNAMIC)
      vBake = texture2D(uFloorLight, (uPlane * uAnchor).xy - uLightOffset);
    #else
      int id = int(bakeId + 0.5);
      vBake = texelFetch(uBake, ivec2(id % 256, id / 256), 0);
    #endif
    gl_Position = projectionMatrix * viewMatrix * world;
  }`;

export const FRAGMENT = /* glsl */`
  precision highp sampler2DShadow;
  precision highp sampler2DArray;
  uniform vec3 uSky, uFill, uSun, uLamp, uScreen, uPC, uSunDir;
  uniform vec3 uShadowTune, uLampAt, uScreenAt;
  uniform vec4 uFog;                // color y densidad
  uniform float uBoost;             // aclara lo que se puede usar
  uniform sampler2DShadow uShadow;
  uniform sampler2DArray uSkins;
  uniform mat4 uShadowMatrix;
  varying vec3 vTint, vNormalW, vWorld, vSkin;
  varying vec2 vFinish;
  #ifdef SURFACE
    varying vec2 vMapUv, vLightUv;
    uniform sampler2D uMap, uLightmap;
  #else
    varying vec4 vBake;
  #endif

  float sunlight(vec3 n) {
    vec3 s = (uShadowMatrix * vec4(vWorld + n * uShadowTune.x, 1.0)).xyz;
    if (s.x < 0.0 || s.x > 1.0 || s.y < 0.0 || s.y > 1.0) return 1.0;
    return texture(uShadow, vec3(s.xy, s.z - uShadowTune.z)); // el filtro de la placa ya suaviza el borde
  }

  void main() {
    vec3 n = normalize(vNormalW), view = normalize(cameraPosition - vWorld);
    #ifdef DOUBLE
      if (dot(n, view) < 0.0) n = -n;
    #endif
    vec3 albedo = vTint;
    #ifdef SURFACE
      vec4 map = texture2D(uMap, vMapUv);
      albedo *= map.rgb;
      vec4 baked = texture2D(uLightmap, vLightUv);
    #else
      vec4 skin = texture(uSkins, vSkin);
      #ifdef CUTOUT
        if (skin.a < 0.4) discard;
        skin.rgb /= skin.a;
      #endif
      albedo *= skin.rgb * 2.0;     // en las capas, el gris medio deja el color como está
      vec4 baked = vBake;
    #endif
    #ifdef DYNAMIC
      baked.x = max(baked.x, 0.45) * (0.82 + 0.3 * n.y);
      baked.y *= 0.35 + 1.5 * max(dot(n, normalize(uLampAt - vWorld)), 0.0);
      baked.zw *= 0.35 + 1.5 * max(dot(n, normalize(uScreenAt - vWorld)), 0.0);
    #endif

    float facing = max(dot(n, uSunDir), 0.0);
    #ifdef DOUBLE
      facing = abs(dot(n, uSunDir)) * 0.6 + 0.2; // las hojas dejan pasar luz
    #endif
    #ifdef CUTOUT
      vec3 sun = uSun * facing;
    #else
      vec3 sun = facing > 0.0 ? uSun * facing * sunlight(n) : vec3(0.0);
    #endif
    vec3 light = uSky * baked.x + uLamp * baked.y + uScreen * baked.z + uPC * baked.w + uFill + sun;

    vec3 color = albedo * light;
    #ifndef DOUBLE
      if (vFinish.x > 0.5) { // solo metal y plástico pulido
        vec3 h = normalize(view + uSunDir), r = reflect(-view, n);
        color += sun * (vFinish.x - 0.4) * pow(max(dot(n, h), 0.0), 24.0) * 0.6;
        color += (uSky * baked.x + uLamp * baked.y) * albedo * smoothstep(0.1, 0.9, r.y) * (vFinish.x - 0.5);
      }
    #endif
    color += vTint * vFinish.y;
    color += (color * 0.4 + 0.012) * uBoost;
    if (uFog.a > 0.0) color = mix(uFog.rgb, color, exp(-uFog.a * distance(cameraPosition, vWorld)));
    #ifdef SURFACE
      gl_FragColor = vec4(color, map.a);
    #else
      gl_FragColor = vec4(color, 1.0);
    #endif
  }`;

export function createMaterial({ defines = {}, bake = bakeUniform, ...options } = {}) {
  const { uniforms = {}, ...rest } = options;
  return new THREE.ShaderMaterial({ vertexShader: VERTEX, fragmentShader: FRAGMENT, defines, uniforms: { ...U, uBake: bake, ...uniforms }, ...rest });
}

export const MATERIALS = {
  solid: createMaterial()
};

/** Material para lo que se mueve; setGround() indica de qué piso toma la luz. */
export function createDynamicMaterial() {
  const uniforms = { uPlane: { value: new THREE.Matrix3() }, uLightOffset: { value: new THREE.Vector2() }, uFloorLight: { value: null }, uAnchor: { value: new THREE.Vector3() } };
  const material = new THREE.ShaderMaterial({ vertexShader: VERTEX, fragmentShader: FRAGMENT, defines: { DYNAMIC: 1 }, uniforms: { ...U, ...uniforms } });
  material.userData.setGround = (ground) => {
    const from = ground.material.uniforms;
    uniforms.uPlane.value = from.uPlane.value;
    uniforms.uLightOffset.value = from.uLightOffset.value;
    uniforms.uFloorLight.value = from.uLightmap.value;
  };
  return material;
}

/** Luz propia (LED, pantallas). `level` mayor que 1 genera resplandor. */
export function createGlow(level = 1, options = {}) {
  const material = new THREE.MeshBasicMaterial({ vertexColors: true, ...options });
  material.color.setScalar(level);
  return material;
}

/** LED que titilan por su cuenta, cada uno con su ritmo. */
export function createBlinkMaterial(count, speed = 1) {
  return new THREE.ShaderMaterial({
    uniforms: { uTime: U.uTime, uSpeed: { value: speed } },
    vertexShader: 'attribute vec3 tint; uniform float uTime, uSpeed; varying vec3 vC; void main() { float k = floor(position.x * 45.0) + floor(position.y * 20.0); float on = step(0.35, fract(sin(k * 12.9 + floor(uTime * uSpeed * (3.0 + mod(k, 4.0)))) * 43758.5)); vC = tint * (0.25 + on * 3.2); gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
    fragmentShader: 'varying vec3 vC; void main() { gl_FragColor = vec4(vC, 1.0); }'
  });
}
