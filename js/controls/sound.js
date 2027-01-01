/* Efectos de sonido, sintetizados. */

export function createSound() {
  let context = null, master = null, noise = null, fan = null, muted = false;

  function start() {
    if (context) { if (context.state === 'suspended') context.resume(); return; }
    const Context = window.AudioContext ?? window.webkitAudioContext;
    if (!Context) return;
    context = new Context();
    master = context.createGain();
    master.gain.value = muted ? 0 : 0.5;
    master.connect(context.destination);
    noise = context.createBuffer(1, context.sampleRate, context.sampleRate);
    const data = noise.getChannelData(0);
    for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
  }

  function envelope(volume, attack, length, delay) {
    const gain = context.createGain(), t = context.currentTime + delay;
    gain.gain.setValueAtTime(0.0001, t);
    gain.gain.linearRampToValueAtTime(volume, t + attack);
    gain.gain.exponentialRampToValueAtTime(0.0001, t + attack + length);
    gain.connect(master);
    return { gain, t, end: t + attack + length + 0.02 };
  }

  function tone(frequency, { to = frequency, type = 'sine', volume = 0.2, length = 0.1, attack = 0.003, delay = 0 } = {}) {
    if (!context || muted) return;
    const { gain, t, end } = envelope(volume, attack, length, delay);
    const osc = context.createOscillator();
    osc.type = type;
    osc.frequency.setValueAtTime(frequency, t);
    osc.frequency.exponentialRampToValueAtTime(to, t + length);
    osc.connect(gain);
    osc.start(t); osc.stop(end);
  }

  function hiss({ frequency = 1800, to = frequency, q = 1, type = 'bandpass', volume = 0.2, length = 0.08, attack = 0.002, delay = 0 } = {}) {
    if (!context || muted) return;
    const { gain, t, end } = envelope(volume, attack, length, delay);
    const source = context.createBufferSource(), filter = context.createBiquadFilter();
    source.buffer = noise;
    source.loop = true;
    filter.type = type;
    filter.Q.value = q;
    filter.frequency.setValueAtTime(frequency, t);
    filter.frequency.exponentialRampToValueAtTime(to, t + length);
    source.connect(filter).connect(gain);
    source.start(t, Math.random() * 0.8); source.stop(end);
  }

  return {
    start,
    get muted() { return muted; },
    set muted(value) {
      muted = value;
      if (master) master.gain.setTargetAtTime(value ? 0 : 0.5, context.currentTime, 0.03);
    },
    hover: () => tone(720, { to: 860, volume: 0.035, length: 0.05 }),
    select: () => { tone(420, { to: 640, type: 'triangle', volume: 0.13, length: 0.09 }); tone(840, { volume: 0.05, length: 0.08, delay: 0.05 }); },
    key: () => { hiss({ frequency: 1500 + Math.random() * 900, q: 1.4, volume: 0.16, length: 0.028 }); tone(150 + Math.random() * 40, { volume: 0.09, length: 0.03 }); },
    land: () => { tone(120, { to: 48, volume: 0.16, length: 0.14 }); hiss({ frequency: 500, volume: 0.08, length: 0.09 }); },
    step: () => { hiss({ frequency: 340 + Math.random() * 160, q: 0.9, volume: 0.075, length: 0.05 }); tone(96, { to: 60, volume: 0.05, length: 0.05 }); },
    door: () => { tone(170, { to: 120, type: 'square', volume: 0.05, length: 0.05 }); hiss({ frequency: 2100, q: 2, volume: 0.14, length: 0.03 }); hiss({ frequency: 420, to: 760, q: 5, volume: 0.07, length: 0.8, attack: 0.25, delay: 0.12 }); },
    shut: () => { tone(105, { to: 46, volume: 0.26, length: 0.16 }); hiss({ frequency: 700, volume: 0.12, length: 0.06 }); },
    whoosh: () => hiss({ frequency: 260, to: 1300, q: 0.8, volume: 0.09, length: 0.65, attack: 0.2 }),
    click: () => { hiss({ frequency: 2600, q: 2, volume: 0.25, length: 0.02 }); tone(190, { to: 90, volume: 0.2, length: 0.05 }); },
    boot: () => { tone(988, { type: 'square', volume: 0.05, length: 0.09 }); },
    ready: () => [523, 659, 784].forEach((f, i) => tone(f, { type: 'triangle', volume: 0.09, length: 0.22, delay: i * 0.075 })),
    off: () => tone(420, { to: 90, type: 'triangle', volume: 0.14, length: 0.4 }),
    packet: (step = 0) => tone(560 * 1.122 ** step, { type: 'triangle', volume: 0.09, length: 0.08 }),
    found: () => [659, 880, 1175].forEach((f, i) => tone(f, { volume: 0.08, length: 0.2, delay: i * 0.08 })),
    fail: () => { tone(220, { to: 150, type: 'sawtooth', volume: 0.07, length: 0.22 }); tone(165, { to: 110, type: 'sawtooth', volume: 0.07, length: 0.3, delay: 0.16 }); },
    /** Zumbido de los ventiladores, de 0 a 1. */
    fans(level) {
      if (!context) return;
      if (!fan) {
        if (level < 0.02) return;
        const source = context.createBufferSource(), filter = context.createBiquadFilter(), gain = context.createGain();
        source.buffer = noise; source.loop = true;
        filter.type = 'lowpass'; gain.gain.value = 0;
        source.connect(filter).connect(gain).connect(master);
        source.start();
        fan = { filter, gain };
      }
      fan.gain.gain.setTargetAtTime(level * 0.022, context.currentTime, 0.1);
      fan.filter.frequency.setTargetAtTime(120 + level * 260, context.currentTime, 0.1);
    }
  };
}
