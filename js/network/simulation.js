/* Simulación: enlaces, cortes, respaldo y ping. */

import { createLinks } from './links.js';
import { createPackets } from './packets.js';
import { createPanel } from './panel.js';
import { createPinger } from './ping.js';
import { createSite } from './site.js';
import { createTags } from './tags.js';

export function createNetwork(data, ui, { camera, sound, reducedMotion, onPing, onPick, onPanel, onStep }) {
  const { site, nodes, devices, windows, signs, area, ground } = createSite(data);
  const { buildings, carriers } = data;
  const names = { CORE: 'SW-CORE-MDF', ROUTER: 'R1-INTERVLAN', FIREWALL: 'ASA5505', EDGE: 'R1-EDGE' };
  let selected = null;

  const { links, activeLink, activeCarrier, paint } = createLinks({ site, buildings, carriers });
  const packets = createPackets({ site, links, activeLink, reducedMotion });
  const tags = createTags({ camera, site, nodes, devices, names: Object.values(names), onPick });
  const panel = createPanel({
    data, ui, nodes, links, activeLink, activeCarrier, onPanel,
    onSend: (from, to) => pinger.send(from, to),
    onCut: setCut,
    onSelect: select
  });
  const pinger = createPinger({
    buildings, carriers, names, devices, links, activeLink, activeCarrier, packets, sound, onPing, onStep,
    highlight: tags.highlight, onSteps: panel.renderSteps
  });

  const paintLinks = () => paint(selected, tags.tags);
  const render = () => panel.render(selected);

  function setCut(id, cut) {
    const l = links.get(id);
    l.cut = cut;
    l.ready = !cut || !l.backup;
    if (cut) sound.fail(); else sound.packet(4);
    if (cut && l.backup) { // Rapid-PVST tarda un instante en levantar el respaldo
      setTimeout(() => { if (!l.cut) return; l.ready = true; sound.packet(7); paintLinks(); render(); }, reducedMotion.matches ? 0 : 1300);
    }
    paintLinks();
    render();
  }

  function select(id) {
    selected = id;
    if (!pinger.busy && pinger.hasSteps) { pinger.clear(); panel.clearLog(); }
    tags.setActive(id);
    if (id && !nodes.get(id).carrier && !nodes.get(id).rack) panel.setFrom(id);
    if (id) sound.select();
    paintLinks();
    render();
    panel.scrollTop();
  }

  paintLinks();
  render();

  return {
    site, nodes, windows, signs, area, ground, chase: packets.chase, setPanel: panel.setOpen,
    get panelOpen() { return panel.isOpen; },
    sky: site.getObjectByName('Site_Sky').material.uniforms.uNight,
    paintSky: site.getObjectByName('Site_Sky').userData.paint,
    get selected() { return selected; },
    setNear: tags.setNear,
    select,
    ping: panel.ping,
    open() { tags.setVisible(true); panel.setOpen(window.innerWidth > 900); panel.scrollTop(); },
    close() {
      pinger.cancel();
      panel.clearLog();
      packets.chase.active = false;
      panel.setOpen(false); tags.setVisible(false);
      tags.highlight(null);
      select(null);
    },
    update(dt) { packets.place(dt); tags.place(selected); }
  };
}
