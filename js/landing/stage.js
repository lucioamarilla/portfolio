/* Un solo contexto WebGL para toda la página. Cada vista se dibuja ahí y se copia a su
   lienzo. Solo trabajan las que están en pantalla, y el bucle se apaga cuando nada se mueve.
   Una vista es { canvas, scene, camera, block, slow?, update(dt) -> sigue en movimiento }. */

import * as THREE from 'three';

export function createStage() {
  const renderer = new THREE.WebGLRenderer({ alpha: true, antialias: false, powerPreference: 'low-power' });
  renderer.debug.checkShaderErrors = false; // esperar el informe de cada shader frena el arranque
  renderer.setPixelRatio(1);
  const views = new Map(); // vista -> { visible, moving, ctx }
  let active = false, running = false, last = 0;

  function fit(view) {
    const { canvas, camera, block } = view, w = Math.max(1, Math.round(canvas.clientWidth / block)), h = Math.max(1, Math.round(canvas.clientHeight / block));
    if (canvas.width === w && canvas.height === h) return;
    canvas.width = w; canvas.height = h;
    camera.aspect = w / h;
    view.resize?.(w, h);
    camera.updateProjectionMatrix();
  }

  function draw(view, ctx) {
    fit(view);
    const { width, height } = view.canvas;
    const size = renderer.getSize(new THREE.Vector2());
    if (size.x < width || size.y < height) renderer.setSize(Math.max(size.x, width), Math.max(size.y, height), false);
    renderer.setViewport(0, 0, width, height);
    renderer.setScissor(0, 0, width, height);
    renderer.setScissorTest(true);
    renderer.clear();
    renderer.render(view.scene, view.camera);
    ctx.clearRect(0, 0, width, height);
    ctx.drawImage(renderer.domElement, 0, renderer.domElement.height - height, width, height, 0, 0, width, height);
  }

  function frame(now) {
    // Como mucho 60 cuadros por segundo, y la mitad si lo único que se ve se mueve despacio
    let gap = 27;
    for (const [view, state] of views) if (state.visible && state.moving && !view.slow) gap = 11;
    if (now - last < gap) { requestAnimationFrame(frame); return; }
    const dt = Math.min((now - last) / 1000, 0.05);
    last = now;
    let moving = false;
    for (const [view, state] of views) {
      if (!state.visible || !state.moving) continue;
      state.moving = view.update(dt);
      draw(view, state.ctx);
      moving ||= state.moving;
    }
    running = active && moving;
    if (running) requestAnimationFrame(frame);
  }

  function wake(view = null) {
    for (const [v, state] of views) if (!view || v === view) state.moving = true;
    if (running || !active) return;
    running = true;
    last = performance.now() - 16;
    requestAnimationFrame(frame);
  }

  const seen = new IntersectionObserver((entries) => {
    for (const { target, isIntersecting } of entries) for (const [view, state] of views) if (view.canvas === target) { state.visible = isIntersecting; if (isIntersecting) wake(view); }
  }, { rootMargin: '-1px' });
  const sized = new ResizeObserver(() => wake());

  return {
    wake,
    add(view) {
      views.set(view, { visible: false, moving: true, ctx: view.canvas.getContext('2d') });
      view.onWake = () => wake(view);
      seen.observe(view.canvas);
      sized.observe(view.canvas);
    },
    /** La dibuja ya mismo, sin esperar al próximo cuadro, y la deja andando. */
    show(view) {
      const state = views.get(view);
      state.visible = true;
      view.update(0);
      draw(view, state.ctx);
      wake(view);
    },
    remove(view) { views.delete(view); seen.unobserve(view.canvas); sized.unobserve(view.canvas); },
    setActive(on) { if (on && !active) views.forEach((_, view) => view.restart?.()); active = on; if (on) wake(); }
  };
}
