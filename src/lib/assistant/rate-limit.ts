/**
 * Small in-memory limiter for the public assistant route.
 *
 * It protects the model bill and slows abuse on ONE server instance. On serverless hosting (Vercel) every instance
 * has its own memory, so before launch swap `hit` for a shared store (Upstash Redis, Vercel KV or Cloudflare) and add
 * bot protection (Turnstile or reCAPTCHA) on the first message of a session. See docs/ASSISTANT.md.
 */
interface Bucket { count: number; resetAt: number }

const perVisitor = new Map<string, Bucket>();
let day: Bucket = { count: 0, resetAt: 0 };

export interface LimitResult { ok: boolean; retryAfterSeconds: number; reason?: 'visitor' | 'daily' }

export function hit(visitor: string, opts: { windowMs: number; max: number; dailyCap: number }, now = Date.now()): LimitResult {
  if (now >= day.resetAt) day = { count: 0, resetAt: now + 24 * 3600_000 };
  if (day.count >= opts.dailyCap) return { ok: false, reason: 'daily', retryAfterSeconds: Math.ceil((day.resetAt - now) / 1000) };

  let b = perVisitor.get(visitor);
  if (!b || now >= b.resetAt) { b = { count: 0, resetAt: now + opts.windowMs }; perVisitor.set(visitor, b); }
  if (b.count >= opts.max) return { ok: false, reason: 'visitor', retryAfterSeconds: Math.ceil((b.resetAt - now) / 1000) };

  b.count += 1; day.count += 1;
  if (perVisitor.size > 5000) for (const [k, v] of perVisitor) if (now >= v.resetAt) perVisitor.delete(k);
  return { ok: true, retryAfterSeconds: 0 };
}

/** Test helper. */
export function resetLimits() { perVisitor.clear(); day = { count: 0, resetAt: 0 }; }
