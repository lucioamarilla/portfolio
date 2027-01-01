/* Usar las cosas del cuarto: caminar hasta ellas, estirar la mano y lo que hace cada una. */

import * as THREE from 'three';
import { easeInOut, easeOut } from '../lib/ease.js';
import { lerp } from '../lib/math.js';
import { SPOTS } from './spots.js';
import { middle } from './world.js';

export function createActions({ state, interactive, character, worn, mug, floorFan, walker, follow, sound, sun, card, music, power, punches, reducedMotion, tween, refreshLabels, sit, openNetwork, toggleNight }) {
  /** Estira un brazo hacia un punto. */
  async function gesture(target, seconds = 0.45, side = 'R') {
    character.pose.reach[side] = target;
    await tween(seconds, () => {});
    character.pose.reach[side] = null;
  }

  let task = 0; // cada pedido nuevo cancela el anterior
  /** Camina hasta el objeto, lo mira y lo usa. */
  function use(name) {
    if (state.mode !== 'room') return;
    const spot = SPOTS[name], id = ++task;
    const [x, z] = spot.stand;
    card.close();
    const arrived = async () => {
      if (id !== task || state.mode !== 'room') return;
      if (['Chair', 'Monitor_Main', 'Monitor_Secondary'].includes(name)) { sit(name === 'Monitor_Secondary' ? 'projects' : null); return; }
      const target = middle(interactive.get(name));
      if (follow.first) follow.lookAt(target);
      await tween(follow.first ? 0.34 : 0.24, () => { if (!follow.first) walker.turnTo(target.x, target.z, 0.016, 14); });
      if (id !== task || state.mode !== 'room') return;
      if (spot.reach) { const done = gesture(target); await tween(0.2, () => {}); actions[name]?.(); await done; } else actions[name]?.();
    };
    if (Math.hypot(walker.position.x - x, walker.position.z - z) < 0.12) arrived();
    else walker.goTo(x, z, arrived);
  }

  function toggleDrawer(name) {
    const drawer = interactive.get(name), open = !state.drawers[name], rest = drawer.userData.rest ??= drawer.position.z;
    state.drawers[name] = open;
    sound.hover(); sound.step();
    const start = drawer.position.z;
    tween(0.35, (t) => { drawer.position.z = lerp(start, rest + (open ? 0.2 : 0), easeOut(t)); sun.dirty = true; });
    refreshLabels();
  }

  const actions = {
    Power_Button: () => power.toggle(),
    PC_Case: () => { if (power.isOff) power.on(); else use('Chair'); },
    Headphones: () => { if (music.playing || worn.visible) music.next(); else music.play(); },
    Gamepad: () => { punch('Gamepad', 0.12); sound.select(); card.openGamepad(); },
    Switch: () => openNetwork(),
    Lamp: () => { punch('Lamp', 0.03); toggleNight(); },
    Window: () => toggleNight(),
    Mug: () => drink(),
    Board: () => { sound.select(); card.openProjects(); },
    Tech_Shelf: () => { sound.select(); card.openTech(); },
    Diploma: () => { sound.select(); card.openEducation(); },
    Toolbox: () => { punch('Toolbox', 0.08); sound.select(); card.openExperience(); },
    Phone: () => { punch('Phone', 0.1); [0, 0.12].forEach((t) => setTimeout(() => sound.packet(9), t * 1000)); card.openContact(); },
    Floor_Fan: () => { floorFan.userData.on = !floorFan.userData.on; sound.click(); refreshLabels(); },
    Drawer_1: () => toggleDrawer('Drawer_1'), Drawer_2: () => toggleDrawer('Drawer_2'), Drawer_3: () => toggleDrawer('Drawer_3'), Drawer_4: () => toggleDrawer('Drawer_4')
  };
  function punch(name, strength) { if (!reducedMotion.matches) punches.hit(interactive.get(name), strength); }

  async function drink() { // la taza va a la boca y vuelve
    const rest = mug.position.clone(), mouth = new THREE.Vector3();
    const steps = (t) => {
      character.head.getWorldPosition(mouth);
      mouth.y += 0.02; mouth.x -= Math.sin(walker.heading) * 0.2; mouth.z -= Math.cos(walker.heading) * 0.2;
      mug.position.lerpVectors(rest, mouth, Math.sin(Math.min(1, t * 1.6) * Math.PI / 2) * (t < 0.72 ? 1 : 1 - easeInOut((t - 0.72) / 0.28)));
      character.pose.reach.R = t < 0.95 ? grip.copy(mug.position).setY(mug.position.y + 0.045) : null;
    };
    const grip = new THREE.Vector3();
    await tween(1.7, steps);
    character.pose.reach.R = null;
    mug.position.copy(rest);
    sound.hover();
  }

  return { use, cancel: () => { task++; } };
}
