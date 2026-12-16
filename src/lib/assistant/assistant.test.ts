import { describe, expect, it } from 'vitest';
import { demoTopic } from './demo';
import { createLimiter } from './limits';
import { parseLinks } from './links';

describe('assistant limits', () => {
  it('slows one visitor down without blocking others, then recovers', () => {
    const l = createLimiter({ perVisitor: 2, windowMs: 1000, perDay: 99 });
    expect([l('a', 0), l('a', 1), l('a', 2), l('b', 3), l('a', 1500)]).toEqual(['ok', 'ok', 'slow_down', 'ok', 'ok']);
  });
  it('stops everyone at the daily cap until the next day', () => {
    const l = createLimiter({ perVisitor: 9, windowMs: 1000, perDay: 2 });
    expect([l('a', 0), l('b', 0), l('c', 0), l('c', 86_400_000)]).toEqual(['ok', 'ok', 'daily_limit', 'ok']);
  });
});

describe('demo topics', () => {
  it.each([
    ['初诊多少钱？', 'price'], ['針灸多少錢', 'price'], ['How do I book?', 'book'], ['我想預約', 'book'], ['¿Dónde están?', 'visit'], ['營業時間', 'visit'],
    ['Do you take insurance?', 'insurance'], ['保險', 'insurance'], ['有哪些課程', 'learn'], ['養生茶', 'shop'], ['医生是谁', 'doctors'], ['7-day camp', 'events'],
    ['I have chest pain', 'urgent'], ['我胸痛', 'urgent'], ['asdf', 'unknown'],
  ])('%s -> %s', (q, topic) => expect(demoTopic(q)).toBe(topic));
});

describe('links in replies', () => {
  it('only links to pages of this site', () => {
    expect(parseLinks('See [Book](/book), [x](https://evil.test) and [y](//evil.test).')).toEqual([
      'See ', { text: 'Book', path: '/book' }, ', [x](https://evil.test) and [y](//evil.test).',
    ]);
  });
});
