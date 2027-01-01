/* ---------- Carga ----------
   Primero la luz del cuarto. La de la planta se calcula después, mientras no pasa nada
   en pantalla; si se entra antes de que termine, se completa con la pantalla en negro. */

import * as THREE from 'three';
import { createBaker } from '../engine/baker.js';
import { bakeUniform } from '../engine/uniforms.js';
import { $ } from '../lib/dom.js';
import { SITE, siteBake } from '../network/layout.js';
import { roomEmitters } from '../room/emitters.js';

export function createLoader({ state, renderer, scene, world, character, network }) {
  function load(onReady) {
    character.root.visible = false;
    const baker = createBaker(renderer, scene, world, { bake: bakeUniform, center: new THREE.Vector3(0.35, 1.1, 2.6), radius: 4.1, emitters: roomEmitters(scene) });
    (function step() {
      if (baker.run(24)) { onReady(); return; }
      $('progress').style.setProperty('--progress', baker.progress.toFixed(3));
      requestAnimationFrame(step);
    })();
  }

  let siteBaker = null, siteReady = false;
  function bakeSite(budget) {
    if (siteReady || state.place === 'site') return;
    const shown = character.root.visible;
    world.visible = character.root.visible = false;
    network.site.visible = true;
    if (!siteBaker) {
      network.paintSky(renderer);
      siteBaker = createBaker(renderer, scene, network.site, { bake: siteBake, center: new THREE.Vector3(...SITE.origin), radius: 2.3, directions: 72 });
    } else siteReady = siteBaker.run(budget);
    network.site.visible = false;
    world.visible = true; character.root.visible = shown;
  }

  return { load, bakeSite, get siteReady() { return siteReady; } };
}
