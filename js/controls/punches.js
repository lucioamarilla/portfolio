/* Golpecitos de animación en los objetos. */

/** Rebote corto al tocar un objeto. */
export function createPunches() {
  const active = new Map();
  return {
    hit(object, strength = 0.07) { active.set(object, { t: 0, strength }); },
    update(dt) {
      if (!active.size) return false;
      active.forEach((p, object) => {
        p.t += dt / 0.42;
        const wave = p.t < 1 ? Math.sin(p.t * Math.PI * 3) * (1 - p.t) ** 2 * p.strength : 0;
        object.scale.set(1 + wave * 0.6, 1 - wave, 1 + wave * 0.6);
        if (p.t >= 1) { object.scale.setScalar(1); active.delete(object); }
      });
      return true;
    }
  };
}
