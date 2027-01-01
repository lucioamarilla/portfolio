/* Acercarse a la puerta del final: la página entera avanza hasta que la puerta dibujada
   queda justo donde está la del cuarto. */

import { easeInOut } from '../lib/ease.js';

/** Recorre la pared hasta la puerta, si no está a la vista. */
function walkTo(image) {
  const box = image.getBoundingClientRect(), from = window.scrollY;
  const to = Math.max(0, Math.min(from + box.top + box.height / 2 - window.innerHeight / 2, document.documentElement.scrollHeight - window.innerHeight));
  const far = Math.abs(to - from), ms = far < 4 ? 0 : Math.min(1300, 350 + far * 0.25), start = performance.now();
  return new Promise((done) => {
    (function step() {
      const t = ms ? Math.min(1, (performance.now() - start) / ms) : 1;
      window.scrollTo({ top: from + (to - from) * easeInOut(t), behavior: 'instant' });
      if (t < 1) requestAnimationFrame(step); else done();
    })();
  });
}

export async function approachDoor(root, { image, text }, loadingText) {
  const html = document.documentElement, said = text.textContent;
  root.inert = true;
  html.classList.add('is-moving');
  await walkTo(image);

  const page = root.getBoundingClientRect(), box = image.getBoundingClientRect(), wide = window.innerWidth, tall = window.innerHeight;
  const middle = (r) => ({ x: r.left + r.width / 2, y: r.top + r.height / 2, zoom: Math.log(r.width / box.width) });
  const now = middle(box), speed = { x: 0, y: 0, zoom: 0 };
  // Mientras el cuarto termina de cargar, ya se empieza a caminar
  let goal = { x: now.x + (wide / 2 - now.x) * 0.5, y: now.y + (tall / 2 - now.y) * 0.5, zoom: 0.16 }, pace = 2.2, arrived = null, last = performance.now(), running = true;
  root.style.transformOrigin = '0 0';
  root.style.willChange = 'transform';
  const waiting = setTimeout(() => { text.textContent = `${loadingText}...`; }, 1500);

  function place() {
    const s = Math.exp(now.zoom);
    root.style.transform = `translate(${now.x - page.left - s * (box.left + box.width / 2 - page.left)}px, ${now.y - page.top - s * (box.top + box.height / 2 - page.top)}px) scale(${s})`;
  }
  (function step() {
    if (!running) return;
    const time = performance.now(), dt = Math.min((time - last) / 1000, 0.034);
    last = time;
    let off = 0;
    for (const key of ['x', 'y', 'zoom']) { // resorte sin rebote: cambia de destino sin cortes
      speed[key] += ((goal[key] - now[key]) * pace * pace - 2 * pace * speed[key]) * dt;
      now[key] += speed[key] * dt;
      off = Math.max(off, Math.abs(goal[key] - now[key]) * (key === 'zoom' ? 300 : 1));
    }
    if (arrived && off < 0.6) { Object.assign(now, goal); running = false; }
    place();
    if (running) requestAnimationFrame(step); else arrived();
  })();

  return {
    /** Avanza hasta que la puerta ocupa ese rectángulo de la pantalla. */
    alignTo: (rect) => new Promise((done) => { clearTimeout(waiting); goal = middle(rect); pace = 5.2; arrived = done; }),
    release() {
      running = false;
      clearTimeout(waiting);
      text.textContent = said;
      html.classList.remove('is-moving');
      root.inert = false;
      for (const key of ['transform', 'transformOrigin', 'willChange']) root.style[key] = '';
    }
  };
}
