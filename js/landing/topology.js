/* Croquis de la red de Papel Misionero, dibujado a partir de sus datos. */

const NS = 'http://www.w3.org/2000/svg';
const svg = (tag, props, ...children) => {
  const node = document.createElementNS(NS, tag);
  for (const [key, value] of Object.entries(props)) node.setAttribute(key, value);
  node.append(...children);
  return node;
};

export function createTopology({ buildings, rack, carriers, title }) {
  const box = (x, y, w, text, className = '') => svg('g', { class: className }, svg('rect', { x: x - w / 2, y: y - 17, width: w, height: 34 }), svg('text', { x, y: y + 6 }, text));
  const wire = (...points) => svg('polyline', { points: points.map((p) => p.join(',')).join(' ') });
  const parts = [], CHAIN = 128;
  Object.values(carriers).forEach(({ name }, i) => { const x = 66 + i * 124; parts.push(wire([x, 47], [x, 62], [CHAIN, 62], [CHAIN, 80]), box(x, 30, 92, name)); });
  rack.devices.forEach(([name], i) => { const y = 97 + i * 74; if (i) parts.push(wire([CHAIN, y - 57], [CHAIN, y - 17])); parts.push(box(CHAIN, y, 168, name, i === rack.devices.length - 1 ? 'core' : '')); });
  const coreY = 97 + (rack.devices.length - 1) * 74, right = 470, trunk = 292;
  buildings.forEach((b, i) => {
    const y = 30 + i * 46;
    for (const shift of b.backup ? [-4, 4] : [0]) parts.push(wire([212, coreY + shift], [trunk + shift, coreY + shift], [trunk + shift, y + shift], [right - 92, y + shift]));
    parts.push(box(right, y, 184, b.name));
  });
  return svg('svg', { class: 'topology', viewBox: '0 0 570 384', role: 'img', 'aria-label': `${title}: ${rack.devices.map(([n]) => n).join(', ')}, y desde ahí un enlace a cada uno de los ${buildings.length} edificios. ${buildings.filter((b) => b.backup).map((b) => b.name).join(', ')} tienen enlace de respaldo.` }, ...parts);
}
