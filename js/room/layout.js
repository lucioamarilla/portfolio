/* Medidas del cuarto en metros, y luz de cada momento del día.
   La pared está al fondo (-Z) y la cámara en +Z. */

export const LAYOUT = {
  room: { left: -1.72, right: 2.3, back: -0.46, front: 3.7, height: 2.55, wall: 0.09 },
  door: { x: 0.95, width: 0.86, height: 2.04 }, // en la pared del frente
  hall: { left: -4.2, right: 3.4, depth: 3.4 },
  window: { z: 0.72, y: 1.47, width: 1.0, height: 0.98 }, // en la pared izquierda
  desk: { width: 2.2, depth: 0.82, top: 0.75, thickness: 0.045, z: -0.02 },
  monitorMain:      { x: 0.28,  z: -0.20, rotY: -0.04 },
  monitorSecondary: { x: -0.33, z: -0.15, rotY: 0.36 },
  router:           { x: 0.76, y: 1.40 },
  pcCase:           { x: 0.93, z: -0.17 },
  chair:            { x: 0.02, z: 1.04, rotY: -0.55 },
  seat:             { x: -0.05, z: 0.74 },     // dónde queda la silla al sentarse
  board:            { z: 1.2, y: 1.5 },        // pizarra, en la pared derecha
  cabinet:          { x: 2.09, z: 1.2 },
  diploma:          { z: 2.35, y: 1.58 },      // en la pared izquierda
  lamp:             { x: -1.42, z: -0.14 },
  techShelf:        { x: -0.22, y: 1.06, width: 1.3, depth: 0.19, gap: 0.27 }, // en la pared de la puerta
  shelf:            { x: -0.62, y: 1.50, width: 0.86, depth: 0.19 }
};

/** Luz de cada momento del día. Los colores se mezclan con `ambience.night`. */
export const AMBIENCE = {
  day:   { sky: [0.64, 0.66, 0.68], fill: [0.055, 0.052, 0.052], sun: [2.7, 1.95, 1.1], lamp: 0,    screen: 0.35, pc: 0.35, background: 0x202428, glow: 0x39423a },
  // Pasillo: penumbra y apliques prendidos, para que al abrir la puerta entre la luz del cuarto
  hall:  { sky: [0.30, 0.32, 0.38], fill: [0.035, 0.034, 0.04], sun: [2.3, 1.7, 1.0], lamp: 0.95, screen: 0.35, pc: 0.35, background: 0x0c0d0f, glow: 0x15181a },
  night: { sky: [0.13, 0.17, 0.30], fill: [0.018, 0.024, 0.045], sun: [0.2, 0.32, 0.62], lamp: 1.0,  screen: 1.6,  pc: 1.6,  background: 0x08090c, glow: 0x1b2430 }
};

export const LIGHT = {
  lamp: [2.5, 1.42, 0.6],
  screen: [0.62, 0.95, 0.72],
  pc: [0.42, 1.0, 0.24],
  sunDirection: [-1, 0.25, 0.60] // desde la escena hacia el sol: entra por la ventana
};
