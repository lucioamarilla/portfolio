/* Lo que se toca con el puntero: selector, carteles y la marca en el piso. */

import * as THREE from 'three';
import { createLabels } from '../controls/labels.js';
import { createPicker } from '../controls/picker.js';
import { SITE } from '../network/layout.js';

export function createPicking({ state, ui, canvas, camera, scene, walker, sound, card, power, floorFan, door, interactive, enter, use, cancelUse, visitNode }) {
  const marker = new THREE.Mesh(new THREE.RingGeometry(0.09, 0.13, 12).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: 0xe6d29a, transparent: true, depthWrite: false }));
  marker.visible = false;
  scene.add(marker);
  let markerLife = 0;
  const placeScale = () => (state.place === 'site' ? SITE.person : 1);

  /** name es null cuando se toca un lugar vacío: el personaje camina hasta ahí. */
  function onPick(name) {
    if (state.mode === 'start') { if (name) enter(); return; }
    if (state.mode !== 'room' && state.mode !== 'network') return;
    if (name) { sound.select(); if (state.mode === 'network') visitNode(name); else use(name); return; }
    if (card.isOpen) { card.close(); return; }
    const point = picker.ground(walker.position.y);
    if (!point) return;
    cancelUse();
    state.chasing = state.chaseAllowed = false;
    walker.goTo(point.x, point.z);
    marker.position.copy(point); marker.position.y += 0.018 * placeScale();
    markerLife = 1;
  }

  function labelText(name) {
    if (name === 'Door') return ui.start.enter;
    if (name.startsWith('Drawer')) return ui.labels.Drawer[state.drawers[name] ? 1 : 0];
    if (name === 'Floor_Fan') return ui.labels.Floor_Fan[floorFan.userData.on ? 1 : 0];
    const text = ui.labels[name];
    if (typeof text === 'string') return text;
    return text[Number(['Lamp', 'Window'].includes(name) ? Boolean(state.nightGoal) : !power.isOff)];
  }

  const picker = createPicker({ canvas, camera, isEnabled: () => ['room', 'network', 'start'].includes(state.mode), onSelect: onPick });
  const labels = createLabels(new Map([['Door', door], ...interactive]), { camera, text: labelText, onSelect: (name) => { if (name === 'Door') enter(); else onPick(name); } });

  function updateMarker(dt) {
    if (markerLife <= 0) return;
    markerLife = walker.busy ? Math.max(0.35, markerLife - dt * 1.2) : Math.max(0, markerLife - dt * 3);
    marker.visible = markerLife > 0;
    marker.material.opacity = markerLife;
    marker.scale.setScalar(placeScale() * (0.85 + 0.25 * Math.sin(state.time * 6)) * (1 + markerLife * 0.4));
  }

  return { picker, labels, onPick, updateMarker, get markerActive() { return markerLife > 0; } };
}
