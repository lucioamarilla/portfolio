/* Todo lo que se mueve en la página: el retrato y la pieza elegida del inventario.
   Sin WebGL, el retrato se dibuja quieto en 2D y el inventario queda con sus imágenes. */

import { createSkins } from '../engine/skins.js';
import { createFigureView } from './figure-view.js';
import { photographPage } from './page-photo.js';
import { createPortraitView, drawFlatPortrait, loadPoints } from './portrait.js';
import { createRecompose } from './recompose.js';
import { createStage } from './stage.js';

export async function createLandingScene({ portrait, inventory }) {
  const points = await loadPoints(window.innerWidth < 760 ? ['dist/portrait-1.bin'] : ['dist/portrait-1.bin', 'dist/portrait-2.bin']); // en el celular alcanza con la primera tanda
  const calm = window.matchMedia('(prefers-reduced-motion: reduce)');
  let stage;
  try { stage = createStage(); } catch (reason) { drawFlatPortrait(portrait, points); throw reason; }
  createSkins();
  const face = createPortraitView(portrait, points, calm);
  stage.add(face);
  const figure = createFigureView(inventory.canvas, calm);
  stage.add(figure);
  inventory.onSelect((id) => { figure.show(id); stage.wake(); });
  const wait = (seconds) => new Promise((done) => setTimeout(done, seconds * 1000));
  return {
    setActive: stage.setActive,
    /** La escena de la foto se desprende y arma el retrato. `whole` avisa cuando la cara está completa. */
    async arriveFrom(photo) {
      stage.setActive(true);
      face.startFrom(photo);
      stage.show(face);
      const whole = wait(face.timing.whole);
      await wait(face.timing.clear);
      return { whole };
    },
    /** La página que se ve ahora se rearma como la escena de la foto. Devuelve cómo quitar el lienzo. */
    async leaveTo(photo, root, door) {
      const view = createRecompose(photographPage(root), photo, door);
      stage.setActive(true);
      stage.add(view);
      stage.show(view);
      await view.done;
      return () => { stage.remove(view); view.dispose(); };
    }
  };
}
