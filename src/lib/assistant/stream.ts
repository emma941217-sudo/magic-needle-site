/**
 * Converts the Anthropic Messages API server-sent-event stream into a plain UTF-8 text stream
 * (only the visible text, no metadata), which is all the browser widget needs.
 */
export function sseToTextStream(upstream: ReadableStream<Uint8Array>): ReadableStream<Uint8Array> {
  const dec = new TextDecoder();
  const enc = new TextEncoder();
  const reader = upstream.getReader();
  let buf = '';

  function textFrom(event: string): string {
    let out = '';
    for (const line of event.split('\n')) {
      if (!line.startsWith('data:')) continue;
      try {
        const j = JSON.parse(line.slice(5).trim());
        if (j?.type === 'content_block_delta' && j.delta?.type === 'text_delta' && typeof j.delta.text === 'string') out += j.delta.text;
      } catch { /* ignore a partial or non-JSON line */ }
    }
    return out;
  }

  return new ReadableStream<Uint8Array>({
    async pull(controller) {
      for (;;) {
        const { done, value } = await reader.read();
        if (done) {
          const rest = buf.trim() ? textFrom(buf) : '';
          if (rest) controller.enqueue(enc.encode(rest));
          controller.close();
          return;
        }
        buf += dec.decode(value, { stream: true }).replace(/\r\n/g, '\n');
        let out = '';
        for (let i = buf.indexOf('\n\n'); i >= 0; i = buf.indexOf('\n\n')) {
          out += textFrom(buf.slice(0, i));
          buf = buf.slice(i + 2);
        }
        if (out) { controller.enqueue(enc.encode(out)); return; }
      }
    },
    cancel(reason) { return reader.cancel(reason); },
  });
}
