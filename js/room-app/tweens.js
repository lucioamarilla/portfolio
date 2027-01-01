/* Animaciones cortas. Con movimiento reducido terminan al instante. */

export function createTweens(reducedMotion) {
  const tweens = new Set();
  return {
    /** Llama a fn(0..1) durante unos segundos. */
    tween(seconds, fn) {
      if (reducedMotion.matches || seconds <= 0) { fn(1); return Promise.resolve(); }
      return new Promise((resolve) => tweens.add({ t: 0, seconds, fn, resolve }));
    },
    update(dt) {
      tweens.forEach((tw) => { tw.t = Math.min(1, tw.t + dt / tw.seconds); tw.fn(tw.t); if (tw.t === 1) { tweens.delete(tw); tw.resolve(); } });
      return tweens.size > 0;
    },
    /** Duración de un movimiento de cámara. */
    travel: (seconds) => (reducedMotion.matches ? 0 : seconds),
    get size() { return tweens.size; }
  };
}
