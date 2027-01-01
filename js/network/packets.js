/* Los paquetes que se ven viajar: el tráfico de fondo y el del ping. */

import * as THREE from 'three';
import { createBrush } from '../engine/brush.js';
import { createCanvasTexture } from '../engine/surface.js';
import { seededRandom } from '../lib/random.js';

export function createPackets({ site, links, activeLink, reducedMotion }) {
  const boxTexture = createCanvasTexture(32, 32, (ctx) => { const b = createBrush(ctx, 32, 32, 3); b.fill('#f4f4f4'); b.specks(60, 0.2); ctx.fillStyle = 'rgba(0,0,0,.28)'; ctx.fillRect(13, 0, 6, 32); ctx.strokeStyle = 'rgba(0,0,0,.6)'; ctx.lineWidth = 2; ctx.strokeRect(0, 0, 32, 32); });
  const MAX = 48;
  const packets = new THREE.InstancedMesh(new THREE.BoxGeometry(0.026, 0.02, 0.026), new THREE.MeshBasicMaterial({ map: boxTexture }), MAX);
  packets.frustumCulled = false;
  site.add(packets);
  const matrix = new THREE.Matrix4(), p = new THREE.Vector3(), color = new THREE.Color();
  const traffic = [];
  const rand = seededRandom(8);
  for (const id of links.keys()) for (let i = 0; i < 2; i++) traffic.push({ id, t: rand(), speed: 0.16 + rand() * 0.1, back: i === 1 });
  let ping = null; // { path, t, length, resolve, reply }
  const chase = { position: new THREE.Vector3(), direction: new THREE.Vector3(1, 0, 0), active: false, ride: false }; // para la cámara que sigue al paquete

  function place(dt) {
    let n = 0;
    const put = (position, size, r, g, b) => {
      if (n >= MAX) return;
      matrix.makeScale(size, size, size).setPosition(position);
      packets.setMatrixAt(n, matrix);
      packets.setColorAt(n++, color.setRGB(r, g, b));
    };
    for (const item of traffic) {
      const l = activeLink(item.id);
      if (!l) continue;
      item.t = (item.t + dt * item.speed / Math.max(l.length, 0.3)) % 1;
      l.path.getPointAt(item.back ? 1 - item.t : item.t, p);
      put(p, 0.42, 0.4, 0.6, 0.35);
    }
    if (ping) {
      ping.t = Math.min(1, ping.t + dt * (reducedMotion.matches ? 99 : 0.62) / Math.max(ping.length, 0.12));
      ping.path.getPointAt(ping.t, chase.position);
      ping.path.getTangentAt(ping.t, p);
      if (Math.hypot(p.x, p.z) > 0.3) chase.direction.set(p.x, 0, p.z).normalize();
      chase.position.add(site.position); chase.active = true;
      for (let i = 0; i < 7; i++) {
        const t = ping.t - (i * 0.022) / Math.max(ping.length, 0.12);
        if (t < 0) break;
        ping.path.getPointAt(t, p);
        p.y += 0.022;
        put(p, (1.15 - i * 0.14) * (chase.ride ? 0.36 : 1), // montado en el paquete, se achica para no tapar la vista
           ...(ping.reply ? [0.3, 0.95, 0.25] : [0.95, 0.62, 0.3]));
      }
      if (ping.t >= 1) { const { resolve } = ping; ping = null; resolve(); }
    }
    packets.count = n;
    packets.instanceMatrix.needsUpdate = true;
    if (packets.instanceColor) packets.instanceColor.needsUpdate = true;
  }

  /** Manda el paquete del ping por un camino; se resuelve cuando llega. */
  function hop(path, reply = false) {
    return new Promise((resolve) => { ping = { path, t: 0, length: path.getLength(), resolve, reply }; });
  }
  /** Da por llegado el paquete en vuelo. */
  function drop() { if (ping) { const { resolve } = ping; ping = null; resolve(); } }

  return { chase, place, hop, drop };
}
