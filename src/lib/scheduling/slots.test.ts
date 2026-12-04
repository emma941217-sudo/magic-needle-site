import { describe, expect, it } from 'vitest';
import { assignDoctor, isFree, openStarts, type BusyMap } from './slots';

const NOW = { ymd: '2026-10-04', min: 8 * 60 }; // Sunday 8:00 AM
const DAY = '2026-10-05';

describe('isFree', () => {
  it('allows back-to-back visits but not overlaps', () => {
    const busy = [{ s: 9 * 60, e: 10 * 60 }];
    expect(isFree(busy, DAY, 10 * 60, 45, NOW)).toBe(true);
    expect(isFree(busy, DAY, 9 * 60 + 45, 45, NOW)).toBe(false);
  });
  it('keeps visits out of the 12:00–13:00 break and inside 9:00–18:00', () => {
    expect(isFree([], DAY, 11 * 60 + 30, 45, NOW)).toBe(false);
    expect(isFree([], DAY, 12 * 60, 30, NOW)).toBe(false);
    expect(isFree([], DAY, 13 * 60, 60, NOW)).toBe(true);
    expect(isFree([], DAY, 17 * 60 + 30, 45, NOW)).toBe(false);
    expect(isFree([], DAY, 8 * 60 + 45, 30, NOW)).toBe(false);
  });
  it('respects the 2-hour lead time and the booking horizon', () => {
    expect(isFree([], NOW.ymd, 9 * 60, 30, NOW)).toBe(false);
    expect(isFree([], NOW.ymd, 10 * 60, 30, NOW)).toBe(true);
    expect(isFree([], '2026-12-30', 10 * 60, 30, NOW)).toBe(false);
  });
});

describe('first available', () => {
  const map: BusyMap = { eason: { [DAY]: [{ s: 9 * 60, e: 12 * 60 }] }, maggie: { [DAY]: [] } };
  it('offers a start if either practitioner is free', () => {
    expect(openStarts(map, ['eason', 'maggie'], DAY, 60, NOW)).toContain(9 * 60);
    expect(openStarts(map, ['eason'], DAY, 60, NOW)).not.toContain(9 * 60);
  });
  it('assigns the practitioner with the lighter day', () => {
    expect(assignDoctor(map, ['eason', 'maggie'], DAY, 13 * 60, 60, NOW)).toBe('maggie');
  });
});
