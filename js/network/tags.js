/* Los nombres que flotan sobre edificios y equipos. */

import * as THREE from 'three';
import { $, el } from '../lib/dom.js';
import { SITE } from './layout.js';

export function createTags({ camera, site, nodes, devices, names, onPick }) {
  const layer = $('net-labels'), tags = new Map(), deviceTags = new Map();
  nodes.forEach((node, id) => {
    const tag = el('button', { type: 'button', class: 'tag', onclick: () => onPick(id) }, node.data.name);
    tags.set(id, tag);
    layer.append(tag);
  });
  for (const name of names) {
    const tag = el('span', { class: 'tag device' }, name);
    deviceTags.set(name, tag);
    layer.append(tag);
  }
  const p = new THREE.Vector3();

  function place(selected) {
    const w = window.innerWidth, h = window.innerHeight;
    const put = (tag, point, anchor) => {
      p.copy(point).applyMatrix4(site.matrixWorld).project(camera);
      tag.style.display = p.z > 1 ? 'none' : ''; // quedó detrás de la cámara
      tag.style.transform = `translate(${((p.x + 1) / 2 * w).toFixed(1)}px, ${((1 - p.y) / 2 * h).toFixed(1)}px) ${anchor}`;
    };
    const v = new THREE.Vector3();
    // Del más cercano al más lejano: un nombre que taparía a otro no se muestra
    const taken = [], ray = new THREE.Ray(), hit = new THREE.Vector3();
    /** ¿Hay otro edificio en el medio? */
    const covered = (id, node, d) => {
      ray.set(camera.position, v.copy(node.group.position).setY(node.top).sub(camera.position).normalize());
      return [...nodes].some(([other, { box }]) => other !== id && box && ray.intersectBox(box, hit) && hit.distanceTo(camera.position) < d - 0.1);
    };
    [...nodes].map(([id, node]) => ({ id, node, d: camera.position.distanceTo(v.copy(node.group.position).applyMatrix4(site.matrixWorld)) })).sort((a, b) => a.d - b.d).forEach(({ id, node, d }) => {
      const tag = tags.get(id);
      put(tag, v.copy(node.group.position).setY(node.top + 0.05), 'translate(-50%, -100%)');
      const x = (p.x + 1) / 2 * w, y = (1 - p.y) / 2 * h, half = tag.textContent.length * 4.6 + 12;
      const hidden = p.z > 1 || d > 2.3 || covered(id, node, d) || taken.some((t) => Math.abs(t.x - x) < t.half + half && Math.abs(t.y - y) < 30);
      if (!hidden || id === selected) taken.push({ x, y, half }); else tag.style.display = 'none';
    });
    // Los equipos del rack solo se nombran de cerca
    const close = camera.position.distanceTo(v.set(SITE.rack[0], 0.2, SITE.rack[1])) < 0.95;
    layer.classList.toggle('is-close', close);
    if (close) deviceTags.forEach((tag, name) => put(tag, v.copy(devices[name]).setX(SITE.rack[0] - 0.12), 'translate(-100%, -50%)'));
  }

  return {
    tags, place,
    highlight: (name) => deviceTags.forEach((tag, key) => tag.classList.toggle('is-active', key === name)),
    setVisible: (on) => layer.classList.toggle('is-visible', on),
    setNear(id) { tags.forEach((tag, key) => tag.classList.toggle('is-near', key === id)); },
    setActive(id) { tags.forEach((tag, key) => tag.classList.toggle('is-active', key === id)); }
  };
}
