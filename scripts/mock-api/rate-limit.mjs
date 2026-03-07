export function createRateLimiter({ windowMs = 8000 } = {}) {
  const map = new Map();
  return {
    check(key) {
      const now = Date.now();
      const last = map.get(key) || 0;
      if (now - last < windowMs) {
        return { ok: false, retryAfterMs: windowMs - (now - last) };
      }
      map.set(key, now);
      return { ok: true, retryAfterMs: 0 };
    }
  };
}
