/* Encendido de la PC. */

import { damp, lerp } from '../lib/math.js';

export function createPower({ pcCase, button, desktop, mainScreen, sideScreen, sound, reducedMotion, lines, onChange }) {
  const { fans, rings } = pcCase.userData, { cap, ring } = button.userData;
  const leds = ['Monitor_Main_LED', 'Monitor_Secondary_LED'];
  const goal = { fans: 0, rings: [0, 0, 0], main: 0, side: 0, led: 0 };
  const now = { fans: 0, rings: [0, 0, 0], main: 0, side: 0, led: 0, press: 0 };
  let state = 'off', skip = null, run = 0;

  /** Pausa que se corta si se saltea el arranque o si cambió el estado. */
  function wait(ms) {
    if (skip === 'now' || reducedMotion.matches) return Promise.resolve();
    return new Promise((resolve) => { const id = setTimeout(resolve, ms); skip = () => { clearTimeout(id); resolve(); }; });
  }

  function setState(next) {
    state = next;
    desktop.setPower(next === 'boot' || next === 'on' ? next : 'off');
    onChange(next);
  }

  async function on() {
    if (state !== 'off') return;
    const id = ++run;
    const step = async (ms) => { await wait(ms); if (id !== run) throw run; };
    skip = null;
    now.press = 1;
    sound.click();
    desktop.terminal.reset();
    state = 'starting';
    onChange(state);
    try {
      goal.led = 1;
      await step(180); goal.fans = 1;
      for (let i = 0; i < 3; i++) { await step(190); goal.rings[i] = 1; sound.packet(i * 2); }
      await step(260);
      setState('boot');
      goal.main = 1;
      sound.boot();
      await step(130); goal.side = 1;
      await step(260);
      for (const line of lines) { desktop.bootLine(line); await step(line[0] ? 150 : 235); }
      await step(420);
      setState('on');
      sound.ready();
    } catch (reason) {
      if (reason !== run) throw reason; // se apagó durante el arranque
    }
  }

  function off() {
    if (state === 'off') return;
    run++;
    if (typeof skip === 'function') skip();
    now.press = 1;
    sound.click(); sound.off();
    Object.assign(goal, { fans: 0, rings: [0, 0, 0], main: 0, side: 0, led: 0 });
    setState('off');
  }

  return {
    on, off,
    get state() { return state; },
    get isOff() { return state === 'off'; },
    toggle() { if (state === 'off') on(); else off(); },
    skip() { if (state !== 'boot') return; const f = skip; skip = 'now'; if (typeof f === 'function') f(); },
    level: now,
    /** true mientras cambia algo: arranque, apagado, botón. */
    get busy() { return state === 'starting' || state === 'boot' || now.press > 0.02 || Math.abs(now.fans - goal.fans) > 0.02 || Math.abs(now.main - goal.main) > 0.01 || Math.abs(now.side - goal.side) > 0.01; },
    update(dt, time, beat) {
      now.fans = damp(now.fans, goal.fans, goal.fans ? 1.6 : 1.1, dt);
      now.rings.forEach((v, i) => { now.rings[i] = damp(v, goal.rings[i], 9, dt); });
      now.main = damp(now.main, goal.main, goal.main ? 7 : 14, dt);
      now.side = damp(now.side, goal.side, goal.side ? 7 : 14, dt);
      now.led = damp(now.led, goal.led, 10, dt);
      now.press = damp(now.press, 0, 9, dt);

      if (!reducedMotion.matches) fans.forEach((f, i) => { f.rotation.z -= dt * now.fans * (17 + i); });
      rings.forEach((r, i) => {
        r.material.color.setScalar(0.12 + now.rings[i] * (2.6 + beat * 1.8));
      });
      cap.position.z = -0.004 * now.press;
      // Apagada: el botón late para llamar la atención
      const pulse = 0.5 + 0.5 * Math.sin(time * 3.2);
      const idle = reducedMotion.matches ? 1 : 0.35 + pulse * 1.2;
      ring.material.color.setRGB(lerp(idle, 0.75, now.led), lerp(idle, 2.4, now.led), lerp(idle, 0.4, now.led));
      for (const name of leds) pcCase.parent.getObjectByName(name).material.color.setScalar(0.1 + now.led * 2.5);
      mainScreen.userData.power.value = now.main;
      sideScreen.userData.power.value = now.side;
      desktop.setLevels(now.main, now.side);
      sound.fans(now.fans);
    }
  };
}
