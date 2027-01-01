/* Una pose es { position, target, fov, shiftX, shiftY }. */

import * as THREE from 'three';

export const createPose = () => ({ position: new THREE.Vector3(), target: new THREE.Vector3(), fov: 30, shiftX: 0, shiftY: 0 });
