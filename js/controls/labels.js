/* Cartel sobre el objeto señalado o al alcance. */

import * as THREE from 'three';
import { $, el, isTouch } from '../lib/dom.js';
import { clamp } from '../lib/math.js';

/** Cartel sobre el objeto señalado o el que está al alcance. También es un botón. */
export function createLabels(objects, { camera, text, onSelect }) {
  const label = $('label'), layer = $('hotspots');
  const key = el('kbd', {}, 'E'), caption = el('span', {});
  const box = new THREE.Box3(), v = new THREE.Vector3();
  const anchors = new Map(), dots = new Map();
  let shown = null, focused = null;
  label.append(key, caption);
  label.addEventListener('click', () => { if (shown) onSelect(shown); });
  // Los mismos objetos, para recorrer con Tab
  objects.forEach((object, name) => {
    const dot = el('button', { type: 'button', class: 'hotspot', onclick: () => onSelect(name), onfocus: () => { focused = dot.matches(':focus-visible') ? name : null; }, onblur: () => { focused = null; } });
    dots.set(name, dot);
    layer.append(dot);
  });

  function anchor(name) {
    if (!anchors.has(name)) {
      box.setFromObject(objects.get(name));
      anchors.set(name, box.getCenter(new THREE.Vector3()).setY(Math.min(box.max.y + 0.05, 2.1)));
    }
    return anchors.get(name);
  }

  return {
    get focused() { return focused; },
    refresh() {
      dots.forEach((dot, name) => dot.setAttribute('aria-label', text(name)));
      if (shown) caption.textContent = text(shown);
    },
    setActive(active) { layer.inert = !active; if (!active) focused = null; },
    update(name, near) {
      if (name !== shown) {
        shown = name;
        if (name) caption.textContent = text(name);
        label.classList.toggle('is-visible', Boolean(name));
      }
      if (!name) return;
      key.hidden = !near || isTouch.matches;
      v.copy(anchor(name)).project(camera);
      if (v.z > 1) { v.x = -v.x; v.y = -1; } // quedó detrás de la cámara
      const w = window.innerWidth, h = window.innerHeight, half = label.offsetWidth / 2 + 10;
      const x = clamp((v.x + 1) / 2 * w, half, w - half), y = clamp((1 - v.y) / 2 * h - 12, 112, h - 60);
      label.style.transform = `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px) translate(-50%, -100%)`;
    }
  };
}
