/* La planta, para recorrer a pie. */

import * as THREE from 'three';
import { createWalkArea } from '../character/walk-area.js';
import { FONT, createBrush } from '../engine/brush.js';
import { LAYER, PartBuilder, createGroup } from '../engine/geometry.js';
import { createBlinkMaterial, createGlow, createMaterial } from '../engine/material.js';
import { COLORS } from '../engine/palette.js';
import { createPass, depthMaterial } from '../engine/pass.js';
import { createCanvasTexture, createSurface } from '../engine/surface.js';
import { lerp } from '../lib/math.js';
import { seededRandom } from '../lib/random.js';
import { BUILDINGS, WEATHERED } from './buildings.js';
import { SITE, roundedPath, siteBake } from './layout.js';

function drawGround(ctx, W, H) {
  const S = W / SITE.width, U1 = W / 1360, X = (x) => (x + SITE.width / 2) * S, Z = (z) => (z + SITE.depth / 2) * S;
  const rand = seededRandom(61);
  // Tierra colorada con manchones de pasto
  const b = createBrush(ctx, W, H, 61);
  b.fill('#96523a'); b.blots(120, 90 * U1, 0.2, 0.5, '190,112,74'); b.blots(120, 70 * U1, 0.26, 0, '84,40,26');
  for (let i = 0; i < 900; i++) {
    const x = rand() * W, y = rand() * H, r = (6 + rand() ** 2 * 60) * U1;
    for (let k = 0; k < 26; k++) { const l = 76 + rand() * 54; ctx.fillStyle = `rgba(${l * 0.98},${l * 1.08},${l * 0.52},.62)`; ctx.fillRect(x + (rand() + rand() - 1) * r, y + (rand() + rand() - 1) * r * 0.8, (2 + rand() * 7) * U1, (2 + rand() * 4) * U1); }
  }
  // Calles
  ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  const road = (list, width, color, dash = []) => {
    ctx.strokeStyle = color; ctx.lineWidth = width * S; ctx.setLineDash(dash);
    for (const line of list) { ctx.beginPath(); line.forEach(([x, z], i) => (i ? ctx.lineTo(X(x), Z(z)) : ctx.moveTo(X(x), Z(z)))); ctx.stroke(); }
    ctx.setLineDash([]);
  };
  const roads = [[[-0.8, -1.09], [-0.8, 0.4]], [[-1.9, 0.38], [0.56, 0.38]], [[-0.8, -1.09], [0.5, -1.09], [0.5, 0.57]], [[-0.45, 0.57], [0.57, 0.57]], [[0.57, 0.57], [0.57, 1.3]], [[0.57, 0.46], [1.9, 0.46]]];
  road(roads, 0.2, '#7e4a37'); road(roads, 0.175, '#4b4a48'); road(roads, 0.05, 'rgba(126,74,55,.28)'); road(roads, 0.005, 'rgba(214,206,186,.5)', [16 * U1, 22 * U1]);
  // Playones de cada edificio
  for (const [x, z, w, d] of Object.values(SITE.lots)) {
    const e = 5 * U1;
    ctx.fillStyle = '#7d766a'; ctx.beginPath(); ctx.roundRect(X(x - w / 2), Z(z - d / 2), w * S, d * S, 12 * U1); ctx.fill();
    ctx.fillStyle = '#a69f8f'; ctx.beginPath(); ctx.roundRect(X(x - w / 2) + e, Z(z - d / 2) + e, w * S - e * 2, d * S - e * 2, 9 * U1); ctx.fill();
    ctx.strokeStyle = 'rgba(90,86,76,.22)'; ctx.lineWidth = 1.2 * U1;
    ctx.beginPath(); // juntas del cemento
    for (let k = x - w / 2 + 0.07; k < x + w / 2 - 0.02; k += 0.07) { ctx.moveTo(X(k), Z(z - d / 2) + e); ctx.lineTo(X(k), Z(z + d / 2) - e); }
    for (let k = z - d / 2 + 0.07; k < z + d / 2 - 0.02; k += 0.07) { ctx.moveTo(X(x - w / 2) + e, Z(k)); ctx.lineTo(X(x + w / 2) - e, Z(k)); }
    ctx.stroke();
  }
  b.blots(60, 60 * U1, 0.2, 0.1, '110,56,38'); b.specks(16000, 0.16, 0.4, 3); // barro y grano sobre todo
  for (let i = 0; i < 60; i++) b.crack(rand() * W, rand() * H, rand() * 6, 9, 9 * U1, 'rgba(28,20,16,.4)', 1);
  // Zanjas por donde van los ductos: dan contraste a los enlaces
  const ducts = [SITE.routes, SITE.backups, SITE.carriers].flatMap((group) => Object.values(group))
    .map((r) => roundedPath(r).getPoints(8).map((q) => [q.x, q.z]));
  road(ducts, 0.036, '#5e3324'); road(ducts, 0.026, '#22201d');
}

/** Cartel de chapa con el nombre del edificio. `light` es el color compartido que lo aclara de día. */
function createSignpost(name, x, z, light) {
  const texture = createCanvasTexture(256, 72, (ctx) => {
    const b = createBrush(ctx, 256, 72, name.length * 13);
    b.fill('#d5cfbb'); b.blots(14, 30, 0.2, 0, '120,62,30'); b.streaks(30, 0.2, { vertical: true, length: 0.8, light: 0.1 });
    ctx.strokeStyle = '#2b2a27'; ctx.lineWidth = 4; ctx.strokeRect(5, 5, 246, 62);
    ctx.fillStyle = '#2b2a27'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.font = `700 40px ${FONT.print}`; ctx.fillText(name, 128, 39, 226);
  });
  const material = new THREE.MeshBasicMaterial({ map: texture, side: THREE.DoubleSide });
  material.color = light;
  const plate = new THREE.Mesh(new THREE.PlaneGeometry(0.135, 0.038), material);
  plate.position.set(0, 0.092, 0.004);
  const posts = new THREE.Mesh(new THREE.BoxGeometry(0.004, 0.11, 0.004), new THREE.MeshBasicMaterial({ color: 0x3a342c }));
  posts.position.y = 0.055;
  const group = createGroup(`Sign_${name}`, plate, posts);
  group.position.set(x, 0, z);
  return group;
}

export function createSite({ buildings, carriers, rack: rackData }) {
  const solid = createMaterial({ bake: siteBake });
  const windows = createGlow(1);
  const site = createGroup('Site');
  const { width: W, depth: D } = SITE, obstacles = { rects: [], circles: [] };

  // Terreno. Las superficies trabajan en coordenadas del mundo
  const [ox, oy, oz] = SITE.origin;
  const ground = createSurface('Site_Ground', {
    origin: [ox - W / 2, oy, oz + D / 2], u: [W, 0, 0], v: [0, 0, -D], size: 1024, gloss: 0.02,
    texture: createCanvasTexture(2048, 1470, (ctx) => drawGround(ctx, 2048, 1470))
  });
  ground.position.set(-ox, -oy, -oz);
  const scenery = new PartBuilder({ maxEdge: 0.3, density: 5 })
    .add(new THREE.CircleGeometry(SKY_RADIUS, 40).rotateX(-Math.PI / 2), 0x7a5a3a, { pos: [0, -0.004, 0], skin: 'concrete' });
  // Alambrado del predio
  const fence = (ax, az, bx, bz) => {
    const n = Math.round(Math.hypot(bx - ax, bz - az) / 0.17);
    for (let i = 0; i <= n; i++) scenery.box(0.009, 0.1, 0.009, COLORS.whiteShade, { pos: [lerp(ax, bx, i / n), 0.05, lerp(az, bz, i / n)] });
    for (const y of [0.04, 0.07, 0.095]) scenery.rod([ax, y, az], [bx, y, bz], 0.0017, COLORS.whiteShade, { sides: 4 });
  };
  const ex = W / 2 - 0.02, ez = D / 2 - 0.02;
  fence(-ex, -ez, ex, -ez); fence(-ex, ez, ex, ez); fence(-ex, -ez, -ex, ez); fence(ex, -ez, ex, ez);
  const rand = seededRandom(77);
  const free = (x, z) => Object.values(SITE.lots).every(([lx, lz, w, d]) => Math.abs(x - lx) > w / 2 + 0.05 || Math.abs(z - lz) > d / 2 + 0.05)
    && ![[-0.8, 0.13], [0.5, 0.13]].some(([rx, m]) => Math.abs(x - rx) < m) && Math.abs(z - 0.38) > 0.12 && Math.abs(z - 0.54) > 0.14 && Math.abs(z + 1.09) > 0.12 && !(x > 0.2 && x < 1.05 && z > -0.8 && z < 0.7);
  // Lejos de los ductos, de las entradas y de donde aparece el personaje: ahí taparían la cámara
  const paths = [SITE.routes, SITE.backups, SITE.carriers].flatMap((g) => Object.values(g)).flatMap((r) => roundedPath(r).getSpacedPoints(24).map((q) => [q.x, q.z, 0.2]));
  paths.push([SITE.start[0], SITE.start[1], 0.5], ...Object.values(SITE.lots).map(([x, z, , d]) => [x, z + d / 2, 0.3]));
  const crowded = (x, z) => paths.some(([px, pz, r]) => Math.hypot(px - x, pz - z) < r);
  // Pinos: dos planos cruzados con el dibujo recortado. El cono solo existe para dar sombra
  const pines = new PartBuilder({ maxEdge: 9 }), shade = new PartBuilder({ maxEdge: 9 });
  const cross = (b, x, y, z, w, h, turn, skin, sway) => {
    for (const k of [0, 1]) b.add(new THREE.PlaneGeometry(w, h), skin === 'pine' ? 0x8d9a86 : 0xa09c78, { pos: [x, y + h / 2, z], rot: [0, turn + k * Math.PI / 2, 0], skin, uv: [0.98, -0.98], gloss: sway });
  };
  for (let i = 0, n = 0; i < 4000 && n < 190; i++) {
    const inside = n < 34;
    const x = (rand() - 0.5) * (inside ? W - 0.16 : 5.6), z = (rand() - 0.5) * (inside ? D - 0.16 : 5.2);
    if (inside ? !free(x, z) || crowded(x, z) : (Math.abs(x) < W / 2 + 0.1 && Math.abs(z) < D / 2 + 0.1) || Math.hypot(x, z) > SKY_RADIUS - 0.2) continue;
    n++;
    const h = 0.34 + rand() * 0.24;
    if (inside) obstacles.circles.push([x, z, 0.012]);
    cross(pines, x, -0.004, z, h * 0.62, h, rand() * 3, 'pine', 0);
    if (inside) shade.add(new THREE.ConeGeometry(h * 0.17, h * 0.8, 6), 0, { pos: [x, h * 0.55, z] });
  }
  // Pasto alto
  const tufts = new PartBuilder({ maxEdge: 9 });
  for (let i = 0, n = 0; i < 4000 && n < 420; i++) {
    const x = (rand() - 0.5) * (W + 0.5), z = (rand() - 0.5) * (D + 0.5);
    if (!free(x, z)) continue;
    n++;
    const h = 0.018 + rand() * 0.036;
    cross(tufts, x, -0.001, z, h * 1.4, h, rand() * 3, 'weed', 0.18);
  }
  const flat = createMaterial({ bake: siteBake, defines: { DOUBLE: 1, SWAY: 1, CUTOUT: 1 }, side: THREE.DoubleSide });
  const forest = pines.build('Site_Pines', flat), weeds = tufts.build('Site_Grass', flat), shades = shade.build('Site_Pine_Shade', depthMaterial);
  forest.layers.disable(LAYER.occluder); weeds.layers.disable(LAYER.occluder); shades.layers.set(LAYER.sunOnly);
  site.add(ground, scenery.build('Site_Scenery', solid), forest, weeds, shades, createSky());

  // Edificios
  const nodes = new Map(), signs = new THREE.Color(1, 1, 1);
  for (const data of buildings) {
    const [x, z] = SITE.lots[data.id];
    const body = new PartBuilder({ maxEdge: 0.16, density: 5, look: WEATHERED }), glass = new PartBuilder({ maxEdge: 9 });
    BUILDINGS[data.id](body, glass);
    const group = createGroup(`Site_${data.id}`, body.build(`Site_${data.id}_Body`, solid));
    if (glass.parts.length) group.add(glass.build(`Site_${data.id}_Windows`, windows));
    group.position.set(x, 0, z);
    const box = new THREE.Box3().setFromObject(group);
    obstacles.rects.push([box.min.x, box.max.x, box.min.z, box.max.z, box.max.y]);
    nodes.set(data.id, { data, group, top: box.max.y, box, stand: [x, box.max.z + 0.05], look: [x, z] });
    site.add(group, createSignpost(data.name, x + (box.max.x - box.min.x) * 0.33, box.max.z + 0.045, signs));
  }

  // Rack del centro de cómputo: los equipos por los que pasa todo
  const [rx, rz] = SITE.rack;
  const rack = new PartBuilder({ maxEdge: 0.2 }).box(0.24, 0.022, 0.24, COLORS.blackEdge, { pos: [0, 0.011, 0], bevel: 0.005 });
  for (const [x, z] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) rack.box(0.012, 0.5, 0.012, COLORS.blackEdge, { pos: [x * 0.1, 0.27, z * 0.1] });
  rack.box(0.23, 0.014, 0.23, COLORS.black, { pos: [0, 0.525, 0], bevel: 0.004 });
  const lights = new PartBuilder();
  const devices = {};
  ['SW-CORE-MDF', 'R1-INTERVLAN', 'ASA5505', 'R1-EDGE'].forEach((name, i) => {
    const y = 0.085 + i * 0.115;
    rack.box(0.186, 0.062, 0.19, [0x3b5a63, 0x47707c, COLORS.alert, 0x47707c][i], { pos: [0, y, 0], bevel: 0.006, gloss: 0.4 });
    rack.box(0.17, 0.03, 0.004, COLORS.black, { pos: [0, y - 0.004, 0.0955] });
    for (let k = 0; k < 8; k++) lights.box(0.007, 0.007, 0.002, k === 5 ? COLORS.alert : COLORS.accent, { pos: [-0.064 + k * 0.018, y - 0.004, 0.0985] });
    devices[name] = new THREE.Vector3(rx, y, rz + 0.13);
  });
  const rackGroup = createGroup('Site_Rack', rack.build('Site_Rack_Body', solid), lights.build('Site_Rack_LEDs', createBlinkMaterial(8, 1.4)));
  rackGroup.position.set(rx, 0, rz);
  site.add(rackGroup);
  obstacles.rects.push([rx - 0.12, rx + 0.12, rz - 0.12, rz + 0.12, 0.53]);
  nodes.set('rack', { data: rackData, group: rackGroup, top: 0.54, rack: true, stand: [rx, rz + 0.19], look: [rx, rz] });

  // Antenas de los dos proveedores de Internet
  for (const key of Object.keys(carriers)) {
    const [x, z] = SITE.carriers[key].at(-1);
    const mast = new PartBuilder({ maxEdge: 0.2 }).box(0.09, 0.03, 0.09, COLORS.blackEdge, { pos: [0, 0.015, 0], bevel: 0.005 });
    for (const a of [0, 2.094, 4.189]) mast.rod([Math.cos(a) * 0.032, 0.03, Math.sin(a) * 0.032], [Math.cos(a) * 0.006, 0.34, Math.sin(a) * 0.006], 0.004, COLORS.white, { sides: 5 });
    for (let i = 0; i < 4; i++) mast.add(new THREE.TorusGeometry(0.029 - i * 0.0062, 0.0025, 4, 3), COLORS.alert, { pos: [0, 0.07 + i * 0.07, 0], rot: [Math.PI / 2, 0, 0.52] });
    mast.add(new THREE.SphereGeometry(0.03, 14, 6, 0, Math.PI * 2, 0, 1.2), COLORS.white, { pos: [-0.022, 0.25, 0.012], rot: [0, 0, 1.4] });
    const group = createGroup(`Site_ISP_${key}`, mast.build(`Site_ISP_${key}_Body`, solid));
    group.position.set(x + 0.06, 0, z);
    site.add(group);
    obstacles.rects.push([x + 0.015, x + 0.105, z - 0.045, z + 0.045, 0.36]);
    nodes.set(key, { data: carriers[key], group, top: 0.36, carrier: true, stand: [x - 0.04, z + 0.06], look: [x + 0.06, z] });
  }
  site.position.set(...SITE.origin);
  const area = createWalkArea({ bounds: [-ex, ex, -ez, ez], rects: obstacles.rects, circles: obstacles.circles, y: SITE.origin[1] + 0.0012, scale: SITE.person, pace: 2.1, cell: 0.022 });
  return { site, nodes, devices, windows, signs, area, ground };
}

const SKY_RADIUS = 3.4;

/** Cielo de la planta: monte de pinos en el horizonte, nubes y, de noche, luna y estrellas.
    Se pinta una sola vez en dos texturas (día y noche); en vivo solo se mezclan. */
function createSky() {
  const maps = [0, 1].map(() => new THREE.WebGLRenderTarget(2048, 256, { type: THREE.HalfFloatType, depthBuffer: false, wrapS: THREE.RepeatWrapping }));
  const sky = new THREE.Mesh(new THREE.SphereGeometry(SKY_RADIUS - 0.02, 24, 12), new THREE.ShaderMaterial({
    side: THREE.BackSide, depthWrite: false, uniforms: { uNight: { value: 0 }, uDay: { value: maps[0].texture }, uDark: { value: maps[1].texture } },
    vertexShader: 'varying vec3 vD; void main() { vD = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
    fragmentShader: `varying vec3 vD; uniform float uNight; uniform sampler2D uDay, uDark;
      void main() {
        vec3 d = normalize(vD);
        vec2 uv = vec2(atan(d.z, d.x) / 6.28318 + 0.5, sqrt(max(d.y + 0.02, 0.0) / 1.02));
        gl_FragColor = vec4(mix(textureLod(uDay, uv, 0.0).rgb, textureLod(uDark, uv, 0.0).rgb, uNight), 1.0);
      }`
  }));
  sky.name = 'Site_Sky';
  sky.renderOrder = 2; // al final: solo se pinta lo que quedó a la vista
  sky.userData.paint = (renderer) => {
    const pass = createPass(renderer, `varying vec2 vUv; uniform float uNight;
      float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5); }
      float noise(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(hash(i), hash(i + vec2(1, 0)), f.x), mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), f.x), f.y); }
      void main() {
        float a = (vUv.x * 2.0 - 1.0) * 3.14159, y = vUv.y * vUv.y * 1.02 - 0.02; vec3 d = vec3(cos(a) * sqrt(max(1.0 - y * y, 0.0)), y, sin(a) * sqrt(max(1.0 - y * y, 0.0)));
        vec3 day = mix(vec3(0.72, 0.68, 0.55), vec3(0.24, 0.42, 0.62), smoothstep(0.0, 0.55, y));
        vec2 q = d.xz / (max(y, 0.0) + 0.22) * 1.5;
        float cloud = smoothstep(0.52, 0.78, noise(q * 1.4) * 0.65 + noise(q * 3.4) * 0.35) * smoothstep(0.05, 0.22, y);
        day = mix(day, vec3(0.8, 0.78, 0.72), cloud * 0.8);
        vec3 night = mix(vec3(0.06, 0.09, 0.17), vec3(0.012, 0.018, 0.05), smoothstep(0.0, 0.5, y));
        vec2 g = vec2(a * 26.0, y * 60.0), c = floor(g); float h = hash(c);
        night += step(0.95, h) * smoothstep(0.32, 0.0, length(fract(g) - 0.5)) * (0.4 + 0.6 * fract(h * 80.0)) * smoothstep(0.08, 0.2, y);
        night += smoothstep(0.045, 0.04, distance(d, normalize(vec3(-0.75, 0.5, -0.6)))) * vec3(1.5, 1.45, 1.25);
        vec3 col = mix(day, night, uNight);
        float far = 0.06 + noise(vec2(a * 3.0, 1.0)) * 0.05, near = 0.035 + noise(vec2(a * 5.0, 7.0)) * 0.03 + abs(fract(a * 34.0) - 0.5) * 0.022 + noise(vec2(a * 90.0, 3.0)) * 0.014;
        col = mix(col, mix(vec3(0.44, 0.47, 0.42), vec3(0.03, 0.045, 0.07), uNight), smoothstep(far + 0.003, far - 0.003, y));
        col = mix(col, mix(vec3(0.16, 0.2, 0.11), vec3(0.016, 0.028, 0.032), uNight), smoothstep(near + 0.003, near - 0.003, y));
        gl_FragColor = vec4(col, 1.0);
      }`, { uNight: { value: 0 } });
    maps.forEach((target, i) => { pass.uniforms.uNight.value = i; pass.render(target); });
    renderer.setRenderTarget(null);
  };
  return sky;
}
