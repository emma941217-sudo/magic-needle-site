/** Tamper-proof, expiring tokens (HMAC-SHA256). Readable by whoever holds them, so never put secrets or patient data inside. */
import { createHmac, timingSafeEqual } from 'node:crypto';

/** `purpose` is part of the signature: a token made for one use (a video link) is refused for another (a staff session). */
const mac = (body: string, purpose: string, secret: string) => createHmac('sha256', secret).update(`${purpose}.${body}`).digest();

export function signToken(data: object, purpose: string, secret: string, ttlSeconds: number, now = Date.now()): string {
  const body = Buffer.from(JSON.stringify({ d: data, exp: now + ttlSeconds * 1000 })).toString('base64url');
  return `${body}.${mac(body, purpose, secret).toString('base64url')}`;
}

export function verifyToken<T>(token: string | null | undefined, purpose: string, secret: string, now = Date.now()): T | null {
  const [body, sig, extra] = (token ?? '').split('.');
  if (!body || !sig || extra !== undefined) return null;
  const given = Buffer.from(sig, 'base64url'), want = mac(body, purpose, secret);
  if (given.length !== want.length || !timingSafeEqual(given, want)) return null;
  try {
    const { d, exp } = JSON.parse(Buffer.from(body, 'base64url').toString()) as { d: T; exp: number };
    return exp > now ? d : null;
  } catch { return null; }
}
