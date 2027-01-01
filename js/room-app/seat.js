/* El sillón: sentarse, pararse y las manos sobre teclado y mouse. */

import * as THREE from 'three';
import { show } from '../lib/dom.js';
import { easeInOut } from '../lib/ease.js';
import { damp, lerp, saturate, wrapAngle } from '../lib/math.js';
import { LAYOUT } from '../room/layout.js';
import { SPOTS } from './spots.js';

export function createSeat({ state, character, walker, follow, rig, sound, sun, power, desktop, chair, mouse, keyboard, tween, travel, followPose, seatPose, setMode }) {
  const C = LAYOUT.chair;
  const seatSpot = { x: LAYOUT.seat.x, z: LAYOUT.seat.z - 0.03 };
  const hands = { L: new THREE.Vector3(), R: new THREE.Vector3() };
  const restMouse = mouse.position.clone();
  const cursor = { x: 0, y: 0 };
  window.addEventListener('pointermove', (e) => { cursor.x = e.clientX / window.innerWidth - 0.5; cursor.y = e.clientY / window.innerHeight - 0.5; });

  function slideChair(k) {
    const { x, z } = LAYOUT.seat;
    chair.position.set(lerp(C.x, x, k), 0, lerp(C.z, z, k));
    chair.rotation.y = lerp(C.rotY, 0, k);
    sun.dirty = true;
  }

  /** Sentarse; `command` se ejecuta en la terminal apenas la PC esté lista. */
  async function sit(command = null) {
    if (state.mode !== 'room') return;
    if (command) { if (power.state === 'on') desktop.run(command); else state.pending = command; }
    setMode('sitting');
    document.body.classList.add('is-seated');
    show('hint', false);
    const from = walker.position.clone(), turn = wrapAngle(walker.heading);
    sound.step();
    const settle = tween(0.95, (t) => {
      const k = easeInOut(t);
      slideChair(k);
      walker.position.x = lerp(from.x, seatSpot.x, k);
      walker.position.z = lerp(from.z, seatSpot.z, k);
      character.root.rotation.y = lerp(turn, 0, k);
      character.pose.sit = easeInOut(saturate((t - 0.35) / 0.65));
      state.seated = saturate((t - 0.6) / 0.4);
    });
    await tween(0.55, () => {});
    sound.whoosh();
    rig.go(seatPose, { duration: travel(1.5), onArrive() {
      setMode('seated');
      show('stand', true);
      desktop.show();
    } });
    await settle;
    state.seated = 1;
  }

  /** En el monitor, el HTML se cambia por su foto y la cámara sale enseguida.
      A pantalla completa (celular), primero se desvanece la terminal. */
  function leaveSeat(then) {
    setMode('moving');
    show('stand', false);
    desktop.hide();
    document.body.classList.remove('is-seated');
    state.pending = null;
    setTimeout(then, desktop.onMonitor ? 0 : travel(220));
  }

  async function rise() {
    state.seated = 0;
    character.pose.reach.L = character.pose.reach.R = null;
    const [x, z] = SPOTS.Chair.stand;
    await tween(0.85, (t) => {
      const k = easeInOut(t);
      character.pose.sit = 1 - easeInOut(saturate(t / 0.6));
      walker.position.x = lerp(seatSpot.x, x, k);
      walker.position.z = lerp(seatSpot.z, z, k);
      slideChair(1 - k);
    });
  }

  function standUp() {
    if (state.mode !== 'seated') return;
    leaveSeat(async () => {
      sound.whoosh();
      follow.goal.yaw = follow.now.yaw = follow.first ? 0 : 0.35; follow.goal.pitch = follow.first ? 0.2 : 0.3;
      rig.go(followPose, { duration: travel(1.25) });
      await rise();
      setMode('room');
    });
  }

  /** Una tecla de la terminal: se hunde en el teclado y baja una mano. */
  function type(code) { keyboard.userData.tap(code); sound.key(); state.typing = 0.16; state.hand = 1 - state.hand; }

  function updateHands(dt) {
    state.typing = Math.max(0, state.typing - dt);
    if (state.seated < 1) return;
    const { typing, hand, mode } = state;
    const top = LAYOUT.desk.top + 0.06, tap = typing > 0 ? 0.018 : 0;
    hands.L.set(-0.175, top - (hand ? tap : 0), 0.22);
    hands.R.set(typing > 0 || mode !== 'seated' ? 0.075 : mouse.position.x, top - (hand ? 0 : tap), typing > 0 || mode !== 'seated' ? 0.22 : mouse.position.z + 0.06);
    character.pose.reach.L = hands.L;
    character.pose.reach.R = hands.R;
  }

  /** Sentado, el mouse del escritorio copia al puntero. */
  function updateMouse(dt) {
    if (state.mode !== 'seated') return;
    mouse.position.x = damp(mouse.position.x, restMouse.x + cursor.x * 0.09, 14, dt);
    mouse.position.z = damp(mouse.position.z, restMouse.z + cursor.y * 0.06, 14, dt);
  }

  return { sit, leaveSeat, standUp, slideChair, type, updateHands, updateMouse };
}
