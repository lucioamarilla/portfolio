/* Cámara del personaje. */

import * as THREE from 'three';
import { BUILD } from '../character/body.js';
import { createPose } from './pose.js';
import { easeInOut } from '../lib/ease.js';
import { clamp, damp, lerp, wrapAngle } from '../lib/math.js';

/** Cámara del personaje: desde sus ojos (primera persona) o detrás de él (tercera).
    Se gira arrastrando; con la rueda o dos dedos se acerca, y al llegar al límite cambia de vista. */
export function createFollowCamera(canvas, camera, walker, { onView }) {
  const goal = { yaw: 0, pitch: 0.24, zoom: 1 }, now = { ...goal };
  const pose = createPose(), head = new THREE.Vector3(), offset = new THREE.Vector3();
  const pointers = new Map();
  let pinch = 0, enabled = false, idle = 9, close = 1, push = 0;
  let first = true, blend = 1; // blend: 1 = primera persona, 0 = tercera
  const eyes = createPose(), forward = new THREE.Vector3();
  let setup = { distance: 2.2, height: BUILD.eyes - 0.06, scale: 1, bounds: null, rects: [], pitch: [-0.12, 1.1], ceiling: Infinity };

  function zoomBy(factor) {
    // Pasarse del límite de acercamiento es entrar en los ojos del personaje, y al revés
    const beyond = first ? Math.max(0, Math.log(factor)) : goal.zoom <= 0.56 ? Math.max(0, -Math.log(factor)) : 0;
    push = beyond ? push + beyond : 0;
    if (push > 0.22) { push = 0; onView(!first); return; }
    if (!first) goal.zoom = clamp(goal.zoom * factor, 0.55, 1.7);
  }
  const spread = () => { const [a, b] = [...pointers.values()]; return Math.hypot(a.x - b.x, a.y - b.y); };
  canvas.addEventListener('pointerdown', (e) => {
    if (!enabled) return;
    pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
    if (pointers.size === 2) pinch = spread();
  });
  window.addEventListener('pointermove', (e) => {
    const p = pointers.get(e.pointerId);
    if (!p || !enabled) return;
    const dx = e.clientX - p.x, dy = e.clientY - p.y;
    p.x = e.clientX; p.y = e.clientY;
    if (pointers.size === 2) { const d = spread(); if (pinch) zoomBy(pinch / d); pinch = d; return; }
    goal.yaw -= dx * 0.006;
    goal.pitch = clamp(goal.pitch + dy * 0.0045, ...(first ? [-1.1, 1.25] : setup.pitch));
    if (Math.abs(dx) + Math.abs(dy) > 1) idle = 0;
  });
  const release = (e) => { pointers.delete(e.pointerId); pinch = 0; };
  window.addEventListener('pointerup', release);
  window.addEventListener('pointercancel', release);
  canvas.addEventListener('wheel', (e) => { if (!enabled) return; e.preventDefault(); zoomBy(Math.exp(clamp(e.deltaY, -120, 120) * 0.0012)); }, { passive: false });

  /** Fracción del recorrido cabeza -> cámara que queda libre de paredes y edificios. */
  function freeFraction() {
    let t = 1;
    const { bounds, rects, scale, ceiling } = setup, margin = 0.14 * scale;
    if (bounds) {
      const limit = (from, d, low, high) => { if (d < 0) t = Math.min(t, Math.max(0, (low + margin - from) / d)); if (d > 0) t = Math.min(t, Math.max(0, (high - margin - from) / d)); };
      limit(head.x, offset.x, bounds[0], bounds[1]);
      limit(head.z, offset.z, bounds[2], bounds[3]);
      if (offset.y > 0) t = Math.min(t, (ceiling - margin - head.y) / offset.y);
    }
    for (let i = 2; i <= 14 && rects.length; i++) {
      const k = i / 14 * t, x = head.x + offset.x * k, z = head.z + offset.z * k, y = head.y + offset.y * k;
      if (rects.some(([x0, x1, z0, z1, top]) => x > x0 - margin && x < x1 + margin && z > z0 - margin && z < z1 + margin && y < top)) return Math.max(0.12, (i - 1) / 14 * t);
    }
    return t;
  }

  return {
    pose, goal, now,
    get yaw() { return now.yaw; },
    get first() { return first; },
    /** Cuánto de primera persona hay en este instante, de 0 a 1. */
    get blend() { return blend; },
    setFirst(value, instant = false) {
      first = value;
      goal.pitch = value ? 0.08 : 0.24; goal.zoom = 1;
      if (instant) { blend = Number(value); now.pitch = goal.pitch; now.zoom = 1; }
    },
    /** En primera persona, dirige la mirada hacia un punto. */
    lookAt(point) {
      const dx = point.x - walker.position.x, dz = point.z - walker.position.z;
      goal.yaw = Math.atan2(-dx, -dz);
      goal.pitch = clamp(Math.atan2(walker.position.y + setup.height * setup.scale - point.y, Math.hypot(dx, dz)), -0.6, 0.72);
      idle = 0;
    },
    turn(amount) { goal.yaw += amount; idle = 0; },
    /** Distancia real al personaje, como fracción de la deseada. */
    get closeness() { return close; },
    set enabled(value) { enabled = value; if (!value) pointers.clear(); },
    configure(next) { setup = { ...setup, ...next }; },
    /** Salta detrás del personaje, sin transición. */
    snap(pitch = first ? 0.06 : 0.24) { goal.yaw = now.yaw = walker.heading; goal.pitch = now.pitch = pitch; goal.zoom = now.zoom = 1; close = 1; },
    update(dt, still) {
      const { scale } = setup;
      idle += dt;
      // Caminando y sin tocar la cámara, se acomoda sola detrás
      if (first && walker.busy) goal.yaw += wrapAngle(walker.course - goal.yaw) * (1 - Math.exp(-5 * dt)); // caminando solo, mira hacia dónde va
      else if (!first && walker.moving && idle > 1.1) goal.yaw += wrapAngle(walker.heading - goal.yaw) * (1 - Math.exp(-(walker.busy ? 1.7 : 1.1) * dt)) * Math.abs(Math.cos(wrapAngle(walker.heading - goal.yaw) / 2));
      now.yaw += wrapAngle(goal.yaw - now.yaw) * (still ? 1 : 1 - Math.exp(-(first ? 18 : 12) * dt));
      for (const k of ['pitch', 'zoom']) now[k] = still ? goal[k] : damp(now[k], goal[k], 11, dt);
      const narrow = camera.aspect < 1;
      head.copy(walker.position); head.y += setup.height * scale;
      offset.set(Math.sin(now.yaw) * Math.cos(now.pitch), Math.sin(now.pitch), Math.cos(now.yaw) * Math.cos(now.pitch)).multiplyScalar(setup.distance * now.zoom * scale * (narrow ? 1.15 : 1));
      const free = freeFraction();
      close = free < close ? free : damp(close, free, 5, dt); // se acerca al instante y se aleja de a poco
      if (still) close = free;
      pose.position.copy(head).addScaledVector(offset, close);
      pose.position.y += (1 - close) * 0.32 * scale;
      if (setup.ceiling < Infinity) pose.position.y = Math.min(pose.position.y, setup.ceiling - 0.12 * scale);
      // Mira un poco por delante y hacia el costado: el personaje no tapa lo que tiene enfrente
      pose.target.copy(head).addScaledVector(offset, -0.35);
      pose.target.y = head.y - Math.sin(now.pitch) * 0.55 * scale + (1 - close) * 0.1 * scale;
      const side = (narrow ? 0.14 : 0.42) * scale;
      for (const v of [pose.position, pose.target]) { v.x += Math.cos(now.yaw) * side * close; v.z -= Math.sin(now.yaw) * side * close; }
      if (setup.bounds) { // el corrimiento lateral tampoco puede atravesar una pared
        const [x0, x1, z0, z1] = setup.bounds, m = 0.16 * scale;
        pose.position.x = clamp(pose.position.x, x0 + m, x1 - m); pose.position.z = clamp(pose.position.z, z0 + m, z1 - m);
      }
      Object.assign(pose, { fov: narrow ? 66 : 55, shiftX: 0, shiftY: 0 });

      // Primera persona: la cámara va en los ojos, con un balanceo leve al caminar
      blend = still ? Number(first) : damp(blend, Number(first), 7, dt);
      if (Math.abs(blend - Number(first)) < 0.002) blend = Number(first);
      if (blend > 0) {
        forward.set(-Math.sin(now.yaw) * Math.cos(now.pitch), -Math.sin(now.pitch), -Math.cos(now.yaw) * Math.cos(now.pitch));
        eyes.position.copy(walker.position);
        eyes.position.y += (setup.height + 0.06 + (still ? 0 : walker.bob * 0.022)) * scale;
        eyes.position.x -= Math.sin(now.yaw) * 0.12 * scale; eyes.position.z -= Math.cos(now.yaw) * 0.12 * scale;
        eyes.target.copy(eyes.position).addScaledVector(forward, scale);
        const k = easeInOut(blend);
        pose.position.lerp(eyes.position, k);
        pose.target.lerp(eyes.target, k);
        pose.fov = lerp(pose.fov, narrow ? 80 : 68, k);
      }
      return pose;
    }
  };
}
