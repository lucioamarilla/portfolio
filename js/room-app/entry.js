/* La puerta de entrada: pararse enfrente, abrirla y pasar al cuarto. */

import * as THREE from 'three';
import { $ } from '../lib/dom.js';
import { easeInOut } from '../lib/ease.js';
import { lerp, saturate } from '../lib/math.js';
import { LAYOUT } from '../room/layout.js';

export function createEntry({ state, character, walker, follow, rig, sound, sun, door, hall, surface, areas, tween, travel, reducedMotion, followPose, setMode, showHint, aimSun, doorPose, doorRect }) {
  const { room: R, door: D } = LAYOUT;
  const { roomArea, doorway } = areas;

  async function enter() {
    if (state.mode !== 'start') return;
    setMode('moving');
    sound.start();
    $('start').classList.add('is-gone');
    const arrive = (x, z) => (reducedMotion.matches ? (walker.place(doorway, x, z, 0), Promise.resolve()) : new Promise((done) => walker.goTo(x, z, done)));
    const { handle } = door.userData, grip = new THREE.Vector3();
    if (follow.first) { follow.snap(0.05); rig.go(followPose, { duration: travel(1.3) }); }
    await arrive(D.x + (follow.first ? -0.06 : 0.02), R.front + 0.62);
    handle.getWorldPosition(grip); grip.x -= 0.06; grip.z += 0.1;
    character.pose.reach.R = grip;
    await tween(0.38, () => {});
    sound.door();
    await tween(0.18, (t) => door.userData.turn(t));
    state.hallGoal = 0;
    follow.configure({ distance: 2.0, bounds: null, ceiling: Infinity });
    if (!follow.first) { follow.snap(0.17); rig.go(followPose, { duration: travel(2.4) }); }
    await tween(0.95, (t) => {
      door.userData.set(easeInOut(t));
      if (t > 0.35) character.pose.reach.R = null;
      door.userData.turn(1 - saturate(t * 3));
      sun.dirty = true;
    });
    // Mientras camina, el límite de atrás se va cerrando hasta quedar la cámara adentro
    const from = walker.position.z, to = 1.8;
    const closing = () => {
      const k = easeInOut(saturate((from - walker.position.z) / (from - to)));
      follow.configure({ bounds: [R.left, R.right, R.back, lerp(from + 2.9, R.front, k)] });
    };
    state.tracking = closing;
    await arrive(D.x, to);
    state.tracking = null;
    walker.place(roomArea, D.x, to, walker.heading);
    follow.configure({ distance: 2.45, bounds: roomArea.bounds, ceiling: R.height });
    sound.shut();
    await tween(0.4, (t) => door.userData.set(1 - easeInOut(t)));
    hall.visible = false;
    aimSun();
    setMode('room');
    showHint();
  }

  function placeAtDoor() {
    if (follow.first) walker.place(doorway, D.x + 0.05, R.front + 2.3, 0); else walker.place(doorway, D.x + 0.47, R.front + 1.25, 0.4); // a la derecha, para no tapar el nombre
    sun.dirty = true;
  }

  /** Vuelve al pasillo, de frente a la puerta cerrada. Devuelve dónde quedó en la pantalla, o null si ahora no se puede. */
  function faceDoor() {
    if (!['start', 'room'].includes(state.mode)) return null;
    hall.visible = true;
    state.hallGoal = state.hallLight = 1;
    door.userData.set(0);
    character.pose.reach.L = character.pose.reach.R = null;
    character.material.userData.setGround(surface('Hall_Floor'));
    follow.setFirst(true, true);
    follow.configure({ bounds: null, ceiling: Infinity });
    placeAtDoor();
    aimSun();
    $('start').classList.add('is-gone');
    setMode('start');
    rig.go(doorPose, { duration: 0 });
    return doorRect();
  }

  // El piso que ilumina al personaje cambia al cruzar la puerta
  const basePlace = walker.update.bind(walker);
  walker.update = (dt, t, yaw) => {
    const before = walker.position.z, moved = basePlace(dt, t, yaw);
    if (state.place === 'room' && before >= R.front !== walker.position.z >= R.front) character.material.userData.setGround(surface(walker.position.z >= R.front ? 'Hall_Floor' : 'Floor'));
    return moved;
  };

  return { enter, placeAtDoor, faceDoor };
}
