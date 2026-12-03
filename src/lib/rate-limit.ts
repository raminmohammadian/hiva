import "server-only";

type Bucket = { count: number; resetAt: number };

const buckets = new Map<string, Bucket>();

export type RateLimitResult = { ok: true } | { ok: false; retryAfterSeconds: number };

/**
 * Fixed-window limiter kept in process memory. It is enough for a single local
 * or single-instance deployment; behind multiple instances use a shared store
 * (Redis/PostgreSQL) — documented in the README.
 */
export function checkRateLimit(key: string, limit = 6, windowMs = 15 * 60 * 1000): RateLimitResult {
  const now = Date.now();
  const bucket = buckets.get(key);
  if (!bucket || bucket.resetAt <= now) {
    buckets.set(key, { count: 1, resetAt: now + windowMs });
    return { ok: true };
  }
  if (bucket.count >= limit) {
    return { ok: false, retryAfterSeconds: Math.ceil((bucket.resetAt - now) / 1000) };
  }
  bucket.count += 1;
  return { ok: true };
}

export function resetRateLimit(key: string) {
  buckets.delete(key);
}

/** Best-effort client key for server actions (proxy header first). */
export function rateLimitKey(scope: string, identifier: string) {
  return `${scope}:${identifier}`;
}
