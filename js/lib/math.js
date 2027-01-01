/* Cuentas que se repiten. */

import * as THREE from 'three';

export const { lerp, clamp, damp, degToRad } = THREE.MathUtils;

export const saturate = (t) => clamp(t, 0, 1);

export const wrapAngle = (a) => Math.atan2(Math.sin(a), Math.cos(a));
