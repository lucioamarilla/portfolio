/* Todo lo que hay en la escena: renderizador, cámara, cuarto, objetos, personaje y zonas caminables. */

import * as THREE from 'three';
import { createCharacter } from '../character/body.js';
import { createWalkArea } from '../character/walk-area.js';
import { addHitbox } from '../controls/picker.js';
import { createGroup } from '../engine/geometry.js';
import { U } from '../engine/uniforms.js';
import { createAtmosphere } from '../room/atmosphere.js';
import { createBoard, createDiploma } from '../room/board.js';
import { createCables, createClutter, createMug, createPhone, createRepairs, createToolbox } from '../room/decor.js';
import { createDesk, createMousepad } from '../room/desk.js';
import { createCabinet, createChair, createFloorFan, createLamp, createPlasticChair } from '../room/furniture.js';
import { createDoor, createHall, createTitle } from '../room/hall.js';
import { LAYOUT, LIGHT } from '../room/layout.js';
import { createMonitors } from '../room/monitors.js';
import { createPCCase, createPowerButton, createRouter } from '../room/pc.js';
import { createGamepad, createHeadphones, createKeyboard, createMicrophone, createMouse } from '../room/peripherals.js';
import { createRoom } from '../room/room.js';
import { createNotes, createShelf, createSwitch } from '../room/shelf.js';
import { createTechShelf } from '../room/tech-shelf.js';
import { SPOTS } from './spots.js';

export function createStage(canvas) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: false, powerPreference: 'high-performance' });
  renderer.autoClear = false;
  renderer.debug.checkShaderErrors = false; // esperar el informe de cada shader frena el arranque
  if (!renderer.extensions.has('EXT_color_buffer_float') && !renderer.extensions.has('EXT_color_buffer_half_float')) throw new Error('Sin texturas de punto flotante');
  const scene = new THREE.Scene();
  U.uSunDir.value.set(...LIGHT.sunDirection).normalize();
  U.uLampAt.value.set(LAYOUT.lamp.x, 1.5, LAYOUT.lamp.z);
  U.uScreenAt.value.set(0.1, 1.05, -0.15);
  const camera = new THREE.PerspectiveCamera(52, 1, 0.05, 40);
  return { renderer, scene, camera };
}

/** El centro de un objeto. */
export const middle = (object) => new THREE.Box3().setFromObject(object).getCenter(new THREE.Vector3());

export function createWorld(data, scene) {
  const room = createRoom(), hall = createHall(), door = createDoor(data.profile.name), desk = createDesk(), chair = createChair(), lamp = createLamp(), floorFan = createFloorFan();
  const shelf = createShelf(), networkSwitch = createSwitch(), notes = createNotes(data.network), mug = createMug(), cables = createCables();
  const board = createBoard(data.projects), diploma = createDiploma(data.education), cabinet = createCabinet(), toolbox = createToolbox(), phone = createPhone(), repairs = createRepairs(), plasticChair = createPlasticChair(), clutter = createClutter();
  const [mainMonitor, sideMonitor] = createMonitors();
  const pcCase = createPCCase(), powerButton = createPowerButton(), router = createRouter();
  const keyboard = createKeyboard(), mouse = createMouse(), microphone = createMicrophone(), headphones = createHeadphones(), gamepad = createGamepad();
  const mousepad = createMousepad(desk);
  const world = createGroup('World', room, hall, door, desk, chair, lamp, floorFan, shelf, networkSwitch, notes, mug, cables, mainMonitor, sideMonitor,
    pcCase, powerButton, router, keyboard, mouse, microphone, headphones, gamepad, mousepad, board, diploma, cabinet, toolbox, phone, repairs, plasticChair, clutter, createTechShelf(data.tech), createAtmosphere());
  scene.add(world);
  const surface = (name) => world.getObjectByName(name);
  notes.userData.addArt(surface('Wall_Back'));
  shelf.userData.addArt(surface('Wall_Back'));
  door.userData.addArt(surface('Hall_Wall'));
  hall.add(createTitle(data, surface('Hall_Wall')));
  board.userData.addArt(surface('Wall_Right'));
  diploma.userData.addArt(surface('Wall_Left'));
  const mainScreen = surface('Monitor_Main_Screen'), sideScreen = surface('Monitor_Secondary_Screen');

  const interactive = new Map(Object.keys(SPOTS).map((name) => [name, surface(name)]));
  addHitbox(powerButton, 0.015); addHitbox(headphones, 0.02); addHitbox(gamepad, 0.02); addHitbox(networkSwitch, 0.03); addHitbox(mug, 0.015); addHitbox(phone, 0.02); addHitbox(toolbox, 0.02);

  const character = createCharacter();
  scene.add(character.root);

  // Los auriculares pasan del escritorio a la cabeza mientras suena la música
  const worn = headphones.clone(false);
  worn.position.set(0, 0.125, 0.012); worn.rotation.set(0, 0, 0); worn.scale.set(1.98, 1.72, 1.7);
  worn.visible = false;
  character.head.add(worn);

  return {
    world, surface, interactive, character, worn, mainScreen, sideScreen,
    hall, door, desk, chair, lamp, floorFan, shelf, networkSwitch, mug, cabinet,
    pcCase, powerButton, keyboard, mouse, headphones
  };
}

export function createWalkAreas() {
  const { room: R, chair: C } = LAYOUT;
  const roomArea = createWalkArea({
    bounds: [R.left, R.right, R.back, R.front], cell: 0.08,
    rects: [[-1.1, 1.1, -0.46, 0.4], [1.88, 2.3, 0.54, 1.86], [-1.72, -1.2, 1.46, 2.0], [-1.72, -0.7, 2.86, 3.7], [-0.87, 0.43, 3.46, 3.7]],
    circles: [[C.x, C.z, 0.27], [LAYOUT.lamp.x, LAYOUT.lamp.z, 0.13], [1.43, -0.12, 0.18], [1.92, 3.15, 0.34]]
  });
  const doorway = createWalkArea({ bounds: [LAYOUT.door.x - 0.5, LAYOUT.door.x + 0.5, 1.6, R.front + 2.5], cell: 0.1 });
  return { roomArea, doorway };
}
