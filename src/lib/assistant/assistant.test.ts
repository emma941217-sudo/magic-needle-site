import { beforeEach, describe, expect, it } from 'vitest';
import { hit, resetLimits } from './rate-limit';
import { isInternalPath, parseBlocks, parseInline } from './render';
import { sseToTextStream } from './stream';

describe('render', () => {
  it('keeps links to this site', () => {
    expect(parseInline('See [prices](/en/services) now')).toEqual([{ t: 'text', v: 'See ' }, { t: 'link', label: 'prices', to: '/en/services' }, { t: 'text', v: ' now' }]);
    expect(isInternalPath('/zh/book?service=moxa&doctor=eason')).toBe(true);
  });
  it('drops external, protocol-relative, javascript and traversal links but keeps the label', () => {
    for (const bad of ['https://evil.example', '//evil.example', 'javascript:alert', '/fr/x', '/en/../admin', '/en//x']) {
      expect(parseInline(`[x](${bad})`)).toEqual([{ t: 'text', v: 'x' }]);
    }
    // with parentheses in the target the link is still never created
    expect(parseInline('[x](javascript:alert(1))').some((p) => p.t === 'link')).toBe(false);
  });
  it('builds paragraphs and bullet lists, and removes bold markers', () => {
    const b = parseBlocks('Hello **there**\nsecond line\n\n- one\n- two [a](/en/shop)\n\nBye');
    expect(b).toHaveLength(3);
    expect(b[0]).toEqual({ t: 'p', inline: [{ t: 'text', v: 'Hello there second line' }] });
    expect(b[1].t).toBe('ul');
    expect(b[2]).toEqual({ t: 'p', inline: [{ t: 'text', v: 'Bye' }] });
  });
  it('never emits HTML as markup (it stays text)', () => {
    expect(parseInline('<img src=x onerror=alert(1)>')).toEqual([{ t: 'text', v: '<img src=x onerror=alert(1)>' }]);
  });
});

describe('rate limit', () => {
  beforeEach(() => resetLimits());
  const o = { windowMs: 1000, max: 2, dailyCap: 100 };
  it('blocks a visitor after the max and frees them after the window', () => {
    expect(hit('a', o, 0).ok).toBe(true);
    expect(hit('a', o, 1).ok).toBe(true);
    const r = hit('a', o, 2);
    expect(r.ok).toBe(false); expect(r.reason).toBe('visitor');
    expect(hit('b', o, 2).ok).toBe(true);
    expect(hit('a', o, 1500).ok).toBe(true);
  });
  it('stops everyone at the daily cap', () => {
    const c = { windowMs: 1000, max: 50, dailyCap: 3 };
    hit('a', c, 0); hit('b', c, 0); hit('c', c, 0);
    const r = hit('d', c, 1);
    expect(r.ok).toBe(false); expect(r.reason).toBe('daily');
  });
});

describe('sse to text', () => {
  async function run(chunks: string[]) {
    const enc = new TextEncoder();
    const src = new ReadableStream<Uint8Array>({ start(c) { chunks.forEach((x) => c.enqueue(enc.encode(x))); c.close(); } });
    const r = sseToTextStream(src).getReader(); const dec = new TextDecoder(); let out = '';
    for (;;) { const { done, value } = await r.read(); if (done) break; out += dec.decode(value); }
    return out;
  }
  const ev = (text: string) => `event: content_block_delta\ndata: ${JSON.stringify({ type: 'content_block_delta', index: 0, delta: { type: 'text_delta', text } })}\n\n`;
  it('extracts only text deltas, even when events are split across chunks', async () => {
    const full = `event: message_start\ndata: {"type":"message_start"}\n\n${ev('Hel')}${ev('lo, 你好')}event: message_stop\ndata: {"type":"message_stop"}\n\n`;
    const cut = Math.floor(full.length / 2);
    expect(await run([full.slice(0, cut), full.slice(cut)])).toBe('Hello, 你好');
  });
  it('ignores malformed data lines', async () => {
    expect(await run([`data: {bad json\n\n${ev('ok')}`])).toBe('ok');
  });
});
