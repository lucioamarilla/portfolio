/* Tamaño de la imagen: píxeles enteros, y más grandes si el equipo no llega. */

const STEPS = [1, 1.3, 1.7, 2.2]; // cuánto más grande se vuelve cada píxel en los equipos lentos

export function createQuality({ state, renderer, camera, composer, seatView, desktop, page, onResize }) {
  const quality = { level: 0, slow: 0, frames: 0, strikes: 0, locked: false };
  // Sin placa de video, el procesador hace todo el dibujo: arranca con una imagen más chica
  const chip = renderer.extensions.has('WEBGL_debug_renderer_info') ? renderer.getContext().getParameter(37446) : '';
  if (/llvmpipe|softpipe|swiftshader|software|basic render/i.test(chip)) { quality.level = 1; console.info(`El navegador no está usando la placa de video (${chip}).`); }

  function resize() {
    const w = window.innerWidth, h = window.innerHeight;
    camera.aspect = w / h;
    // Cada píxel de la imagen ocupa un cuadrado entero de la pantalla (2 x 2, 3 x 3...), cerca de 450 líneas
    const dpr = window.devicePixelRatio, side = (w > h ? h : w * 1.15) * dpr;
    const block = Math.max(1, Math.round(side / 440)) * STEPS[quality.level];
    composer.setSize(Math.round(w * dpr / block), Math.round(h * dpr / block));
    composer.bloom = quality.level < 2;
    onResize();
    if (page.isOpen) return;
    state.view = seatView.fit(w, h);
    desktop.layout(state.view);
  }

  /** Si el equipo no llega a unos 45 cuadros por segundo, agranda los píxeles de a un paso. */
  function watchQuality(dt) {
    if (quality.locked || document.hidden || dt > 0.4) return;
    quality.frames++;
    quality.slow += dt;
    if (quality.slow < 0.7 || quality.frames < 5) return;
    quality.strikes = quality.slow / quality.frames > 0.0225 ? quality.strikes + 1 : 0; // un tirón suelto no cuenta
    if (quality.strikes > 1 && quality.level < STEPS.length - 1) { quality.level++; quality.strikes = 0; resize(); }
    quality.frames = quality.slow = 0;
  }

  return { quality, resize, watchQuality };
}
