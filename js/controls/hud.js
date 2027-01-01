/* Opciones en pantalla. */

import { $, el, isTouch, show } from '../lib/dom.js';

export function createHud({ ui }, { sound, onNight, onView, onPage }) {
  let timer = 0;
  $('hint').append(...(isTouch.matches ? ui.hintTouch : ui.hint).map(([key, text]) => el('li', {}, el('b', {}, key), text)));
  $('stand').textContent = ui.stand;
  $('hud-page').textContent = ui.page;
  $('hud-page').addEventListener('click', onPage);
  // Cada etiqueta dice a qué se pasa al apretarla
  const paintSound = () => { $('sound').textContent = ui.sound[sound.muted ? 0 : 1]; };
  $('sound').addEventListener('click', () => { sound.muted = !sound.muted; paintSound(); sound.select(); });
  paintSound();
  $('night').addEventListener('click', onNight);
  $('view').addEventListener('click', onView);
  $('start-view').addEventListener('click', onView);
  return {
    toast(text) {
      $('toast').textContent = text;
      show('toast', true);
      clearTimeout(timer);
      timer = setTimeout(() => show('toast', false), 2600);
    },
    setView(first) { $('view').textContent = $('start-view').textContent = ui.view[first ? 0 : 1]; },
    setNight(night) { $('night').textContent = ui.night[night ? 1 : 0]; }
  };
}
