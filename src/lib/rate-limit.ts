// Simple in-memory rate limiter (sliding-window approximation).
//
// Intended for single-instance Next.js deployments. For multi-instance
// production traffic, swap the `buckets` map for an external store
// (Redis / Upstash) — the exported `consume` API is intentionally
// minimal so this swap is trivial.
//
// Usage:
//   const result = consume(`submit-membership:${user.id}`, {
//     max: 3,           // 3 attempts
//     windowMs: 60_000, // per minute
//   });
//   if (!result.allowed) return { error: 'Too many requests' };

export interface BucketConfig {
  max: number;
  windowMs: number;
}

interface BucketState {
  count: number;
  windowStart: number;
}

export interface ConsumeResult {
  allowed: boolean;
  remaining: number;
  retryMs: number;
}

const buckets = new Map<string, BucketState>();

// Records one attempt against the named bucket. Returns whether the
// attempt is allowed plus retry information.
export function consume(
  key: string,
  config: BucketConfig,
  now: number = Date.now()
): ConsumeResult {
  const current = buckets.get(key);
  const windowExpired = !current || now - current.windowStart > config.windowMs;

  if (windowExpired) {
    buckets.set(key, { count: 1, windowStart: now });
    return {
      allowed: true,
      remaining: config.max - 1,
      retryMs: 0,
    };
  }

  if (current.count >= config.max) {
    const retryMs = Math.max(0, current.windowStart + config.windowMs - now);
    return {
      allowed: false,
      remaining: 0,
      retryMs,
    };
  }

  current.count += 1;
  return {
    allowed: true,
    remaining: config.max - current.count,
    retryMs: 0,
  };
}

// Test-only: clears all buckets. Should NOT be called from production
// code paths.
export function _resetRateLimitForTests(): void {
  buckets.clear();
}

// Standard rate-limit profiles used by sensitive Server Actions.
//
// Profile notes:
// - membershipSubmit / reviewSubmit are keyed by authenticated user.id, so
//   shared networks (university Wi-Fi, NAT gateways) do NOT cause
//   false-positives.
// - oauthSignIn has TWO buckets:
//   * oauthSignInIp — keyed by `x-forwarded-for`. Shared IP buckets (NAT,
//     university Wi-Fi) are tolerated generously to avoid blocking legitimate
//     users. The bucket is the last line of defence against a flood from a
//     single IP, not the primary protection.
//   * oauthSignInUser — keyed by user.id (when available before sign-in is
//     hard, but used after a successful callback to throttle abuse).
export const RATE_LIMITS = {
  membershipSubmit: { max: 5, windowMs: 60_000 * 10 }, // 5 per 10 min per user
  reviewSubmit: { max: 10, windowMs: 60_000 * 10 }, // 10 per 10 min per user
  oauthSignInIp: { max: 30, windowMs: 60_000 * 5 }, // 30 per 5 min per IP
  oauthSignInUser: { max: 5, windowMs: 60_000 * 5 }, // 5 per 5 min per user
} as const;

// IP source chain. Trust order (most → least trusted):
//   1. `x-forwarded-for` first hop (real client IP set by the edge)
//   2. `x-real-ip` (nginx / cloudflare single header convention)
//   3. fallback to a constant so all unparseable requests share a bucket
//
// The returned string is safe to use as a rate-limit key.
export function getRequestIp(headers: Headers): string {
  const xff = headers.get('x-forwarded-for');
  if (xff) {
    // First entry is the original client
    const first = xff.split(',')[0]?.trim();
    if (first) return first;
  }
  const xri = headers.get('x-real-ip');
  if (xri) return xri.trim();
  return 'unknown';
}
