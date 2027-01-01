/* Viaja de una pose a la siguiente; se puede interrumpir siempre. */

import { createPose } from './pose.js';
import { easeInOut } from '../lib/ease.js';
import { lerp } from '../lib/math.js';

export function createRig(camera) {
  const from = createPose(), now = createPose();
  let source = () => now, t = 1, duration = 1, arc = 0, onArrive = null, started = false;

  function apply() {
    camera.position.copy(now.position);
    camera.lookAt(now.target);
    camera.fov = now.fov;
    const w = window.innerWidth, h = window.innerHeight;
    if (Math.abs(now.shiftX) + Math.abs(now.shiftY) > 1e-4) camera.setViewOffset(w, h, now.shiftX * w, now.shiftY * h, w, h);
    else if (camera.view?.enabled) camera.clearViewOffset();
    camera.updateProjectionMatrix();
    camera.updateMatrixWorld();
  }

  return {
    get moving() { return t < 1; },
    /** next: función que devuelve la pose de destino (puede ir cambiando). arc: altura del salto. */
    go(next, options = {}) {
      for (const p of ['position', 'target']) from[p].copy(now[p]);
      Object.assign(from, { fov: now.fov, shiftX: now.shiftX, shiftY: now.shiftY });
      source = next;
      ({ duration = 1.5, arc = 0, onArrive = null } = options);
      t = started && duration > 0 ? 0 : 1;
      started = true;
      if (t === 1) { this.update(0); onArrive?.(); onArrive = null; }
    },
    update(dt) {
      const to = source();
      if (t < 1) t = Math.min(1, t + dt / duration);
      const k = easeInOut(t);
      if (t < 1) {
        now.position.lerpVectors(from.position, to.position, k);
        now.position.y += Math.sin(Math.PI * k) * arc;
        now.target.lerpVectors(from.target, to.target, k);
        for (const p of ['fov', 'shiftX', 'shiftY']) now[p] = lerp(from[p], to[p], k);
      } else {
        now.position.copy(to.position); now.target.copy(to.target);
        for (const p of ['fov', 'shiftX', 'shiftY']) now[p] = to[p];
      }
      apply();
      if (t === 1 && onArrive) { const done = onArrive; onArrive = null; done(); }
    }
  };
}
