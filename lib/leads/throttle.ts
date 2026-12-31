/**
 * Slows down repeat posts. In memory, so it is per server instance: a speed bump, not a wall.
 * The limit per address is generous because a whole campus can share one.
 */
const hits = new Map<string, { n: number; until: number }>();

export function tooMany(key: string, max: number, windowMs: number, now = Date.now()) {
  if (hits.size > 5000) for (const [k, h] of hits) if (h.until <= now) hits.delete(k);
  const h = hits.get(key);
  if (!h || h.until <= now) {
    hits.set(key, { n: 1, until: now + windowMs });
    return false;
  }
  h.n += 1;
  return h.n > max;
}
