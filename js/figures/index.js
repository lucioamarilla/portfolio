/* Una figura low poly por tecnología. Son objetos propios que aluden a cada
   herramienta, no logos (salvo Claude Code y OpenCode, a pedido). Cada función recibe un PartBuilder y le agrega piezas:
   apoyadas en y = 0, centradas en x y z, mirando hacia +Z, de 1 de alto o de ancho como máximo. */

import { PartBuilder } from '../engine/geometry.js';
import { ai } from './ai.js';
import { backend } from './backend.js';
import { networks } from './networks.js';
import { security } from './security.js';
import { systems } from './systems.js';
import { tools } from './tools.js';

export const FIGURES = { ...networks, ...systems, ...security, ...backend, ...ai, ...tools };

export function createFigure(id, material) {
  const builder = new PartBuilder({ maxEdge: 0.5, density: 1.6 });
  FIGURES[id](builder);
  return builder.build(`Figure_${id}`, material);
}
