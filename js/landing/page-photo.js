/* Una foto aproximada de la página, para partirla en cuadraditos: paredes, papeles, imágenes y palabras
   donde están ahora. El navegador no deja fotografiar HTML; a este tamaño de píxel no se nota. */

import { wallTiles } from './walls.js';

const PAINTED = { tape: '#d6c189', 'sheet-paper': '#eceae2' }; // los que tienen el fondo dibujado con imágenes

const LOCKED = window.location.protocol === 'file:'; // ahí el navegador no deja leer un lienzo con imágenes de archivo

export function photographPage(root) {
  const canvas = document.createElement('canvas'), W = window.innerWidth, H = window.innerHeight, zoom = root.getBoundingClientRect().width / root.offsetWidth;
  canvas.width = Math.round(W / 2); canvas.height = Math.round(H / 2);
  const ctx = canvas.getContext('2d');
  ctx.scale(canvas.width / W, canvas.height / H);
  const seen = (r) => r.width && r.bottom > 0 && r.top < H && r.right > 0 && r.left < W;

  function wall(box, style) {
    const tile = wallTiles.get(style.getPropertyValue('--wall').trim());
    ctx.fillStyle = style.backgroundColor; ctx.fillRect(box.left, box.top, box.width, box.height);
    if (!tile) return;
    const pattern = ctx.createPattern(tile, 'repeat'), size = (parseFloat(style.backgroundSize) || tile.width) / tile.width * zoom;
    pattern.setTransform(new DOMMatrix([size, 0, 0, size, box.left, box.top]));
    ctx.fillStyle = pattern; ctx.fillRect(box.left, box.top, box.width, box.height);
  }
  const bands = [...root.querySelectorAll('.band')], last = bands.at(-1);
  wall({ left: 0, top: 0, width: W, height: H }, getComputedStyle(last)); // la pared sigue a los costados

  for (const band of bands) {
    const box = band.getBoundingClientRect();
    if (!seen(box)) continue;
    wall(box, getComputedStyle(band));
    for (const node of band.querySelectorAll('*')) {
      const r = node.getBoundingClientRect();
      if (!seen(r)) continue;
      if (node.tagName === 'IMG') { if (!LOCKED && node.complete && node.naturalWidth) ctx.drawImage(node, r.left, r.top, r.width, r.height); continue; }
      const style = getComputedStyle(node), color = PAINTED[[...node.classList].find((c) => PAINTED[c])] ?? style.backgroundColor;
      if (!/, 0\)$|transparent/.test(color)) { ctx.fillStyle = color; ctx.fillRect(r.left, r.top, r.width, r.height); }
    }
    const walker = document.createTreeWalker(band, NodeFilter.SHOW_TEXT), range = document.createRange();
    while (walker.nextNode()) {
      const text = walker.currentNode, style = getComputedStyle(text.parentElement);
      for (const word of text.data.matchAll(/\S+/g)) {
        range.setStart(text, word.index); range.setEnd(text, word.index + word[0].length);
        const r = range.getBoundingClientRect();
        if (!seen(r)) continue;
        ctx.font = `${style.fontWeight} ${parseFloat(style.fontSize) * zoom}px ${style.fontFamily}`;
        ctx.fillStyle = style.color; ctx.textBaseline = 'middle';
        ctx.fillText(word[0], r.left, r.top + r.height / 2);
      }
    }
  }
  return canvas;
}
