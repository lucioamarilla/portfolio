/* Pantallas: el mismo contenido en HTML y en el monitor 3D. */

import { createMirror, matrixToCorners } from './mirror.js';
import { createTerminal } from './terminal.js';
import { $, el, link } from '../lib/dom.js';
import { clamp, saturate } from '../lib/math.js';

/** Escritorio de la PC: la terminal en el monitor principal, proyectos y contacto en el secundario. */
export function createDesktop(data, { mainScreen, sideScreen, onPowerOn, onSkip, ...options }) {
  const desktop = $('desktop'), mainView = $('main-view'), sideView = $('side-view'), boot = $('boot');
  const terminal = createTerminal(data, options);
  const { equipo } = data.specs;

  $('side-projects').append(el('h2', {}, data.ui.projects), el('ul', {}, ...data.projects.map((p) =>
    el('li', {}, el('button', { type: 'button', onclick: () => terminal.launch(`cat proyectos/${p.id}.md`) }, p.name, el('small', {}, p.area))))));
  $('side-contact').append(el('h2', {}, data.ui.contact), el('ul', {}, ...data.contact.map((c) =>
    el('li', {}, link(c.text, c.url)))));
  $('power-on').textContent = data.ui.powerOn;
  $('power-on').addEventListener('click', onPowerOn);
  boot.addEventListener('click', onSkip);

  const mirrors = [createMirror(mainScreen, mainView), createMirror(sideScreen, sideView)];
  let onMonitor = true, power = 'off', visible = false;

  const clock = () => { $('bar-clock').textContent = new Date().toLocaleTimeString('es-AR', { hour: '2-digit', minute: '2-digit', hour12: false }); };
  clock(); setInterval(clock, 15000);

  const refresh = () => { if (power !== 'off') mirrors.forEach((m) => m.update()); };
  const syncMirrors = () => mirrors.forEach((m) => { m.mesh.visible = !visible && power !== 'off'; });
  syncMirrors();
  /** El teclado queda listo para lo que toca: escribir o prender la PC. */
  function focus() {
    if (power === 'on') terminal.focus();
    else if (power === 'off' && window.matchMedia('(pointer: fine)').matches) $('power-on').focus({ preventScroll: true });
  }

  return {
    terminal, refresh,
    /** true: el HTML coincide con el monitor. false (celular): terminal a pantalla completa. */
    get onMonitor() { return onMonitor; },

    /** 'off' | 'boot' | 'on' */
    setPower(next) {
      power = desktop.dataset.power = next;
      boot.replaceChildren();
      if (next === 'on') terminal.settleScroll();
      syncMirrors();
      refresh();
      if (visible) focus();
    },

    /** Brillo de cada pantalla, de 0 a 1. */
    setLevels(main, side) {
      mirrors[0].material.opacity = saturate(main * 2 - 1);
      mirrors[1].material.opacity = saturate(side * 2 - 1);
    },

    bootLine([status, text]) {
      const values = { ...equipo, user: data.terminal.user };
      const line = text.replace(/\{(\w+)\}/g, (_, key) => values[key] ?? '');
      if (!boot.childElementCount) boot.append(el('small', {}, data.ui.skip));
      boot.lastElementChild.before(el('p', {}, status ? el('b', {}, `[ ${status} ]  `) : '', line));
      refresh();
    },

    run(command) {
      terminal.run(command);
      if (!visible) requestAnimationFrame(refresh); // se ve en el monitor mientras te acercás
    },

    /** Acomoda el HTML sobre las pantallas; `view` viene de createSeatView().fit(). */
    layout(view) {
      onMonitor = view.onMonitor;
      desktop.classList.toggle('on-monitor', onMonitor);
      sideView.classList.toggle('is-offscreen', !onMonitor || !view.showSide);

      const { x, y, width, height } = view.mainRect;
      mainView.style.cssText = onMonitor ? `left:${x}px;top:${y}px;width:${width}px;height:${height}px` : '';

      const [a, b, c, d] = view.sideCorners;
      const { width: sw, height: sh } = sideScreen.userData;
      const h = Math.max(260, Math.round(Math.max(Math.hypot(c.x - a.x, c.y - a.y), Math.hypot(d.x - b.x, d.y - b.y))));
      const w = Math.round(h * sw / sh);
      sideView.style.cssText = `width:${w}px;height:${h}px;font-size:${clamp(h / 22, 12, 19)}px;transform:${matrixToCorners(w, h, view.sideCorners)}`;

      terminal.settleScroll();
      refresh();
    },

    show() {
      visible = true;
      syncMirrors();
      desktop.classList.add('is-visible');
      focus();
    },

    hide() {
      document.activeElement?.blur();
      visible = false;
      refresh();
      syncMirrors();
      desktop.classList.remove('is-visible');
    }
  };
}
