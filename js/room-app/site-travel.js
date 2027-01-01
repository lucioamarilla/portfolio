/* Ida y vuelta entre el cuarto y la planta, y los paseos dentro de ella. */

import { BUILD } from '../character/body.js';
import { U } from '../engine/uniforms.js';
import { $, show } from '../lib/dom.js';
import { lerp } from '../lib/math.js';
import { SITE } from '../network/layout.js';
import { LAYOUT } from '../room/layout.js';
import { SPOTS } from './spots.js';

export function createSiteTravel({ state, ui, camera, composer, world, surface, character, worn, music, walker, follow, rig, sound, card, network, roomArea, tween, travel,
  followPose, switchPose, setMode, showHint, aimSun, slideChair, leaveSeat, loader }) {
  const R = LAYOUT.room;
  const fade = composer.final.uniforms.uFade;
  const fadeTo = (value, seconds) => { const from = fade.value; return tween(seconds, (t) => { fade.value = lerp(from, value, t); }); };

  function moveTo(next) {
    state.place = next;
    const site = next === 'site';
    world.visible = !site;
    network.site.visible = site;
    camera.near = site ? 0.006 : 0.05;
    U.uShadowTune.value.set(...(site ? [0.002, 0.0011, 0.0004] : [0.012, 0.0032, 0.0012]));
    character.material.userData.setGround(site ? network.ground : surface('Floor'));
    worn.visible = worn.visible && !site || (site && music.playing);
    character.setBodyVisible(true);
    character.pose.sit = 0; state.seated = 0;
    Object.assign(character.pose.reach, { L: null, R: null }); // las manos sueltan el teclado
    Object.assign(character.pose.reachAmount, { L: 0, R: 0 });
    if (site) {
      const [x, z, heading] = SITE.start;
      walker.place(network.area, x, z, heading);
      follow.configure({ scale: SITE.person, distance: 3.2, height: BUILD.eyes - 0.04, bounds: null, rects: network.area.rects, ceiling: Infinity });
    } else {
      walker.place(roomArea, ...SPOTS.Switch.stand, 0);
      slideChair(0);
      follow.configure({ scale: 1, distance: 2.45, height: BUILD.eyes - 0.06, bounds: roomArea.bounds, rects: [], ceiling: R.height });
    }
    follow.snap();
    follow.update(0, true);
    aimSun();
  }

  async function openNetwork(target = null) {
    if (state.mode !== 'room' && state.mode !== 'seated') return;
    const start = async () => {
      setMode('moving');
      card.close();
      show('hint', false);
      sound.whoosh();
      rig.go(switchPose, { duration: travel(1.05) });
      await tween(0.7, () => {});
      await fadeTo(0, 0.32);
      while (!loader.siteReady) loader.bakeSite(1e4);
      moveTo('site');
      rig.go(followPose, { duration: 0 });
      $('stand').textContent = ui.network.back;
      network.open();
      await fadeTo(1, 0.6);
      setMode('network');
      show('stand', true);
      if (target) network.ping(target); else showHint();
    };
    if (state.mode === 'seated') leaveSeat(start); else start();
  }

  async function closeNetwork() {
    if (state.mode !== 'network') return;
    setMode('moving');
    state.chasing = state.chaseAllowed = false;
    show('stand', false);
    show('hint', false);
    network.close();
    $('net-toggle').hidden = true;
    sound.whoosh();
    await fadeTo(0, 0.35);
    moveTo('room');
    $('stand').textContent = ui.stand;
    rig.go(followPose, { duration: 0 });
    await fadeTo(1, 0.45);
    setMode('room');
  }

  /** Camina hasta un edificio de la planta y muestra sus datos. */
  function visitNode(id) {
    if (state.mode !== 'network') return;
    const { stand: [x, z], look } = network.nodes.get(id);
    state.chasing = state.chaseAllowed = false;
    const arrived = () => {
      if (follow.first) follow.lookAt({ x: look[0], y: network.nodes.get(id).top * 0.55, z: look[1] });
      else tween(0.3, () => walker.turnTo(look[0], look[1], 0.016, 12));
    };
    network.select(id);
    network.setPanel(true);
    if (Math.hypot(walker.position.x - x, walker.position.z - z) < 0.02) arrived(); else walker.goTo(x, z, arrived);
  }

  return { moveTo, openNetwork, closeNetwork, visitNode };
}
