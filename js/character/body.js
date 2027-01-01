/* Personaje articulado, animado por código. Mide 1,82 m.
   Con rotation.y = 0 mira hacia la pared del fondo (-Z). */

import * as THREE from 'three';
import { LAYER, PartBuilder, createGroup, sculpt } from '../engine/geometry.js';
import { createDynamicMaterial } from '../engine/material.js';
import { SCREEN_VERTEX } from '../engine/pass.js';
import { SKIN_OF } from '../engine/skins.js';
import { clamp, damp, lerp, saturate } from '../lib/math.js';
import { buildHead } from './head.js';

export const BUILD = { scale: 1.165, eyes: 1.58 }; // lleva la figura a 1,82 m; altura de los ojos en metros

export const OUTFIT = {
  skin: 0xc99c80, hair: 0x141317, hairLight: 0x232127,
  hoodie: 0x3d4348, hoodieDark: 0x2c3135, strings: 0xc9c4b4,
  jeans: 0x3f5673, jeansDark: 0x33475f, shoes: 0x26282a, soles: 0xc9c4b6
};

for (const [part, skin] of Object.entries({ skin: 'flesh', hair: 'hair', hairLight: 'hair', hoodie: 'fleece', hoodieDark: 'fleece', strings: 'fabric', jeans: 'denim', jeansDark: 'denim', shoes: 'leather', soles: 'rubber' })) SKIN_OF.set(OUTFIT[part], skin);

export function createCharacter() {
  const c = OUTFIT, material = createDynamicMaterial();
  const make = (name, fn) => { const b = new PartBuilder({ maxEdge: 1, density: 3.4 }); fn(b); return b.build(name, material); };
  const pivot = (parent, x, y, z) => { const g = new THREE.Group(); g.position.set(x, y, z); parent.add(g); return g; };
  const ball = (r, w = 10, h = 7) => new THREE.SphereGeometry(r, w, h);

  const root = createGroup('Character');
  const figure = pivot(root, 0, 0, 0);
  figure.scale.setScalar(BUILD.scale);
  const body = pivot(figure, 0, 0.7, 0); // cadera
  const HALF = 0.222;                    // media distancia entre hombros
  const ARM = { upper: 0.24, fore: 0.24 };

  // Torso: un volumen continuo de la cadera a los hombros, con la panza hacia adelante
  const torso = pivot(body, 0, 0, 0);
  // Bultos suaves sobre la silueta: [centro x, y, z], [radios], cuánto empuja y hacia dónde
  const bump = (p, [x, y, z], [rx, ry], push, dir) => {
    const w = Math.exp(-(((p.x - x) / rx) ** 2) - ((p.y - y) / ry) ** 2) * saturate(p.z * dir * 14 + 0.25);
    p.z += w * push * dir;
  };
  const shapeTorso = (p) => {
    p.z *= 0.8;
    p.x *= 1 + 0.17 * Math.exp(-(((p.y - 0.385) / 0.075) ** 2)); // hombros: el torso llega hasta donde nace el brazo
    bump(p, [0, 0.12, 0], [0.17, 0.12], 0.088, -1);           // panza
    bump(p, [-0.085, 0.315, 0], [0.08, 0.06], 0.026, -1);       // pecho
    bump(p, [0.085, 0.315, 0], [0.08, 0.06], 0.026, -1);
    bump(p, [0, 0.33, 0], [0.17, 0.12], 0.032, 1);              // espalda
  };
  const outline = [[0.001, -0.035], [0.15, -0.03], [0.196, 0.0], [0.216, 0.04], [0.226, 0.08], [0.231, 0.12], [0.23, 0.16], [0.225, 0.2], [0.218, 0.24], [0.21, 0.28], [0.2, 0.32], [0.19, 0.36], [0.17, 0.4], [0.135, 0.437], [0.085, 0.468], [0.001, 0.475]];
  const surface = new THREE.Vector3();
  /** Punto del frente del torso, para apoyar detalles sin que floten ni se hundan. */
  const front = (x, y, lift = 0) => {
    let i = outline.findIndex(([, h]) => h > y);
    const [r0, y0] = outline[i - 1], [r1, y1] = outline[i], radius = lerp(r0, r1, (y - y0) / (y1 - y0));
    surface.set(x, y, -Math.sqrt(Math.max(0, radius * radius - x * x)));
    shapeTorso(surface);
    return [surface.x, y, surface.z - lift];
  };
  torso.add(make('Torso', (b) => {
    b.add(sculpt(new THREE.LatheGeometry(outline.map(([x, y]) => new THREE.Vector2(x, y)), 16), shapeTorso), c.hoodie);
    // Elástico, siguiendo la misma forma
    const hem = [[0.19, -0.05], [0.206, -0.036], [0.217, -0.01], [0.223, 0.014], [0.219, 0.03]];
    b.add(sculpt(new THREE.LatheGeometry(hem.map(([x, y]) => new THREE.Vector2(x, y)), 16), shapeTorso), c.hoodieDark);
    // Bolsillo canguro: una lámina curva apoyada en la panza
    const pocket = new THREE.PlaneGeometry(0.21, 0.1, 6, 3), at = pocket.attributes.position;
    for (let i = 0; i < at.count; i++) at.setXYZ(i, ...front(-at.getX(i) * (1 - (at.getY(i) + 0.05) * 1.9), at.getY(i) + 0.1, 0.006));
    pocket.computeVertexNormals();
    b.add(pocket, c.hoodieDark);
    b.add(new THREE.TorusGeometry(0.1, 0.046, 6, 12), c.hoodieDark, { pos: [0, 0.462, 0.022], rot: [1.25, 0, 0], scale: [1.16, 1, 1.05] })
      .add(ball(0.1), c.hoodieDark, { pos: [0, 0.415, 0.135], scale: [1.2, 0.95, 0.5] })
      .cylinder(0.074, 0.084, 0.09, c.skin, { pos: [0, 0.482, 0.004], sides: 22 });
    for (const x of [-0.04, 0.04]) b.tube([front(x, 0.425, 0.002), front(x * 1.08, 0.38, 0.005), front(x * 1.15, x < 0 ? 0.29 : 0.31, 0.004)], 0.0055, c.strings, { steps: 5, sides: 4 });
  }));

  const head = pivot(torso, 0, 0.51, 0);
  head.add(make('Head', (b) => buildHead(b, c)));

  const limbs = {};
  for (const [side, s] of [['L', -1], ['R', 1]]) {
    const shoulder = pivot(torso, s * HALF, 0.39, 0);
    shoulder.add(make(`Arm_${side}`, (b) => b
      .lathe([[0.001, 0.07], [0.04, 0.062], [0.068, 0.036], [0.08, 0], [0.081, -0.06], [0.075, -0.13], [0.069, -0.19], [0.0675, -0.24], [0.062, -0.272], [0.04, -0.295], [0.001, -0.303]], c.hoodie, { sides: 14 })));
    const elbow = pivot(shoulder, 0, -ARM.upper, 0);
    // Mano de una pieza: palma y dedos algo cerrados, más el pulgar
    const palm = sculpt(new THREE.SphereGeometry(0.05, 9, 8), (p) => {
      const tip = saturate(-p.y / 0.05);
      p.x *= 0.5 - 0.12 * tip; p.z *= 0.92 - 0.2 * tip; p.y *= 1.55;
      p.x -= s * tip * tip * 0.03; // los dedos se cierran hacia el cuerpo
    });
    elbow.add(make(`Forearm_${side}`, (b) => b
      .lathe([[0.001, 0.055], [0.036, 0.048], [0.058, 0.026], [0.066, -0.006], [0.0655, -0.04], [0.061, -0.1], [0.056, -0.15], [0.04, -0.166], [0.001, -0.17]], c.hoodie, { sides: 14 })
      .cylinder(0.0575, 0.05, 0.038, c.hoodieDark, { pos: [0, -0.16, 0], sides: 12 })
      .cylinder(0.03, 0.03, 0.05, c.skin, { pos: [0, -0.19, 0], sides: 8 })
      .add(palm, c.skin, { pos: [0, -0.252, -0.004] })
      .add(new THREE.SphereGeometry(0.017, 6, 5), c.skin, { pos: [-s * 0.01, -0.236, -0.05], rot: [-0.5, 0, 0], scale: [0.9, 2, 0.95] })));
    const hip = pivot(body, s * 0.098, 0.02, 0);
    hip.add(make(`Thigh_${side}`, (b) => b
      .lathe([[0.001, 0.105], [0.06, 0.09], [0.097, 0.05], [0.108, -0.01], [0.108, -0.08], [0.102, -0.16], [0.093, -0.24], [0.085, -0.31], [0.06, -0.365], [0.001, -0.39]], c.jeans, { sides: 24 })));
    const knee = pivot(hip, 0, -0.32, 0);
    knee.add(make(`Shin_${side}`, (b) => b
      .lathe([[0.001, 0.08], [0.05, 0.068], [0.08, 0.03], [0.087, -0.02], [0.09, -0.08], [0.086, -0.15], [0.08, -0.22], [0.078, -0.27]], c.jeans, { sides: 24 })
      .cylinder(0.081, 0.084, 0.045, c.jeansDark, { pos: [0, -0.262, 0], sides: 20 })
      .box(0.128, 0.09, 0.225, c.shoes, { pos: [0, -0.333, -0.04], bevel: 0.04, segments: 3 })
      .box(0.134, 0.032, 0.24, c.soles, { pos: [0, -0.384, -0.042], bevel: 0.012 })));
    limbs[side] = { shoulder, elbow, hip, knee };
  }

  // Sombra de contacto: un disco suave que viaja con los pies
  const blob = new THREE.Mesh(new THREE.PlaneGeometry(1.0, 1.0).rotateX(-Math.PI / 2), new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2,
    vertexShader: SCREEN_VERTEX.replace('vec4(position.xy, 0.0, 1.0)', 'projectionMatrix * modelViewMatrix * vec4(position, 1.0)'),
    fragmentShader: 'varying vec2 vUv; void main() { float d = length(vUv - 0.5) * 2.0; gl_FragColor = vec4(0.0, 0.0, 0.0, 0.5 * pow(max(1.0 - d, 0.0), 1.6)); }'
  }));
  blob.position.y = 0.021;
  root.traverse((o) => { if (o.isMesh) o.layers.disable(LAYER.occluder); });
  root.add(blob);

  const pose = { phase: 0, walk: 0, sit: 0, reach: { L: null, R: null }, reachAmount: { L: 0, R: 0 }, look: 0, step: 0 };
  const local = new THREE.Vector3(), dir = new THREE.Vector3(), axis = new THREE.Vector3(), down = new THREE.Vector3(0, -1, 0);
  const q = new THREE.Quaternion(), bent = new THREE.Quaternion(), rest = new THREE.Quaternion(), euler = new THREE.Euler();

  /** Cinemática inversa de dos huesos: lleva la mano hasta un punto del mundo. */
  function reach(side, point, amount) {
    const { shoulder, elbow } = limbs[side];
    torso.worldToLocal(local.copy(point)).sub(shoulder.position);
    const { upper: a } = ARM, b = ARM.fore - 0.02, d = clamp(local.length(), 0.08, a + b - 0.002);
    dir.copy(local).normalize();
    const atShoulder = Math.acos(clamp((a * a + d * d - b * b) / (2 * a * d), -1, 1));
    const atElbow = Math.PI - Math.acos(clamp((a * a + b * b - d * d) / (2 * a * b), -1, 1));
    q.setFromUnitVectors(down, dir);
    axis.set(1, 0, 0);
    bent.setFromAxisAngle(axis, -atShoulder); // el codo queda hacia abajo y atrás
    q.multiply(bent);
    shoulder.quaternion.slerp(q, amount);
    rest.copy(elbow.quaternion);
    elbow.quaternion.copy(rest.slerp(bent.setFromAxisAngle(axis, atElbow), amount));
  }

  return {
    root, material, pose, head,
    /** speed: 0 quieto, 1 caminando, 1.6 corriendo. Devuelve true si apoyó un pie. */
    update(dt, time, speed) {
      const { L, R } = limbs;
      pose.walk = damp(pose.walk, speed, 10, dt);
      const before = Math.floor(pose.phase / Math.PI);
      pose.phase += dt * (5.2 + pose.walk * 4.6) * Math.min(1, pose.walk * 2);
      const w = Math.min(1, pose.walk), run = saturate(pose.walk - 1), p = pose.phase, k = pose.sit;
      const breathe = Math.sin(time * 1.9) * 0.008;

      body.position.y = lerp(0.7 + Math.abs(Math.cos(p)) * 0.028 * w - 0.018 * w, 0.555, k);
      body.position.x = Math.sin(p) * -0.016 * w; // el peso pasa de una pierna a la otra
      torso.rotation.set((-0.03 * w - 0.12 * run) * (1 - k) - 0.15 * k, Math.sin(p) * 0.08 * w, Math.sin(p) * 0.035 * w);
      torso.scale.set(1, 1 + breathe, 1);
      head.rotation.set(0.05 * w + 0.1 * run - 0.02 * k, pose.look, 0);

      [[L, 0], [R, Math.PI]].forEach(([limb, offset]) => {
        const s = Math.sin(p + offset), swing = Math.max(0, Math.cos(p + offset));
        limb.hip.rotation.x = lerp(s * (0.55 + run * 0.25) * w, Math.PI / 2 - 0.4, k);
        limb.hip.rotation.z = (limb === L ? -1 : 1) * lerp(0.035, 0.13, k);
        limb.knee.rotation.x = lerp(-(0.08 + swing * (0.95 + run * 0.4)) * w, -Math.PI / 2 + 0.38, k);
        const out = (limb === L ? -1 : 1) * 0.2; // los brazos caen por fuera del torso
        limb.shoulder.quaternion.setFromEuler(euler.set(-s * (0.5 + run * 0.35) * w + breathe * 2, 0, out));
        limb.elbow.quaternion.setFromEuler(euler.set(0.18 + (0.3 + run * 0.9) * w, 0, 0));
      });
      root.updateWorldMatrix(true, true);
      for (const side of ['L', 'R']) {
        const target = pose.reach[side];
        pose.reachAmount[side] = damp(pose.reachAmount[side], target ? 1 : 0, 9, dt);
        if (target) (pose.last ??= {})[side] = target;
        if (pose.reachAmount[side] > 0.01 && pose.last?.[side]) reach(side, pose.last[side], pose.reachAmount[side]);
      }
      material.uniforms.uAnchor.value.setFromMatrixPosition(root.matrixWorld);
      return pose.walk > 0.3 && Math.floor(pose.phase / Math.PI) !== before;
    },
    /** En primera persona la cabeza no se dibuja, pero sigue dando sombra. */
    setHeadVisible(visible) { head.traverse((o) => { if (o.isMesh) { if (visible) o.layers.enable(0); else o.layers.disable(0); } }); },
    /** En primer plano (sentado, frente al monitor) solo se ven los antebrazos. */
    setBodyVisible(visible) {
      torso.children.forEach((o) => { if (o.name === 'Torso' || o === head) o.visible = visible; });
      for (const { hip, shoulder, elbow } of Object.values(limbs)) {
        hip.visible = shoulder.children[0].visible = visible;
        const slim = visible ? 1 : 0.68; // tan cerca de la cámara, el grosor real taparía el teclado
        elbow.scale.set(slim, 1, slim);
      }
      blob.visible = visible;
    }
  };
}
