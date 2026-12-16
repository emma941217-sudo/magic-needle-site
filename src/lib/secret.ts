import 'server-only';
import { randomBytes } from 'node:crypto';
import { mockMode } from './api';

const g = globalThis as { __mnDevSecret?: string };

/**
 * Key for signed cookies and video links. Set SIGNING_SECRET (32+ characters) on every real deployment.
 * In mock mode a random key is made per server start, so nothing guessable is ever used. Otherwise a missing key returns null and callers refuse.
 */
export function signingSecret(): string | null {
  const s = process.env.SIGNING_SECRET;
  if (s && s.length >= 32) return s;
  return mockMode() ? (g.__mnDevSecret ??= randomBytes(32).toString('hex')) : null;
}
