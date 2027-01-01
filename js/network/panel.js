/* El panel de la red: ping, datos de cada edificio y los botones de corte. */

import { $, button, el, fields, link } from '../lib/dom.js';

export function createPanel({ data, ui, nodes, links, activeLink, activeCarrier, onSend, onCut, onSelect, onPanel }) {
  const texts = ui.network, { buildings } = data;
  const panel = $('net'), paper = panel.firstElementChild;
  let from = 'acopio', to = 'empaque';
  const head = el('div', { class: 'stack' }), log = el('ol', { 'aria-live': 'polite' });
  const option = (id, name, current) => { const o = el('option', { value: id }, name); o.selected = id === current; return o; };
  const fromSelect = el('select', { id: 'net-from' }), toSelect = el('select', { id: 'net-to' });
  const fillSelects = () => {
    fromSelect.replaceChildren(...buildings.map((b) => option(b.id, b.name, from)));
    toSelect.replaceChildren(...buildings.filter((b) => b.id !== from).map((b) => option(b.id, b.name, to)), option('internet', texts.internet, to));
  };
  fromSelect.addEventListener('change', () => { from = fromSelect.value; if (to === from) to = buildings.find((b) => b.id !== from).id; fillSelects(); });
  toSelect.addEventListener('change', () => { to = toSelect.value; });
  const form = el('form', {}, el('label', { for: 'net-from' }, texts.from), fromSelect, el('label', { for: 'net-to' }, texts.to), toSelect,
    el('button', { type: 'submit', class: 'tape' }, texts.send));
  form.addEventListener('submit', (e) => { e.preventDefault(); onSend(from, to); });
  paper.append(el('button', { type: 'button', class: 'close', 'aria-label': ui.close, onclick: () => setOpen(false) }, 'x'), head, form, log, el('p', { class: 'note' }, data.note, ' ', link(texts.repo, data.url)));

  function setOpen(open) { panel.classList.toggle('is-visible', open); onPanel(open); }

  function renderSteps(steps) {
    while (log.childElementCount > steps.length) log.lastElementChild.remove();
    if (steps.length === 1) log.replaceChildren();
    for (let i = log.childElementCount; i < steps.length; i++) log.append(el('li', steps[i].fail ? { class: 'is-fail' } : {}, steps[i].text));
    if (steps.length > 1) paper.scrollTop = Math.max(paper.scrollTop, log.offsetTop + log.offsetHeight - paper.clientHeight + 20);
  }

  function render(selected) {
    const cutButton = (id, label) => button(label, () => onCut(id, !links.get(id).cut), links.get(id).cut ? 'tape' : 'tape is-red');
    if (!selected) {
      head.replaceChildren(el('h2', {}, data.title), el('p', {}, data.intro));
      return;
    }
    const { data: b, carrier, rack } = nodes.get(selected), l = links.get(selected);
    const all = button(texts.all, () => onSelect(null), 'link');
    if (rack) { head.replaceChildren(all, el('h2', {}, b.name), ...b.devices.map(([name, text]) => el('p', {}, el('span', { class: 'accent' }, `${name}: `), text))); return; }
    if (carrier) {
      const status = l.cut ? 'Cortado' : selected === 'A' ? 'Salida principal' : activeCarrier() === 'B' ? 'Activa: ISP-A está cortado' : 'Salida de respaldo';
      head.replaceChildren(all, el('h2', {}, b.name), fields([['Estado', status], ['Prueba', b.ip]]), cutButton(selected, `${l.cut ? texts.repairIsp : texts.cutIsp} ${b.name}`));
      return;
    }
    const status = !l.cut ? 'Enlace principal' : !l.backup ? 'Aislado, sin respaldo' : l.ready ? `Por el respaldo ${b.backup}` : 'Rapid-PVST cambia al respaldo';
    head.replaceChildren(all, el('h2', {}, b.name),
      fields([
        ['Estado', el('span', { class: activeLink(selected) ? 'accent' : 'alert' }, status)],
        ...Object.entries(b.switches),
        ['Enlace', b.meters ? `${b.link}, ${b.meters} m de fibra` : `${b.link}, en el rack`],
        ['Respaldo', b.backup || 'No tiene'],
        ['VLAN', b.vlans],
        ['Puestos', `${b.ports.reduce((x, y) => x + y)}`],
        ...b.ports.flatMap((n, i) => (n ? [[`  ${data.portNames[i]}`, String(n)]] : []))
      ]),
      cutButton(selected, l.cut ? texts.repair : texts.cut));
  }

  fillSelects();

  return {
    render, renderSteps, setOpen,
    get isOpen() { return panel.classList.contains('is-visible'); },
    clearLog: () => log.replaceChildren(),
    scrollTop: () => { paper.scrollTop = 0; },
    /** El edificio elegido pasa a ser el origen. */
    setFrom(id) { from = id; if (to === from) to = 'internet'; fillSelects(); },
    ping(target) { to = target; if (from === to) from = buildings.find((b) => b.id !== to).id; fillSelects(); onSend(from, to); }
  };
}
