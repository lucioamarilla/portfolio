/* Vista sentado: ubica el HTML de la terminal exactamente sobre el monitor. */

import * as THREE from 'three';
import { degToRad, lerp, saturate } from '../lib/math.js';

const SEAT = {
  fov: 42,
  shift: 0.187,                           // corre la imagen hacia arriba: abajo asoma el teclado
  top: 60,                                // px libres arriba, para los botones
  fill: 0.965,                            // cuánto del ancho pueden ocupar los monitores
  minBoth: 560,                           // px: ancho mínimo de la terminal con los dos monitores a la vista
  minMain: { width: 460, height: 260 }    // px: por debajo de esto la terminal no entra en el monitor
};

/** Esquinas de una pantalla en el mundo: arriba izq., arriba der., abajo izq., abajo der. */
function screenCorners(screen) {
  const { width, height } = screen.userData;
  screen.updateWorldMatrix(true, false);
  return [[-1, 1], [1, 1], [-1, -1], [1, -1]].map(([x, y]) =>
    new THREE.Vector3(x * width / 2, y * height / 2, 0).applyMatrix4(screen.matrixWorld));
}

export function createSeatView(mainScreen, sideScreen) {
  const main = screenCorners(mainScreen), side = screenCorners(sideScreen);
  const camera = new THREE.PerspectiveCamera(SEAT.fov, 1, 0.1, 20);
  // Mira perpendicular al monitor principal: la pantalla se proyecta como un
  // rectángulo perfecto y el texto queda nítido, sin deformación.
  mainScreen.getWorldQuaternion(camera.quaternion);
  const right = new THREE.Vector3(1, 0, 0).applyQuaternion(camera.quaternion);
  const forward = new THREE.Vector3(0, 0, -1).applyQuaternion(camera.quaternion);
  const center = main[0].clone().add(main[3]).multiplyScalar(0.5);
  const v = new THREE.Vector3();
  let topLimit = 0.86;

  /** Ubica la cámara a cierta distancia, centra los puntos y mide si entran. */
  function frame(points, distance) {
    camera.position.copy(center).addScaledVector(forward, -distance);
    let fits = false;
    for (let i = 0; i < 6; i++) {
      camera.updateMatrixWorld();
      const projected = points.map((p) => v.copy(p).project(camera).clone());
      const xs = projected.map((p) => p.x), ys = projected.map((p) => p.y);
      const min = Math.min(...xs), max = Math.max(...xs);
      fits = max - min <= SEAT.fill * 2 && Math.max(...ys) <= topLimit && Math.min(...ys) >= -0.96;
      const halfWidth = distance * Math.tan(degToRad(SEAT.fov / 2)) * camera.aspect;
      camera.position.addScaledVector(right, ((min + max) / 2) * halfWidth);
    }
    camera.updateMatrixWorld();
    return fits;
  }

  /** Menor distancia a la que entran todos los puntos. */
  function closest(points) {
    let near = 0.3, far = 4;
    for (let i = 0; i < 18; i++) {
      const mid = (near + far) / 2;
      if (frame(points, mid)) far = mid; else near = mid;
    }
    frame(points, far);
  }

  return {
    fit(width, height) {
      camera.aspect = width / height;
      const shift = lerp(0.04, SEAT.shift, saturate((height - 520) / 240)); // en ventanas bajas no hay lugar para el teclado
      camera.setViewOffset(width, height, 0, shift * height, width, height);
      camera.updateProjectionMatrix();
      topLimit = 1 - 2 * SEAT.top / height;
      const toPixels = (points) => points.map((p) => {
        v.copy(p).project(camera);
        return { x: (v.x + 1) / 2 * width, y: (1 - v.y) / 2 * height };
      });
      const rect = () => {
        const [a, , , d] = toPixels(main);
        const x = Math.round(a.x), y = Math.round(a.y);
        return { x, y, width: Math.round(d.x) - x, height: Math.round(d.y) - y };
      };

      closest([...main, ...side]);
      let mainRect = rect(), showSide = true;
      if (mainRect.width < SEAT.minBoth) { // ventana angosta: solo el monitor principal
        const both = mainRect.width;
        closest(main);
        mainRect = rect();
        showSide = mainRect.width < both * 1.12; // si casi no se gana tamaño, conviene ver los dos
        if (showSide) { closest([...main, ...side]); mainRect = rect(); }
      }
      const position = camera.position.clone();
      return {
        pose: { position, target: position.clone().add(forward), fov: SEAT.fov, shiftX: 0, shiftY: shift },
        mainRect,
        sideCorners: toPixels(side),
        showSide,
        onMonitor: mainRect.width >= SEAT.minMain.width && mainRect.height >= SEAT.minMain.height
      };
    }
  };
}
