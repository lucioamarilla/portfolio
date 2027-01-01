/* Azar con semilla. */

/** Aleatorio con semilla: la escena se ve igual en cada carga. */
export function seededRandom(seed) {
  return () => {
    seed = (seed * 16807) % 2147483647;
    return (seed - 1) / 2147483646;
  };
}
