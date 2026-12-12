/**
 * Deterministic selection with short-term memory.
 * previous may be an ID or an array of recently selected IDs.
 */
export function pickNext(pool, previous = null, seed = 0) {
  if (!Array.isArray(pool) || pool.length === 0) return null;

  const history = (Array.isArray(previous) ? previous : [previous])
    .filter((value) => value !== null && value !== undefined)
    .map((value) => typeof value === "string" ? value : value.id);

  // Avoid every item in the supplied history when possible. This is stronger
  // than checking only the immediately previous item and prevents short loops.
  const candidates = pool.filter((item) => !history.includes(item.id));
  const available = candidates.length ? candidates : pool;
  const numericSeed = Number.isFinite(seed) ? Math.trunc(seed) : 0;
  const index = ((Math.abs(numericSeed) % available.length) + available.length) % available.length;
  return available[index];
}

/**
 * Select a coherent set of shot treatments while independently avoiding
 * adjacent repetition in motion, transition, and background.
 */
export function pickShotTreatment({ motions = [], transitions = [], backgrounds = [] }, previous = {}, seed = 0) {
  return {
    motion: pickNext(motions, previous.motion, seed),
    transition: pickNext(transitions, previous.transition, seed + 1),
    background: pickNext(backgrounds, previous.background, seed + 2)
  };
}
