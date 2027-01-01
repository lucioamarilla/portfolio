/* Arranque del cuarto: letras, texturas y escena. */

import { paintGrain } from '../engine/brush.js';
import { createSkins } from '../engine/skins.js';
import { createRoomApp } from './app.js';

const FONTS = ['30px Mynerve', '30px "Covered By Your Grace"', '30px "Archivo Narrow"', '700 30px "Archivo Narrow"', '700 30px "Fantasque Sans Mono"'];

export async function startRoom(data, page) {
  // Las letras se cargan antes: varias están escritas adentro de las texturas
  await Promise.race([Promise.allSettled(FONTS.map((f) => document.fonts.load(f))), new Promise((resolve) => setTimeout(resolve, 3000))]);
  createSkins();
  paintGrain();
  return createRoomApp(data, page);
}
