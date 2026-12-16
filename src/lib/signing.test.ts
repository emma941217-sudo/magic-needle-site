import { describe, expect, it } from 'vitest';
import { signToken, verifyToken } from './signing';
import { parseRange } from './video/range';

const K = 'k'.repeat(32);
describe('signed tokens', () => {
  const tok = signToken({ key: 'vid-01' }, 'video', K, 60, 1000);
  it('round-trips until it expires', () => {
    expect(verifyToken(tok, 'video', K, 60_999)).toEqual({ key: 'vid-01' });
    expect(verifyToken(tok, 'video', K, 61_000)).toBeNull();
  });
  it('refuses another purpose, another key, edits and junk', () => {
    expect(verifyToken(tok, 'staff', K, 2000)).toBeNull();
    expect(verifyToken(tok, 'video', 'x'.repeat(32), 2000)).toBeNull();
    const forged = Buffer.from(JSON.stringify({ d: { key: 'vid-02' }, exp: 9e15 })).toString('base64url');
    expect(verifyToken(`${forged}.${tok.split('.')[1]}`, 'video', K, 2000)).toBeNull();
    for (const bad of ['', 'a', 'a.b', 'a.b.c', null, undefined]) expect(verifyToken(bad, 'video', K, 2000)).toBeNull();
  });
});

describe('parseRange', () => {
  it('handles the forms browsers send', () => {
    expect(parseRange(null, 100)).toBeNull();
    expect(parseRange('bytes=0-', 100)).toEqual({ start: 0, end: 99 });
    expect(parseRange('bytes=10-19', 100)).toEqual({ start: 10, end: 19 });
    expect(parseRange('bytes=90-500', 100)).toEqual({ start: 90, end: 99 });
    expect(parseRange('bytes=-10', 100)).toEqual({ start: 90, end: 99 });
  });
  it('rejects the rest', () => {
    for (const bad of ['bytes=100-', 'bytes=20-10', 'bytes=-', 'bytes=-0', 'items=0-1', 'bytes=0-1,4-5']) expect(parseRange(bad, 100)).toBe('invalid');
  });
});
