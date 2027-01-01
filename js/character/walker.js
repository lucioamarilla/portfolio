/* Control del personaje. */

import { damp, wrapAngle } from '../lib/math.js';

/** Mueve al personaje con teclas, palanca táctil o hacia un punto tocado. */
export function createWalker(character, { onStep, isFirst }) {
  const { root } = character;
  const keys = new Set(), stick = { x: 0, y: 0 };
  const KEYS = { KeyW: [0, -1], ArrowUp: [0, -1], KeyS: [0, 1], ArrowDown: [0, 1], KeyA: [-1, 0], ArrowLeft: [-1, 0], KeyD: [1, 0], ArrowRight: [1, 0] };
  let area = null, path = [], arrive = null, speed = 0, enabled = false, course = 0;

  window.addEventListener('keydown', (e) => {
    if (!enabled || e.ctrlKey || e.metaKey || e.altKey || /INPUT|SELECT|TEXTAREA/.test(e.target.tagName)) return;
    if (KEYS[e.code]) { keys.add(e.code); e.preventDefault(); }
    if (e.key === 'Shift') keys.add('Shift');
  });
  window.addEventListener('keyup', (e) => { keys.delete(e.code); if (e.key === 'Shift') keys.delete('Shift'); });
  window.addEventListener('blur', () => keys.clear());

  return {
    stick,
    get position() { return root.position; },
    get heading() { return root.rotation.y; },
    /** Dirección en la que avanza, que en primera persona puede no ser hacia donde mira. */
    get course() { return course; },
    get bob() { return Math.abs(Math.cos(character.pose.phase)) * Math.min(1, character.pose.walk); },
    /** Giro pedido con las flechas en primera persona: -1, 0 o 1. */
    get spin() { return isFirst() ? Number(keys.has('ArrowLeft')) - Number(keys.has('ArrowRight')) : 0; },
    get moving() { return speed > 0.05; },
    get busy() { return path.length > 0; },
    get steering() { return keys.size > 0 || Math.hypot(stick.x, stick.y) > 0.15; },
    set enabled(value) { enabled = value; if (!value) { keys.clear(); stick.x = stick.y = 0; path = []; arrive = null; } },
    get enabled() { return enabled; },
    place(next, x, z, heading) {
      area = next;
      root.position.set(x, area.y, z);
      root.rotation.y = heading;
      root.scale.setScalar(area.scale);
      path = []; arrive = null; speed = 0;
    },
    stop() { path = []; arrive = null; },
    /** Camina hasta un punto; `done` se llama solo si llega. */
    goTo(x, z, done = null) {
      path = area.path([root.position.x, root.position.z], [x, z]);
      arrive = done;
    },
    turnTo(x, z, dt, rate = 10) {
      const goal = Math.atan2(root.position.x - x, root.position.z - z);
      root.rotation.y += wrapAngle(goal - root.rotation.y) * (1 - Math.exp(-rate * dt));
      return Math.abs(wrapAngle(goal - root.rotation.y));
    },
    update(dt, time, yaw) {
      let dx = 0, dz = 0, wish = 0;
      if (enabled) {
        let ix = stick.x, iz = stick.y;
        for (const k of keys) if (KEYS[k] && !(isFirst() && KEYS[k][0] && k.startsWith('Arrow'))) { // en primera persona las flechas giran
           ix += KEYS[k][0]; iz += KEYS[k][1]; }
        const size = Math.hypot(ix, iz);
        if (size > 0.15) {
          path = []; arrive = null;
          wish = Math.min(1, size) * (keys.has('Shift') ? 1.6 : 1);
          dx = (ix * Math.cos(yaw) + iz * Math.sin(yaw)) / size;
          dz = (-ix * Math.sin(yaw) + iz * Math.cos(yaw)) / size;
        }
      }
      const { position } = root;
      if (path.length) {
        const [tx, tz] = path[0], d = Math.hypot(tx - position.x, tz - position.z);
        if (d < (0.045 + speed * area.pace * dt * 1.2) * area.scale) {
          path.shift();
          if (!path.length) { position.x = tx; position.z = tz; const done = arrive; arrive = null; done?.(); }
        } else { // al aire libre, los tramos largos los hace corriendo
          dx = (tx - position.x) / d; dz = (tz - position.z) / d; wish = path.length > 1 || d > 0.6 * area.scale ? (area.pace > 1 ? 1.75 : 1.25) : 0.85; }
      }
      speed = damp(speed, wish, wish ? 9 : 14, dt);
      if (wish) {
        const step = speed * 1.75 * area.pace * area.scale * dt, free = path.length > 0;
        const nx = position.x + dx * step, nz = position.z + dz * step;
        if (free || !area.blocked(nx, nz)) { position.x = nx; position.z = nz; }
        else if (!area.blocked(nx, position.z)) position.x = nx; // se desliza contra lo que choca
        else if (!area.blocked(position.x, nz)) position.z = nz;
        course = Math.atan2(-dx, -dz);
        if (!isFirst()) root.rotation.y += wrapAngle(course - root.rotation.y) * (1 - Math.exp(-11 * dt));
      }
      if (isFirst() && (enabled || path.length)) root.rotation.y += wrapAngle(yaw - root.rotation.y) * (1 - Math.exp(-16 * dt));
      if (character.update(dt, time, wish ? speed : 0)) onStep();
      return Boolean(wish);
    }
  };
}
