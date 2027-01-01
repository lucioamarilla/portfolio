/* Reproductor de música. */

import { $, button, el, link } from '../lib/dom.js';

const videoId = (url) => url.match(/(?:v=|youtu\.be\/|embed\/|shorts\/|live\/)([\w-]{11})/)?.[1];

/** Lista de temas de YouTube. El reproductor se descarga recién con el primer clic. */
export function createMusic({ music, ui }, { onOpen, onClose }) {
  const panel = $('music'), status = panel.querySelector('p');
  const tracks = music.tracks.map(({ name, links }) => ({ name, ids: links.map(videoId).filter(Boolean) }));
  const title = el('h2', {});
  const failed = new Set(); // videos que no se pudieron reproducir
  let api = null, player = null, index = -1, current = null, playing = false;

  function loadApi() {
    api ??= new Promise((resolve, reject) => {
      window.onYouTubeIframeAPIReady = () => resolve(window.YT);
      document.head.append(el('script', { src: 'https://www.youtube.com/iframe_api', onerror: () => { api = null; reject(); } }));
    });
    return api;
  }

  const available = (track) => track.ids.find((id) => !failed.has(id));

  /** Posición del próximo tema que se pueda reproducir, o -1. */
  function nextIndex() {
    const order = tracks.map((_, i) => (index + 1 + i) % tracks.length).filter((i) => available(tracks[i]));
    if (!music.shuffle || order.length < 2) return order[0] ?? -1;
    const others = order.filter((i) => i !== index);
    return others[Math.floor(Math.random() * others.length)];
  }

  function showError(text) {
    panel.classList.add('has-error');
    status.replaceChildren(`${text} `, link(music.openLink, `https://www.youtube.com/watch?v=${current}`));
  }

  async function load(i) {
    if (i < 0) return showError(music.error);
    index = i;
    current = available(tracks[i]);
    title.textContent = title.title = tracks[i].name;
    if (window.location.protocol === 'file:') return showError(music.onlyOnline); // YouTube lo bloquea
    if (player) return player.loadVideoById(current, 0);
    status.textContent = music.loading;
    try {
      const YT = await loadApi();
      if (player || !panel.classList.contains('is-visible')) return;
      status.textContent = '';
      const created = new YT.Player('music-player', {
        width: '100%', height: '200', videoId: current,
        playerVars: { autoplay: 1, playsinline: 1, rel: 0 },
        events: {
          onReady() {
            player = created;
            player.setVolume(60);
            if (panel.classList.contains('is-visible')) player.playVideo(); else player.stopVideo();
          },
          onStateChange({ data }) {
            playing = data === YT.PlayerState.PLAYING;
            if (data === YT.PlayerState.ENDED) next();
          },
          onError() { // borrado, bloqueado en el país o no se puede insertar
            failed.add(current);
            load(available(tracks[index]) ? index : nextIndex());
          }
        }
      });
    } catch {
      showError(music.error);
    }
  }

  const next = () => load(nextIndex());

  function close() {
    player?.stopVideo();
    playing = false;
    index = -1; // la próxima vez arranca de nuevo por el primero
    if (panel.classList.contains('is-visible')) onClose();
    panel.classList.remove('is-visible');
  }

  panel.querySelector('header').append(
    title,
    button(music.next, next, ''),
    el('button', { type: 'button', 'aria-label': ui.close, onclick: close }, 'x'));

  return {
    close, next,
    get playing() { return playing; },
    /** Abre el reproductor; si ya está abierto, pasa al siguiente tema. */
    play() {
      panel.classList.remove('has-error');
      panel.classList.add('is-visible');
      onOpen();
      next();
    }
  };
}
