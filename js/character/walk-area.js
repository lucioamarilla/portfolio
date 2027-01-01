/* Por dónde se puede caminar y el camino más corto. */

import { clamp, lerp } from '../lib/math.js';

/** Lugar por el que se puede caminar. Todo en coordenadas del mundo.
    rects: [x0, x1, z0, z1]. circles: [x, z, radio]. */
export function createWalkArea({ bounds, rects = [], circles = [], y = 0, scale = 1, pace = 1, cell }) {
  const radius = 0.26 * scale;
  const [x0, x1, z0, z1] = bounds;
  const blocked = (x, z, r = radius) =>
    x < x0 + r || x > x1 - r || z < z0 + r || z > z1 - r
    || rects.some(([a, b, c, d]) => { const dx = x - clamp(x, a, b), dz = z - clamp(z, c, d); return dx * dx + dz * dz < r * r; })
    || circles.some(([cx, cz, cr]) => (x - cx) ** 2 + (z - cz) ** 2 < (r + cr) ** 2);

  const cols = Math.ceil((x1 - x0) / cell), rows = Math.ceil((z1 - z0) / cell);
  const center = (i) => [x0 + (i % cols + 0.5) * cell, z0 + (Math.floor(i / cols) + 0.5) * cell];
  const wall = new Uint8Array(cols * rows);
  for (let i = 0; i < wall.length; i++) wall[i] = Number(blocked(...center(i), radius * 1.04));

  function nearestFree(x, z) {
    let best = -1, distance = Infinity;
    for (let i = 0; i < wall.length; i++) {
      if (wall[i]) continue;
      const [cx, cz] = center(i), d = (cx - x) ** 2 + (cz - z) ** 2;
      if (d < distance) { distance = d; best = i; }
    }
    return best;
  }

  function clear([ax, az], [bx, bz]) {
    const steps = Math.ceil(Math.hypot(bx - ax, bz - az) / (cell * 0.5));
    for (let i = 1; i < steps; i++) if (blocked(lerp(ax, bx, i / steps), lerp(az, bz, i / steps), radius * 0.98)) return false;
    return true;
  }

  return {
    blocked, y, scale, pace, bounds, rects,
    /** Lista de puntos para llegar de un lugar a otro esquivando obstáculos (A*). */
    path(from, to) {
      const start = nearestFree(...from), goal = nearestFree(...to);
      const end = blocked(...to) ? center(goal) : to;
      if (clear(from, end)) return [end];
      const cost = new Float32Array(wall.length).fill(Infinity), parent = new Int32Array(wall.length).fill(-1);
      const open = [[0, start]]; // montículo binario [prioridad, celda]
      const swap = (a, b) => { const t = open[a]; open[a] = open[b]; open[b] = t; };
      const push = (item) => { open.push(item); let i = open.length - 1; while (i && open[(i - 1) >> 1][0] > open[i][0]) { swap(i, (i - 1) >> 1); i = (i - 1) >> 1; } };
      const pop = () => {
        const top = open[0], last = open.pop();
        if (open.length) { open[0] = last; let i = 0; for (;;) { let m = i; for (const n of [2 * i + 1, 2 * i + 2]) if (n < open.length && open[n][0] < open[m][0]) m = n; if (m === i) break; swap(i, m); i = m; } }
        return top;
      };
      cost[start] = 0;
      const gx = goal % cols, gz = Math.floor(goal / cols);
      while (open.length) {
        const [, i] = pop();
        if (i === goal) break;
        const cx = i % cols, cz = Math.floor(i / cols);
        for (let dx = -1; dx <= 1; dx++) for (let dz = -1; dz <= 1; dz++) {
          const nx = cx + dx, nz = cz + dz, n = nz * cols + nx;
          if ((!dx && !dz) || nx < 0 || nz < 0 || nx >= cols || nz >= rows || wall[n]) continue;
          if (dx && dz && (wall[cz * cols + nx] || wall[nz * cols + cx])) continue; // no corta esquinas
          const c = cost[i] + Math.hypot(dx, dz);
          if (c >= cost[n]) continue;
          cost[n] = c; parent[n] = i;
          push([c + Math.hypot(nx - gx, nz - gz), n]);
        }
      }
      const cells = [end];
      for (let i = goal; i !== -1 && i !== start; i = parent[i]) cells.push(center(i));
      cells.push(from);
      cells.reverse();
      const smooth = []; // salta los puntos intermedios que se pueden cruzar en línea recta
      for (let i = 0; i < cells.length - 1;) {
        let k = cells.length - 1;
        while (k > i + 1 && !clear(cells[i], cells[k])) k--;
        smooth.push(cells[k]);
        i = k;
      }
      return smooth;
    }
  };
}
