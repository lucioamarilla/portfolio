/* El ping: el recorrido salto por salto y lo que se cuenta en cada uno. */

import * as THREE from 'three';

const line = (...points) => { const c = new THREE.CurvePath(); for (let i = 1; i < points.length; i++) c.add(new THREE.LineCurve3(points[i - 1], points[i])); return c; };
const reversed = (path) => { const n = 40; return new THREE.CatmullRomCurve3(Array.from({ length: n + 1 }, (_, i) => path.getPointAt(1 - i / n)), false, 'catmullrom', 0); };
const travelPause = 900; // al terminar, la cámara se queda un momento antes de volver

export function createPinger({ buildings, carriers, names, devices, links, activeLink, activeCarrier, packets, sound, highlight, onSteps, onPing, onStep }) {
  const byId = Object.fromEntries(buildings.map((b) => [b.id, b]));
  const { CORE, ROUTER, FIREWALL, EDGE } = names;
  let run = 0, steps = [], busy = false;

  async function send(from, to) {
    const id = ++run;
    packets.drop();
    const source = byId[from], sourceSwitch = Object.keys(source.switches)[0];
    const internet = to === 'internet';
    const target = byId[to];
    const targetSwitch = target && Object.keys(target.switches)[0];
    const carrier = activeCarrier();
    const ip = internet ? carriers[carrier ?? 'A'].ip : target.switches[targetSwitch];
    steps = []; busy = true;
    onPing();

    const say = (text, fail = false) => { if (id !== run) throw id; steps.push({ text, fail }); onSteps(steps); onStep(text); sound.packet(steps.length); };
    const travel = async (path, reply) => { await packets.hop(path, reply); if (id !== run) throw id; };
    const over = (b) => {
      const l = links.get(b.id), viaBackup = l.cut;
      if (!b.meters) return `dentro del rack${viaBackup ? `, por el respaldo ${b.backup}` : ''}`;
      return viaBackup ? `por el enlace de respaldo ${b.backup}` : `${b.meters} m de fibra (${b.link})`;
    };
    const isolated = (b) => `${Object.keys(b.switches)[0]} está aislado: ${b.link} está cortado${b.backup ? ' y el respaldo todavía no levantó' : ' y no tiene respaldo'}`;
    const trip = []; // para volver por el mismo camino
    const go = async (path) => { trip.push(path); await travel(path); };

    try {
      say(`PC-${source.code}-01 (VLAN ${source.vlan}) manda un ping a ${ip}`);
      const first = activeLink(from);
      if (!first) return finish(say(isolated(source), true));
      say(`${sourceSwitch} a ${CORE}, ${over(source)}`);
      await go(reversed(first.path));
      highlight(CORE);
      await go(line(first.path.getPointAt(0), devices[CORE], devices[ROUTER]));
      highlight(ROUTER);
      if (internet) {
        say(`${ROUTER} lo manda por la ruta por defecto`);
        await go(line(devices[ROUTER], devices[FIREWALL])); highlight(FIREWALL);
        say(`${FIREWALL} lo deja salir y va a permitir solo la respuesta`);
        await go(line(devices[FIREWALL], devices[EDGE])); highlight(EDGE);
        if (!carrier) return finish(say('Sin salida: los dos proveedores están cortados', true));
        say(`${EDGE} traduce la dirección (NAT) y sale por ${carriers[carrier].name}${carrier === 'B' ? ', la ruta de respaldo' : ''}`);
        const { path } = links.get(carrier).primary;
        await go(line(devices[EDGE], path.getPointAt(0)));
        await go(path);
      } else {
        say(`${ROUTER} lo pasa de la VLAN ${source.vlan} a la 99`);
        await go(line(devices[ROUTER], devices[CORE])); highlight(CORE);
        const last = activeLink(to);
        if (!last) return finish(say(isolated(target), true));
        say(`${CORE} a ${targetSwitch}, ${over(target)}`);
        await go(line(devices[CORE], last.path.getPointAt(0)));
        await go(last.path);
      }
      highlight(null);
      sound.select();
      for (const path of trip.reverse()) await travel(reversed(path), true);
      say(`Respuesta de ${ip}`);
      finish();
    } catch (reason) {
      if (typeof reason !== 'number') throw reason; // se pidió otro ping en el medio
    }

    function finish() {
      const failed = steps.at(-1).fail;
      if (failed) sound.fail();
      highlight(null);
      setTimeout(() => { if (!busy) packets.chase.active = false; }, travelPause);
      busy = false;
      onSteps(steps);
    }
  }

  return {
    send,
    get busy() { return busy; },
    get hasSteps() { return steps.length > 0; },
    clear() { steps = []; },
    /** Corta el ping en curso, si lo hay. */
    cancel() { run++; packets.drop(); steps = []; busy = false; }
  };
}
