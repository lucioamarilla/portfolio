/* El cuarto: arma las piezas y las conecta. */

import { createWalker } from '../character/walker.js';
import { createDesktop } from '../computer/desktop.js';
import { createPower } from '../computer/power.js';
import { createFollowCamera } from '../controls/follow-camera.js';
import { createHud } from '../controls/hud.js';
import { createMusic } from '../controls/music.js';
import { createCard } from '../controls/panels.js';
import { createPunches } from '../controls/punches.js';
import { createRig } from '../controls/rig.js';
import { createSeatView } from '../controls/seat-view.js';
import { createSound } from '../controls/sound.js';
import { createStick } from '../controls/stick.js';
import { createComposer } from '../engine/composer.js';
import { createSunShadow } from '../engine/shadow.js';
import { $ } from '../lib/dom.js';
import { createNetwork } from '../network/simulation.js';
import { createActions } from './actions.js';
import { createCameras } from './cameras.js';
import { createEntry } from './entry.js';
import { createHover } from './hover.js';
import { bindInput } from './input.js';
import { createLight } from './light.js';
import { createLoader } from './loader.js';
import { createLoop } from './loop.js';
import { createModes } from './modes.js';
import { createPicking } from './picking.js';
import { createQuality } from './quality.js';
import { createSeat } from './seat.js';
import { createSiteTravel } from './site-travel.js';
import { createState } from './state.js';
import { createTweens } from './tweens.js';
import { createStage, createWalkAreas, createWorld } from './world.js';

/** page: { isOpen, open() }, la versión que se lee como página. */
export function createRoomApp(data, page) {
  const { ui } = data;
  const canvas = $('scene');
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const state = createState();
  const { renderer, scene, camera } = createStage(canvas);
  const things = createWorld(data, scene);
  const { world, surface, interactive, character, worn, mainScreen, sideScreen, door, hall, floorFan, keyboard } = things;

  const sound = createSound();
  const composer = createComposer(renderer, scene);
  const sun = createSunShadow(renderer, scene);
  const rig = createRig(camera);
  const punches = createPunches();
  const walker = createWalker(character, { onStep: () => { if (state.mode !== 'loading') sound.step(); }, isFirst: () => follow.first });
  const follow = createFollowCamera(canvas, camera, walker, { onView: (first) => modes.setView(first) });
  createStick(walker);
  const areas = createWalkAreas();

  const hud = createHud(data, { sound, onNight: () => toggleNight(), onView: () => modes.setView(!follow.first), onPage: () => page.open() });
  hud.setNight(false);
  hud.setView(true);

  const network = createNetwork(data.network.site, ui, {
    camera, sound, reducedMotion,
    onPing: () => { state.chaseAllowed = true; },
    onPick: (id) => siteTravel.visitNode(id),
    onPanel: (open) => { $('net-toggle').hidden = open; },
    onStep: (text) => { if (!network.panelOpen) hud.toast(text); } // con el panel cerrado, cada paso se cuenta arriba
  });
  $('net-toggle').textContent = ui.network.panel;
  $('net-toggle').addEventListener('click', () => { sound.select(); network.setPanel(true); });
  network.site.visible = false;
  scene.add(network.site);
  const siteObjects = new Map([...network.nodes].map(([id, node]) => [id, node.group]));

  const seatView = createSeatView(mainScreen, sideScreen);
  const desktop = createDesktop(data, {
    mainScreen, sideScreen, reducedMotion,
    onExit: () => seat.standUp(),
    onPowerOn: () => power.on(),
    onSkip: () => power.skip(),
    onPowerOff: () => power.off(),
    onNetwork: (target) => siteTravel.openNetwork(target),
    onProject() {},
    onKey: (code) => seat.type(code)
  });

  const power = createPower({
    pcCase: things.pcCase, button: things.powerButton, desktop, mainScreen, sideScreen, sound, reducedMotion, lines: data.terminal.boot,
    onChange(next) {
      if (next === 'on' && state.pending) { desktop.run(state.pending); state.pending = null; }
      picking.labels.refresh();
    }
  });
  const card = createCard(data, { onNetwork: () => siteTravel.openNetwork() });
  function wearHeadphones(on) { worn.visible = on; things.headphones.visible = !on; sun.dirty = true; }
  const music = createMusic(data, { onOpen: () => { wearHeadphones(true); }, onClose: () => wearHeadphones(false) });

  const tweens = createTweens(reducedMotion);
  const { tween, travel } = tweens;
  const cameras = createCameras({ state, camera, rig, follow, walker, network, networkSwitch: things.networkSwitch, reducedMotion, travel });
  const { followPose, seatPose, startPose, switchPose, doorPose, doorRect } = cameras;
  const light = createLight({ state, composer, sun, power, network, lamp: things.lamp, hall, windowView: surface('Window_View').material.uniforms.uNight });
  const { aimSun } = light;

  function toggleNight() {
    state.nightGoal = state.nightGoal ? 0 : 1;
    sound.click();
    hud.setNight(Boolean(state.nightGoal));
    picking.labels.refresh();
  }

  const picking = createPicking({
    state, ui, canvas, camera, scene, walker, sound, card, power, floorFan, door, interactive,
    enter: () => entry.enter(), use: (name) => actions.use(name), cancelUse: () => actions.cancel(), visitNode: (id) => siteTravel.visitNode(id)
  });
  const { picker, labels, onPick } = picking;

  const modes = createModes({
    state, canvas, follow, walker, picker, labels, hud, rig, sound, reducedMotion, travel, door, interactive, siteObjects, startPose,
    blockers: [surface('Desk_Frame'), surface('Desk_Top'), things.shelf, things.cabinet],
    placeAtDoor: () => entry.placeAtDoor()
  });
  const { setMode, setView, showHint } = modes;

  const loader = createLoader({ state, renderer, scene, world, character, network });
  const seat = createSeat({ state, character, walker, follow, rig, sound, sun, power, desktop, chair: things.chair, mouse: things.mouse, keyboard, tween, travel, followPose, seatPose, setMode });
  const { sit, standUp } = seat;
  const siteTravel = createSiteTravel({
    state, ui, camera, composer, world, surface, character, worn, music, walker, follow, rig, sound, card, network, roomArea: areas.roomArea, tween, travel,
    followPose, switchPose, setMode, showHint, aimSun, slideChair: seat.slideChair, leaveSeat: seat.leaveSeat, loader
  });
  const { openNetwork, closeNetwork, visitNode } = siteTravel;
  const actions = createActions({
    state, interactive, character, worn, mug: things.mug, floorFan, walker, follow, sound, sun, card, music, power, punches, reducedMotion, tween,
    refreshLabels: () => labels.refresh(), sit, openNetwork: () => openNetwork(), toggleNight
  });
  const { use } = actions;
  const entry = createEntry({ state, character, walker, follow, rig, sound, sun, door, hall, surface, areas, tween, travel, reducedMotion, followPose, setMode, showHint, aimSun, doorPose, doorRect });
  const { enter } = entry;

  bindInput({ state, page, card, power, follow, enter, onPick, setView, standUp, closeNetwork });
  const hover = createHover({ state, canvas, walker, follow, sound, picker, labels, network, door, interactive, siteObjects });
  const quality = createQuality({ state, renderer, camera, composer, seatView, desktop, page, onResize: () => loop.wake() });
  const loop = createLoop({
    state, page, renderer, camera, composer, sun, rig, walker, follow, character, network, power, music, sound, punches, floorFan, keyboard,
    tweens, reducedMotion, cameras, seat, light, hover, picking, quality, loader
  });

  let isReady;
  const whenReady = new Promise((done) => { isReady = done; });
  function ready() {
    character.root.visible = true;
    quality.resize();
    siteTravel.moveTo('room');
    character.material.userData.setGround(surface('Hall_Floor'));
    entry.placeAtDoor();
    sun.dirty = true;
    rig.go(startPose, { duration: 0 });
    document.body.classList.add('is-ready');
    setMode('start');
    loop.updateLoop();
    isReady();
  }

  window.addEventListener('resize', () => { if (state.mode !== 'loading') quality.resize(); });
  window.addEventListener('portfolio:view', loop.updateLoop);
  canvas.addEventListener('webglcontextlost', (event) => { event.preventDefault(); page.open(); });
  loader.load(ready);

  return {
    scene, camera, renderer, composer, quality: quality.quality, power, network, walker, follow, hud,
    enter, sit, use, setView, standUp, openNetwork, closeNetwork, toggleNight, visitNode,
    whenReady,
    /** Foto del cuadro actual, o null si todavía no cargó. */
    snapshot: () => (state.mode === 'loading' ? null : loop.snapshot()),
    /** Prepara la entrada desde la página: ver entry.js. */
    faceDoor() { quality.resize(); card.close(); return entry.faceDoor(); },
    /** Abre la puerta y entra; al final vuelve a la vista que se había elegido. */
    async walkIn(first) { await enter(); if (!first) setView(false); },
    get mode() { return state.mode; },
    get near() { return state.near; },
    /** Busca cualquier objeto por nombre: portfolio.get('Monitor_Main') */
    get: (name) => scene.getObjectByName(name)
  };
}
