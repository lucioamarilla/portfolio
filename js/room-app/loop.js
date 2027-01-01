/* El cuadro: qué se actualiza y cada cuánto se dibuja.
   Se dibuja a pleno solo cuando algo se mueve. Quieto, alcanza con unos pocos cuadros por segundo. */

import * as THREE from 'three';
import { U } from '../engine/uniforms.js';
import { damp } from '../lib/math.js';

export function createLoop({ state, page, renderer, camera, composer, sun, rig, walker, follow, character, network, power, music, sound, punches, floorFan, keyboard,
  tweens, reducedMotion, cameras, seat, light, hover, picking, quality, loader }) {
  let last = 0, rest = 0, awake = 0;
  const eye = new THREE.Matrix4(), lens = new THREE.Matrix4(), headAt = new THREE.Vector3();

  function wake(ms = 350) { awake = Math.max(awake, performance.now() + ms); }
  for (const type of ['pointermove', 'pointerdown', 'pointerup', 'wheel', 'keydown', 'keyup', 'click']) window.addEventListener(type, () => wake(), { passive: true, capture: true });

  /** Milisegundos hasta el próximo cuadro. */
  function interval() {
    const { mode, place } = state;
    const turned = !eye.equals(camera.matrixWorld) || !lens.equals(camera.projectionMatrix);
    eye.copy(camera.matrixWorld); lens.copy(camera.projectionMatrix);
    if (performance.now() < awake && mode !== 'seated') return 0;
    if (turned || tweens.size || rig.moving || walker.moving || walker.busy || picking.markerActive || state.typing > 0) return 0;
    if (state.night !== state.nightGoal || Math.abs(state.hallLight - state.hallGoal) > 0.004 || power.busy || state.chasing || mode === 'moving' || mode === 'sitting') return 0;
    if (place === 'site' || music.playing || floorFan.userData.moving) return 32;
    return mode === 'seated' ? 60 : 90;
  }

  function frame(now) {
    // En monitores de 120 o 144 Hz dibuja uno de cada dos
    if (now - last < (performance.now() < awake && state.mode !== 'seated' ? 11 : Math.max(11, rest - 4))) { if (rest > 40) loader.bakeSite(4); return; }
    const real = (now - last) / 1000;
    last = now;
    if (rest === 0 && state.mode !== 'seated') quality.watchQuality(real);
    step(Math.min(real, 0.1));
    rest = interval();
  }

  /** Adelanta todo `dt` segundos y dibuja. */
  function step(dt) {
    state.time += dt;
    const time = state.time;
    U.uTime.value = reducedMotion.matches ? 0 : time;

    state.night = damp(state.night, state.nightGoal, reducedMotion.matches ? 99 : 3.4, dt);
    if (Math.abs(state.night - state.nightGoal) < 0.004) state.night = state.nightGoal;
    state.hallLight = damp(state.hallLight, state.hallGoal, reducedMotion.matches ? 99 : 1.7, dt);
    const beat = music.playing && !reducedMotion.matches ? Math.max(0, Math.sin(time * 14.2)) ** 6 : 0; // ritmo de unos 135 golpes por minuto
    power.update(dt, time, beat);
    light.applyLight(beat);

    // Personaje
    tweens.update(dt);
    seat.updateHands(dt);
    character.pose.look = damp(character.pose.look, hover.lookAngle(), 6, dt);
    if (walker.spin) follow.turn(walker.spin * dt * 2);
    walker.update(dt, time, follow.yaw);
    character.head.position.y = 0.515 - beat * 0.018;
    state.tracking?.();
    punches.update(dt);
    if (state.place === 'room' && !reducedMotion.matches) floorFan.userData.update(dt);
    keyboard.userData.update(dt);
    seat.updateMouse(dt);
    picking.updateMarker(dt);

    // Cámara
    const { mode } = state;
    if (mode === 'network') cameras.updateChase(dt);
    follow.update(dt, reducedMotion.matches);
    if (state.place === 'site' && network.panelOpen && window.innerWidth > 900) follow.pose.shiftX = 182 / window.innerWidth;
    rig.update(dt);
    const inEyes = mode === 'start' ? follow.first : follow.blend > 0.55 && !state.chasing;
    const atDesk = mode === 'seated' || mode === 'sitting';
    character.setHeadVisible(!inEyes);
    character.root.visible = !(inEyes && state.place === 'room' && (mode === 'start' || (mode === 'moving' && rig.moving))) && // la cámara todavía no llegó a los ojos
      !(state.chasing && follow.first);
    if (state.place === 'room') character.setBodyVisible(mode === 'start' ? !follow.first : (inEyes && !atDesk) || camera.position.distanceTo(character.head.getWorldPosition(headAt)) > (atDesk ? 0.75 : 0.42));
    hover.hover(dt);
    if (network.site.visible) network.update(dt);
    sun.update();
    composer.render(camera);
  }

  function updateLoop() {
    if (state.mode === 'loading') return;
    if (page.isOpen) { renderer.setAnimationLoop(null); music.close(); sound.fans(0); return; }
    quality.resize();
    last = performance.now();
    renderer.setAnimationLoop(frame);
  }

  /** Una foto de lo que se ve ahora, aunque el cuarto esté tapado por la página. */
  function snapshot() {
    quality.resize();
    step(0);
    const { domElement: from } = renderer, photo = document.createElement('canvas');
    photo.width = from.width; photo.height = from.height;
    photo.getContext('2d').drawImage(from, 0, 0);
    return photo;
  }

  return { wake, updateLoop, snapshot };
}
