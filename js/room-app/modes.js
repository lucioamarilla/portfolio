/* En qué está el visitante: qué se puede tocar en cada modo y cómo se ve. */

import { show } from '../lib/dom.js';

export function createModes({ state, canvas, follow, walker, picker, labels, hud, rig, sound, reducedMotion, travel, door, interactive, blockers, siteObjects, placeAtDoor, startPose }) {
  function setMode(next) {
    state.mode = next;
    const mode = state.mode;
    const free = mode === 'room' || mode === 'network';
    follow.enabled = free;
    walker.enabled = free;
    canvas.classList.toggle('is-free', free || mode === 'start');
    document.body.classList.toggle('is-network', mode === 'network');
    document.body.classList.toggle('is-walking', free);
    show('hud', mode !== 'loading' && mode !== 'start');
    labels.setActive(mode === 'room' || mode === 'start');
    if (mode === 'start') picker.setTargets(new Map([['Door', door]]));
    if (mode === 'room') picker.setTargets(interactive, blockers);
    if (mode === 'network') picker.setTargets(siteObjects);
    labels.refresh();
  }

  /** Cambia entre primera y tercera persona, en cualquier momento. */
  function setView(first) {
    if (['loading', 'moving', 'sitting', 'seated'].includes(state.mode)) return;
    follow.setFirst(first, reducedMotion.matches);
    hud.setView(first);
    if (state.mode === 'start') { placeAtDoor(); rig.go(startPose, { duration: travel(0.7) }); return; }
    sound.whoosh();
  }

  let hintTimer = 0;
  function showHint() { show('hint', true); clearTimeout(hintTimer); hintTimer = setTimeout(() => show('hint', false), 9000); }

  return { setMode, setView, showHint };
}
