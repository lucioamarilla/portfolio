/* Foto del HTML para el monitor 3D. */

import * as THREE from 'three';

/** Transformación CSS que lleva una caja de w x h a cuatro esquinas (homografía). */
export function matrixToCorners(w, h, [p0, p1, p2, p3]) {
  const dx1 = p1.x - p3.x, dx2 = p2.x - p3.x, dx3 = p0.x - p1.x + p3.x - p2.x;
  const dy1 = p1.y - p3.y, dy2 = p2.y - p3.y, dy3 = p0.y - p1.y + p3.y - p2.y;
  const det = dx1 * dy2 - dx2 * dy1;
  const g = (dx3 * dy2 - dx2 * dy3) / det, k = (dx1 * dy3 - dx3 * dy1) / det;
  const a = p1.x - p0.x + g * p1.x, b = p2.x - p0.x + k * p2.x;
  const d = p1.y - p0.y + g * p1.y, e = p2.y - p0.y + k * p2.y;
  return `matrix3d(${[a / w, d / w, 0, g / w, b / h, e / h, 0, k / h, 0, 0, 1, 0, p0.x, p0.y, 0, 1].join()})`;
}

/** Dibuja un elemento en un canvas: fondos, bordes y texto, palabra por palabra. */
function paintElement(root, ctx) {
  const origin = root.getBoundingClientRect();
  const range = document.createRange();
  const visibleColor = (color) => color !== 'transparent' && !/, 0\)$|\/ 0\)$/.test(color);

  function paintText(node, style) {
    ctx.font = `${style.fontWeight} ${style.fontSize} ${style.fontFamily}`;
    ctx.fillStyle = style.color;
    for (const { 0: word, index } of node.data.matchAll(/\S+/g)) {
      range.setStart(node, index);
      range.setEnd(node, index + word.length);
      const rect = range.getClientRects()[0];
      if (!rect) continue;
      const { fontBoundingBoxAscent: up, fontBoundingBoxDescent: down } = ctx.measureText(word);
      ctx.fillText(word, rect.left - origin.left, rect.top - origin.top + rect.height * up / (up + down));
    }
  }

  (function paint(element) {
    const rect = element.getBoundingClientRect();
    const style = getComputedStyle(element);
    if (style.display === 'none' || !rect.width) return;
    const x = rect.left - origin.left, y = rect.top - origin.top;
    ctx.save();
    ctx.beginPath();
    ctx.roundRect(x, y, rect.width, rect.height, parseFloat(style.borderTopLeftRadius) || 0);
    if (visibleColor(style.backgroundColor)) {
      ctx.fillStyle = style.backgroundColor;
      ctx.fill();
    }
    if (parseFloat(style.borderTopWidth) && visibleColor(style.borderTopColor)) {
      ctx.strokeStyle = style.borderTopColor;
      if (!parseFloat(style.borderLeftWidth)) { ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + rect.width, y); }
      ctx.stroke();
    }
    if (style.overflowY !== 'visible') { // respeta el scroll
      ctx.beginPath();
      ctx.rect(x, y, rect.width, rect.height);
      ctx.clip();
    }
    for (const child of element.childNodes) {
      if (child.nodeType === Node.TEXT_NODE) paintText(child, style);
      else if (child.nodeType === Node.ELEMENT_NODE) paint(child);
    }
    ctx.restore();
  })(root);
}

/** Plano transparente delante de una pantalla 3D, con la foto de su HTML. */
export function createMirror(screen, element) {
  const { width, height } = screen.userData;
  const canvas = document.createElement('canvas');
  canvas.width = 1280;
  canvas.height = Math.round(1280 * height / width);
  const ctx = canvas.getContext('2d');
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 4;
  const mesh = new THREE.Mesh(
    new THREE.PlaneGeometry(width, height),
    new THREE.MeshBasicMaterial({ map: texture, transparent: true })
  );
  mesh.name = `${screen.name}_Mirror`;
  mesh.position.z = 0.0012;
  screen.add(mesh);

  return {
    mesh, material: mesh.material,
    update() {
      const { transform } = element.style;
      element.style.transform = 'none'; // se mide sin perspectiva
      const scale = canvas.width / element.offsetWidth;
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      ctx.setTransform(scale, 0, 0, scale, 0, 0);
      paintElement(element, ctx);
      element.style.transform = transform;
      texture.needsUpdate = true;
    }
  };
}
