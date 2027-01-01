/* Encuadres: puerta, sillón, switch y la cámara que sigue al paquete durante un ping. */

import * as THREE from 'three';
import { BUILD } from '../character/body.js';
import { createPose } from '../controls/pose.js';
import { LAYOUT } from '../room/layout.js';

export function createCameras({ state, camera, rig, follow, walker, network, networkSwitch, reducedMotion, travel }) {
  const startState = createPose(), chaseState = createPose(), switchState = createPose();
  const D = LAYOUT.door, R = LAYOUT.room;
  const followPose = () => follow.pose, seatPose = () => state.view.pose;

  const startPose = () => { // detrás del personaje, frente a la puerta, con lugar para el título
    const wide = window.innerWidth > 760;
    if (follow.first) { // lo que ve quien está parado frente a la puerta
      startState.position.set(D.x + 0.1, BUILD.eyes - 0.03, R.front + (wide ? 2.75 : 3.1));
      startState.target.set(D.x + (wide ? 0.06 : 0.02), wide ? 1.1 : 1.12, R.front);
      return Object.assign(startState, { fov: wide ? 50 : 58, shiftX: wide ? -0.19 : 0, shiftY: wide ? 0 : 0.17 });
    }
    startState.position.set(D.x + (wide ? 0.12 : 0.1), 1.5, R.front + (wide ? 3.15 : 3.4));
    startState.target.set(D.x + (wide ? 0.04 : 0.12), 1.12, R.front);
    return Object.assign(startState, { fov: wide ? 44 : 56, shiftX: wide ? -0.2 : 0, shiftY: wide ? 0 : 0.16 });
  };

  /** De frente a la puerta, sin perspectiva hacia los costados: calza con la puerta dibujada en la página. */
  const doorPose = () => {
    startState.position.set(D.x, 1.13, R.front + R.wall + 2.7);
    startState.target.set(D.x, 1.13, R.front);
    return Object.assign(startState, { fov: 50, shiftX: 0, shiftY: 0 });
  };
  /** Dónde cae el marco de la puerta en la pantalla, en píxeles. */
  function doorRect() {
    const corner = (x, y) => { const p = new THREE.Vector3(x, y, R.front + R.wall).project(camera); return [(p.x + 1) / 2 * window.innerWidth, (1 - p.y) / 2 * window.innerHeight]; };
    const [left, top] = corner(D.x - 0.5, 2.11), [right, bottom] = corner(D.x + 0.5, 0);
    return { left, top, width: right - left, height: bottom - top };
  }

  const chaseLook = new THREE.Vector3(), chaseBack = new THREE.Vector3(0, 0, 1);
  function chasePose(dt) { // detrás del paquete o, en primera persona, montado en él
    const ride = follow.first;
    const { position, direction } = network.chase;
    chaseBack.lerp(direction, 1 - Math.exp(-3.2 * dt)).normalize();
    chaseLook.copy(position).addScaledVector(chaseBack, ride ? -0.075 : -0.36);
    chaseLook.y = position.y + (ride ? 0.042 : 0.15);
    chaseState.position.lerp(chaseLook, 1 - Math.exp(-(ride ? 16 : 6) * dt));
    chaseState.target.copy(chaseState.position).addScaledVector(chaseBack, 0.4);
    chaseState.target.y -= ride ? 0.05 : 0.13;
    chaseState.fov = ride ? 76 : 56;
    chaseState.shiftX = network.panelOpen && window.innerWidth > 900 ? 182 / window.innerWidth : 0;
    return chaseState;
  }

  const switchPose = () => { // se acerca a la boca del switch, justo antes de entrar a la red
    switchState.target.copy(networkSwitch.position).add(new THREE.Vector3(-0.03, 0.02, 0));
    switchState.position.copy(switchState.target).add(new THREE.Vector3(0, 0.01, 0.17));
    switchState.fov = 40;
    return switchState;
  };

  /** Cámara en la planta: detrás del personaje o, durante un ping, detrás del paquete. */
  function updateChase(dt) {
    if (state.chasing && (walker.steering || !network.chase.active)) { state.chasing = state.chaseAllowed = false; rig.go(followPose, { duration: travel(1.1) }); }
    else if (!state.chasing && state.chaseAllowed && network.chase.active && !walker.steering && !reducedMotion.matches) {
      state.chasing = true;
      chaseState.position.copy(camera.position); chaseBack.copy(network.chase.direction);
      rig.go(() => chaseState, { duration: 0.9 });
    }
    network.chase.ride = state.chasing && follow.first;
    if (state.chasing) chasePose(dt);
  }

  return { followPose, seatPose, startPose, doorPose, doorRect, switchPose, updateChase };
}
