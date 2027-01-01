/* Teclado y botones de la pantalla. */

import { $ } from '../lib/dom.js';

export function bindInput({ state, page, card, power, follow, enter, onPick, setView, standUp, closeNetwork }) {
  $('start-enter').addEventListener('click', () => enter());
  $('stand').addEventListener('click', () => { if (state.mode === 'network') closeNetwork(); else standUp(); });
  window.addEventListener('keydown', (event) => {
    if (page.isOpen) return;
    const { mode, near } = state;
    if (mode === 'seated' && $('desktop').dataset.power === 'boot' && !event.repeat) { power.skip(); return; }
    if (event.key === 'Escape') {
      if (card.isOpen) card.close(); else if (mode === 'network') closeNetwork(); else standUp();
      return;
    }
    if (/INPUT|SELECT|TEXTAREA/.test(event.target.tagName) || event.ctrlKey || event.metaKey) return;
    if (mode === 'start' && (event.key === 'Enter' || event.code === 'KeyE') && event.target.tagName !== 'BUTTON') enter();
    if (event.code === 'KeyE' && near && !event.repeat) onPick(near);
    if (event.code === 'KeyV' && !event.repeat) setView(!follow.first);
  });
}
