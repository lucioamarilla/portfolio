/* Partir una imagen en pedacitos y decidir a dónde va cada uno. Lo usan los dos cambios de escena. */

/** Cuándo se desprende cada pedazo (0 a 1,2): primero cerca de uHeart, con borde irregular.
    uv va de 0 a 1 desde arriba a la izquierda. El mismo cálculo vale para los puntos y para el fondo. */
export const LEAVE = /* glsl */`
  uniform vec2 uHeart, uCells; uniform float uAspect;
  float hash(vec2 p) { return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }
  float noise(vec2 p) {
    vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f);
    return mix(mix(hash(i), hash(i + vec2(1.0, 0.0)), f.x), mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), f.x), f.y);
  }
  float leave(vec2 uv) {
    vec2 c = (floor(uv * uCells) + 0.5) / uCells, wide = vec2(uAspect, 1.0);
    return length((c - uHeart) * wide) / length(max(uHeart, 1.0 - uHeart) * wide) * 0.8 + noise(c * wide * 7.0) * 0.34 + hash(c * uCells) * 0.06;
  }`;

/** Cuántas columnas y filas de cuadraditos entran en `count` puntos. */
export function gridFor(count, width, height) {
  let cell = Math.sqrt(width * height / count);
  while (Math.ceil(width / cell) * Math.ceil(height / cell) > count) cell *= 1.004;
  return { cols: Math.ceil(width / cell), rows: Math.ceil(height / cell) };
}

/** Color promedio de cada cuadradito: at = [x, y] de 0 a 1, tone = rgb. */
export function cutUp(image, { cols, rows }) {
  const small = document.createElement('canvas');
  small.width = cols; small.height = rows;
  const ctx = small.getContext('2d', { willReadFrequently: true });
  ctx.imageSmoothingQuality = 'high';
  ctx.drawImage(image, 0, 0, cols, rows);
  const { data } = ctx.getImageData(0, 0, cols, rows), count = cols * rows, at = new Float32Array(count * 2), tone = new Uint8Array(count * 3);
  for (let i = 0; i < count; i++) {
    at[i * 2] = (i % cols + 0.5) / cols; at[i * 2 + 1] = (Math.floor(i / cols) + 0.5) / rows;
    tone.set(data.subarray(i * 4, i * 4 + 3), i * 3);
  }
  return { count, at, tone };
}

/** Ordena un conjunto por zonas y, dentro de cada zona, de oscuro a claro. */
function ranked({ count, at, tone }) {
  const order = Array.from({ length: count }, (_, i) => i), light = (i) => tone[i * 3] * 0.3 + tone[i * 3 + 1] * 0.59 + tone[i * 3 + 2] * 0.11;
  const split = (list, parts) => Array.from({ length: parts }, (_, k) => list.slice(Math.floor(k * list.length / parts), Math.floor((k + 1) * list.length / parts)));
  return split(order.sort((a, b) => at[a * 2] - at[b * 2]), 24)
    .flatMap((column) => split(column.sort((a, b) => at[a * 2 + 1] - at[b * 2 + 1]), 14).flatMap((zone) => zone.sort((a, b) => light(a) - light(b))));
}

/** Para cada pieza de `to`, cuál de `from` le toca: la de la misma zona y claridad parecida.
    Así nadie se cruza de punta a punta y la imagen se deforma como un líquido. */
export function pairUp(from, to) {
  const a = ranked(from), b = ranked(to), pair = new Uint32Array(to.count);
  b.forEach((target, i) => { pair[target] = a[Math.floor(i * a.length / b.length)]; });
  return pair;
}
