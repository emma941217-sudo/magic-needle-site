import { describe, expect, it } from 'vitest';
import { subtotalCents, unitCents } from './pricing';

describe('pricing', () => {
  it('applies the subscription discount only to subscription lines', () => {
    expect(unitCents(24, 0)).toBe(2400);
    expect(unitCents(24, 4)).toBe(2160);
  });
  it('totals a mixed cart in cents', () => {
    const lines = [{ sku: 101, size: '', qty: 2, sub: 4 }, { sku: 401, size: 'M', qty: 1, sub: 0 }];
    expect(subtotalCents(lines, (sku) => (sku === 101 ? 24 : 118))).toBe(2160 * 2 + 11800);
  });
});
