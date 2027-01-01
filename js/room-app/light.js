/* La luz según la hora y el lugar, y la zona que cubre la sombra del sol. */

import * as THREE from 'three';
import { U } from '../engine/uniforms.js';
import { easeInOut } from '../lib/ease.js';
import { lerp } from '../lib/math.js';
import { AMBIENCE, LIGHT } from '../room/layout.js';

export function createLight({ state, composer, sun, power, network, lamp, hall, windowView }) {
  const mixed = new THREE.Color(), tone = new THREE.Color();
  function applyLight(beat) {
    const { place, time } = state;
    const k = easeInOut(state.night), h = place === 'room' ? easeInOut(state.hallLight) : 0;
    const { day, night: dark, hall: dim } = AMBIENCE;
    const mix = (key) => day[key].map((v, i) => lerp(lerp(v, dark[key][i], k), dim[key][i], h));
    const level = (key) => lerp(lerp(day[key], dark[key], k), dim[key], h);
    U.uSky.value.setRGB(...mix('sky')); U.uFill.value.setRGB(...mix('fill')); U.uSun.value.setRGB(...mix('sun'));
    if (place === 'site') { // al aire libre: menos exposición de día y más luna de noche
      U.uSky.value.multiplyScalar(lerp(0.8, 1, k)).lerp(tone.setRGB(0.2, 0.26, 0.42), k * 0.7);
      U.uSun.value.multiplyScalar(lerp(0.62, 1, k));
    }
    U.uLamp.value.setRGB(...LIGHT.lamp).multiplyScalar(level('lamp'));
    const { main, side, rings } = power.level;
    U.uScreen.value.setRGB(...LIGHT.screen).multiplyScalar(level('screen') * (main * 0.7 + side * 0.3) * (0.98 + Math.sin(time * 11) * 0.02));
    U.uPC.value.setRGB(...LIGHT.pc).multiplyScalar(level('pc') * (rings[0] + rings[1] + rings[2]) / 3 * (1 + beat * 0.35));
    composer.background.set(day.background).lerp(tone.set(dark.background), k).lerp(tone.set(dim.background), h);
    windowView.value = network.sky.value = k;
    lamp.userData.setLevel(k);
    hall.userData.leak.value = 1 - k * 0.6;
    network.signs.setRGB(0.78, 0.76, 0.7).lerp(tone.setRGB(0.07, 0.085, 0.13), k);
    if (place === 'site') U.uFog.value.set(lerp(0.66, 0.03, k), lerp(0.63, 0.045, k), lerp(0.53, 0.08, k), 0.16); else U.uFog.value.set(0, 0, 0, 0); // bruma al aire libre
    network.windows.color.copy(mixed.setRGB(0.09, 0.13, 0.16)).lerp(tone.setRGB(2.3, 1.45, 0.62), k);
  }

  const sunCenter = new THREE.Vector3();
  /** Qué zona cubre la sombra del sol. Se llama al cambiar de lugar, no en cada cuadro. */
  function aimSun() {
    if (state.place === 'site') sun.aim(sunCenter.set(0, 0.1, 0), 2.1);
    else if (hall.visible) sun.aim(sunCenter.set(-0.6, 1, 3.4), 5);
    else sun.aim(sunCenter.set(0.3, 0.95, 1.5), 3.2);
  }

  return { applyLight, aimSun };
}
