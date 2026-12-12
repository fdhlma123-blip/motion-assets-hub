export function pickNext(pool, previousId, seed = 0) {
  if (!Array.isArray(pool) || pool.length === 0) return null;
  const candidates = pool.filter((item) => item.id !== previousId);
  const list = candidates.length > 0 ? candidates : pool;
  const idx = Math.abs(seed) % list.length;
  return list[idx];
}
