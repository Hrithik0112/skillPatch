type WindowEntry = { startedAt: number; count: number };

const entries = new Map<string, WindowEntry>();

const WINDOW_MS = 60_000;
const MAX_REQUESTS = 8;

export function consumeCoachRequest(key: string, now = Date.now(), maxRequests = MAX_REQUESTS) {
  for (const [id, entry] of entries) {
    if (now - entry.startedAt >= WINDOW_MS) entries.delete(id);
  }
  const current = entries.get(key);
  if (!current || now - current.startedAt >= WINDOW_MS) {
    entries.set(key, { startedAt: now, count: 1 });
    return { allowed: true, remaining: maxRequests - 1, retryAfterSeconds: 0 };
  }

  if (current.count >= maxRequests) {
    return {
      allowed: false,
      remaining: 0,
      retryAfterSeconds: Math.max(1, Math.ceil((WINDOW_MS - (now - current.startedAt)) / 1000)),
    };
  }

  current.count += 1;
  return { allowed: true, remaining: maxRequests - current.count, retryAfterSeconds: 0 };
}
