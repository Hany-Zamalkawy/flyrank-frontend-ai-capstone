/**
 * Lightweight sliding-window rate limiter keyed by client IP.
 *
 * Production note: In multi-region serverless deployments (e.g., Vercel), each
 * warm instance keeps its own in-memory Map. This immediately blocks burst
 * abuse on a single instance; swap the backing store for Upstash Redis / KV
 * when scaling beyond demo traffic.
 */

export interface RateLimitConfig {
  limit: number;
  windowMs: number;
}

export interface RateLimitResult {
  allowed: boolean;
  limit: number;
  remaining: number;
  retryAfterSeconds: number;
}

export const CHAT_RATE_LIMIT: RateLimitConfig = {
  limit: 20,
  windowMs: 60_000,
};

const buckets = new Map<string, number[]>();

export function getClientIp(req: Request): string {
  const forwarded = req.headers.get("x-forwarded-for");
  if (forwarded) {
    const first = forwarded.split(",")[0]?.trim();
    if (first) return first;
  }
  const realIp = req.headers.get("x-real-ip")?.trim();
  if (realIp) return realIp;
  return "anonymous";
}

export function checkRateLimit(
  key: string,
  config: RateLimitConfig = CHAT_RATE_LIMIT,
  nowMs: number = Date.now()
): RateLimitResult {
  const windowStart = nowMs - config.windowMs;
  const recent = (buckets.get(key) ?? []).filter((ts) => ts > windowStart);

  if (recent.length >= config.limit) {
    const oldest = recent[0] ?? nowMs;
    const retryAfterSeconds = Math.max(
      1,
      Math.ceil((oldest + config.windowMs - nowMs) / 1000)
    );
    buckets.set(key, recent);
    return {
      allowed: false,
      limit: config.limit,
      remaining: 0,
      retryAfterSeconds,
    };
  }

  recent.push(nowMs);
  buckets.set(key, recent);

  // Keep memory bounded if many distinct IPs visit a long-lived instance.
  if (buckets.size > 500) {
    for (const [entryKey, timestamps] of buckets.entries()) {
      const alive = timestamps.filter((ts) => ts > windowStart);
      if (alive.length === 0) {
        buckets.delete(entryKey);
      } else {
        buckets.set(entryKey, alive);
      }
    }
  }

  return {
    allowed: true,
    limit: config.limit,
    remaining: Math.max(0, config.limit - recent.length),
    retryAfterSeconds: 0,
  };
}

export function resetRateLimitBuckets(): void {
  buckets.clear();
}
