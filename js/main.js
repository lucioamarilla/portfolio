/* Entrada. Decide si se ve el cuarto o la página, y descarga solo lo que hace falta. */

import { data } from './data/index.js';
import { $ } from './lib/dom.js';

const { profile, ui } = data;
const PAGE_HASHES = ['#sin-3d', '#proyectos', '#tecnologias', '#experiencia', '#sobre-mi', '#contacto'];
const root = document.documentElement;
const calm = window.matchMedia('(prefers-reduced-motion: reduce)');
const wait = (ms) => new Promise((done) => setTimeout(done, ms));
let landing = null, room = null, moving = false;

/** Lo que ven los módulos de cada lado: si la página está abierta y cómo pasar a ella. */
const page = {
  get isOpen() { return root.classList.contains('is-page'); },
  open: () => openPage()
};

const loadLanding = () => (landing ??= import('./landing/index.js').then(({ createLanding }) => createLanding($('page'), data, { onEnterRoom: enterRoom, onNearDoor: loadRoom })));
/** Resuelve cuando el cuarto está listo para verse, o en null si este equipo no puede. */
const loadRoom = () => (room ??= import('./room-app/index.js').then(({ startRoom }) => startRoom(data, page))
  .then(async (app) => { window.portfolio = app; await app.whenReady; return app; }).catch((reason) => { failRoom(reason); return null; })); // en la consola: portfolio.use('Board')

/** Cambia de lado, sin animación. */
async function setPage(open) {
  root.classList.toggle('is-page', open);
  $('page').hidden = !open;
  if (open !== PAGE_HASHES.includes(window.location.hash)) window.history.replaceState(null, '', open ? '#sin-3d' : window.location.pathname + window.location.search);
  window.dispatchEvent(new Event('portfolio:view'));
  if (open) (await loadLanding()).setActive(page.isOpen);
  else {
    landing?.then((view) => view.setActive(page.isOpen));
    window.scrollTo({ top: 0, behavior: 'instant' });
    loadRoom();
  }
}

/** Del cuarto a la página: lo que se veía se desprende en partículas, y esas mismas arman el retrato. */
async function openPage() {
  const app = window.portfolio;
  if (moving || page.isOpen) return;
  if (calm.matches || !app || app.mode === 'loading' || document.body.classList.contains('no-3d') || !['', '#sin-3d'].includes(window.location.hash)) { setPage(true); return; }
  moving = true;
  try {
    const view = await loadLanding(), scene = await view.ready;
    if (!scene) { await setPage(true); return; }
    root.classList.add('is-leaving'); // los botones del cuarto se apagan antes de la foto
    await wait(180);
    const photo = app.snapshot();
    root.classList.add('is-arriving');
    setPage(true);
    const { whole } = await scene.arriveFrom(photo);
    whole.then(() => root.classList.remove('is-arriving'));
  } finally {
    root.classList.remove('is-leaving');
    moving = false;
  }
}

/** De la página al cuarto: caminar hasta la puerta, que pasa a ser la del 3D, abrirla y entrar. */
async function enterRoom() {
  if (moving || !page.isOpen) return;
  if (calm.matches) { setPage(false); return; }
  moving = true;
  let approach = null, clean = null, walk = null;
  try {
    const loading = loadRoom(), view = await loadLanding();
    view.setActive(false);
    approach = await view.approachDoor();
    const app = await loading;
    if (app) {
      const first = app.follow.first, door = app.faceDoor();
      const { innerWidth: w, innerHeight: h } = window;
      await approach.alignTo(door ?? { left: w / 2 - h * 0.2, top: h * 0.08, width: h * 0.4, height: h * 0.84 });
      if (await view.ready) clean = await view.leaveTo(app.snapshot(), door);
      if (door) walk = () => app.walkIn(first);
    }
  } finally {
    root.classList.remove('is-arriving');
    setPage(false);
    approach?.release();
    requestAnimationFrame(() => requestAnimationFrame(() => clean?.())); // recién cuando el cuarto ya dibujó
    moving = false;
  }
  walk?.();
}

/** El 3D no pudo arrancar: el contenido queda disponible como página. */
function failRoom(reason) {
  console.error(reason);
  document.body.classList.add('no-3d');
  $('start-text').textContent = ui.start.failed;
  $('start-name').classList.add('is-shown');
}

document.title = ui.pageTitle;
$('start-name').textContent = profile.name;
$('start-tagline').textContent = ui.start.tagline;
$('progress').textContent = ui.start.loading;
$('start-enter').textContent = ui.start.enter;
$('start-page').textContent = ui.page;
$('start-page').addEventListener('click', page.open);
window.addEventListener('hashchange', () => { if (moving) return; const open = PAGE_HASHES.includes(window.location.hash); if (open !== page.isOpen) { if (open) openPage(); else setPage(false); } });
setPage(PAGE_HASHES.includes(window.location.hash));
