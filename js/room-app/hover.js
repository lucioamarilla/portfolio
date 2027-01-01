/* Qué hay al alcance o señalado: cartel, brillo y hacia dónde mira la cabeza. */

import * as THREE from 'three';
import { U } from '../engine/uniforms.js';
import { clamp, damp, wrapAngle } from '../lib/math.js';
import { SPOTS } from './spots.js';
import { middle } from './world.js';

export function createHover({ state, canvas, walker, follow, sound, picker, labels, network, door, interactive, siteObjects }) {
  const middles = new Map([...interactive].map(([name, object]) => [name, middle(object)]));
  /** Lo que el personaje tiene al alcance. */
  function findNear() {
    let best = null, score = Infinity;
    const { x, z } = walker.position;
    const check = (name, [sx, sz], reach, at) => {
      const d = Math.hypot(sx - x, sz - z);
      if (d >= reach) return;
      // En primera persona cuenta sobre todo lo que se está mirando
      const angle = follow.first ? Math.abs(wrapAngle(Math.atan2(x - at.x, z - at.z) - follow.yaw)) : 0;
      if (angle > 0.75) return;
      const total = d + angle * reach * 1.6;
      if (total < score) { score = total; best = name; }
    };
    if (state.mode === 'room' && !walker.busy) for (const [name, spot] of Object.entries(SPOTS)) if (spot.near !== false) check(name, spot.stand, follow.first ? 0.75 : 0.55, middles.get(name));
    if (state.mode === 'network' && !walker.busy) network.nodes.forEach((node, id) => check(id, node.stand, 0.13, { x: node.look[0], z: node.look[1] }));
    return best;
  }

  let boost = 0, lit = null;
  const lighten = (renderer, scene, camera, geometry, material) => { U.uBoost.value = boost; material.uniformsNeedUpdate = true; };
  const restore = (renderer, scene, camera, geometry, material) => { U.uBoost.value = 0; material.uniformsNeedUpdate = true; };
  const nothing = () => {};
  function setLit(object, on) {
    object.traverse((o) => { if (o.isMesh && o.material.uniforms?.uBoost) { o.onBeforeRender = on ? lighten : nothing; o.onAfterRender = on ? restore : nothing; } });
  }

  function hover(dt) {
    const pointed = labels.focused ?? picker.current();
    if (pointed !== state.hovered) {
      state.hovered = pointed;
      if (pointed) sound.hover();
      canvas.classList.toggle('is-hover', Boolean(pointed));
    }
    const near = state.near = findNear();
    const name = pointed ?? near ?? (state.mode === 'start' ? 'Door' : null);
    const object = state.mode === 'network' ? siteObjects.get(name ?? network.selected) : name === 'Door' ? door : interactive.get(name);
    if (object && object !== lit) {
      if (lit) setLit(lit, false);
      setLit(object, true);
      lit = object;
    }
    boost = damp(boost, object && !state.chasing ? (pointed ? 0.9 : 0.55) : 0, 14, dt);
    labels.update(state.mode === 'room' || (state.mode === 'start' && labels.focused) ? name : null, name === near);
    network.setNear(state.mode === 'network' ? near : null);
  }

  /** La cabeza sigue lo que hay al alcance o lo que se señala. */
  const gaze = new THREE.Vector3();
  function lookAngle() {
    if (follow.first) return 0;
    const name = state.hovered ?? state.near;
    if (state.mode !== 'room' || !name || !interactive.has(name)) return 0;
    interactive.get(name).getWorldPosition(gaze);
    return clamp(wrapAngle(Math.atan2(walker.position.x - gaze.x, walker.position.z - gaze.z) - walker.heading), -0.9, 0.9);
  }

  return { hover, lookAngle };
}
