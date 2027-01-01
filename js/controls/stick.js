/* Palanca táctil. */

import { $ } from '../lib/dom.js';

/** Palanca para caminar en pantallas táctiles. */
export function createStick(walker) {
  const base = $('stick'), knob = base.firstElementChild;
  let id = null;
  function move(e) {
    const r = base.getBoundingClientRect(), max = r.width / 2 - 14;
    let x = e.clientX - r.left - r.width / 2, y = e.clientY - r.top - r.height / 2;
    const d = Math.hypot(x, y);
    if (d > max) { x *= max / d; y *= max / d; }
    knob.style.transform = `translate(${x}px, ${y}px)`;
    walker.stick.x = x / max; walker.stick.y = y / max;
  }
  function release(e) { if (e.pointerId !== id) return; id = null; knob.style.transform = ''; walker.stick.x = walker.stick.y = 0; }
  base.addEventListener('pointerdown', (e) => { id = e.pointerId; base.setPointerCapture(id); move(e); e.preventDefault(); });
  base.addEventListener('pointermove', (e) => { if (e.pointerId === id) move(e); });
  base.addEventListener('pointerup', release);
  base.addEventListener('pointercancel', release);
}
