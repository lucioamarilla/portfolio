/* Señalar y tocar objetos. */

import * as THREE from 'three';

/** targets: Map nombre -> objeto. blockers: lo que tapa pero no se toca. */
export function createPicker({ canvas, camera, isEnabled, onSelect }) {
  const CLICK_TOLERANCE = 7; // px: más que esto es un arrastre, no un clic
  const raycaster = new THREE.Raycaster();
  const ndc = new THREE.Vector2();
  const pointer = { x: 0, y: 0, inside: false, pressed: false, dragging: false, startX: 0, startY: 0, target: null };
  let targets = new Map(), objects = [], last = null, turn = 0;

  function pick() {
    ndc.set((pointer.x / window.innerWidth) * 2 - 1, 1 - (pointer.y / window.innerHeight) * 2);
    raycaster.setFromCamera(ndc, camera);
    let object = raycaster.intersectObjects(objects, true)[0]?.object ?? null;
    while (object && !object.userData.interactive) object = object.parent;
    const name = object?.userData.interactive ?? null;
    return name && targets.has(name) && isEnabled(name) ? name : null;
  }

  function track(event) {
    pointer.x = event.clientX;
    pointer.y = event.clientY;
    pointer.inside = true;
  }

  canvas.addEventListener('pointermove', (event) => {
    if (!event.isPrimary) return;
    track(event);
    if (pointer.pressed && Math.hypot(event.clientX - pointer.startX, event.clientY - pointer.startY) > CLICK_TOLERANCE) pointer.dragging = true;
  });
  canvas.addEventListener('pointerdown', (event) => {
    if (!event.isPrimary) { pointer.dragging = true; return; } // segundo dedo: es zoom, no un toque
    if (event.button !== 0) return;
    track(event);
    Object.assign(pointer, { pressed: true, dragging: false, startX: event.clientX, startY: event.clientY, target: pick() });
  });
  canvas.addEventListener('pointerup', (event) => {
    if (!event.isPrimary || !pointer.pressed) return;
    track(event);
    const selected = !pointer.dragging && pointer.target && pick() === pointer.target ? pointer.target : null;
    const empty = !pointer.dragging && !pointer.target;
    Object.assign(pointer, { pressed: false, dragging: false, target: null });
    if (event.pointerType !== 'mouse') pointer.inside = false; // en táctil no queda nada señalado
    if (selected || empty) onSelect(selected);
  });
  canvas.addEventListener('pointercancel', () => Object.assign(pointer, { pressed: false, dragging: false, target: null, inside: false }));
  canvas.addEventListener('pointerleave', () => { pointer.inside = false; });

  return {
    setTargets(map, blockers = []) {
      targets = map;
      map.forEach((object, name) => { object.userData.interactive = name; });
      objects = [...map.values(), ...blockers]; last = null; turn = 0;
    },
    /** Punto del piso bajo el puntero, a la altura `y`. */
    ground(y) {
      ndc.set((pointer.x / window.innerWidth) * 2 - 1, 1 - (pointer.y / window.innerHeight) * 2);
      raycaster.setFromCamera(ndc, camera);
      const { origin, direction } = raycaster.ray;
      return direction.y < -0.01 ? origin.clone().addScaledVector(direction, (y - origin.y) / direction.y) : null;
    },
    /** Objeto señalado en este cuadro, o null. */
    current() {
      if (!pointer.inside || pointer.dragging) return last = null;
      if (turn++ % 4 === 0) last = pick(); // alcanza con uno de cada cuatro cuadros
      return last;
    }
  };
}

/** Caja invisible más grande, para objetos chicos o con huecos. */
export function addHitbox(object, margin) {
  object.updateWorldMatrix(true, true);
  const inverse = object.matrixWorld.clone().invert(), box = new THREE.Box3(), part = new THREE.Box3();
  object.traverse((o) => {
    if (!o.isMesh) return;
    o.geometry.computeBoundingBox();
    box.union(part.copy(o.geometry.boundingBox).applyMatrix4(o.matrixWorld).applyMatrix4(inverse));
  });
  box.expandByScalar(margin);
  const size = box.getSize(new THREE.Vector3());
  const hitbox = new THREE.Mesh(new THREE.BoxGeometry(size.x, size.y, size.z), new THREE.MeshBasicMaterial());
  hitbox.visible = false; // no se dibuja, pero el rayo la detecta
  hitbox.userData.hitbox = true;
  box.getCenter(hitbox.position);
  object.add(hitbox);
}
