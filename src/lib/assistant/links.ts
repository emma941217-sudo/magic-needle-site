/** Splits a reply into text and links. Only paths of this site become links, whatever the model writes. */
export function parseLinks(text: string): (string | { text: string; path: string })[] {
  const out: (string | { text: string; path: string })[] = [];
  let at = 0;
  for (const m of text.matchAll(/\[([^\]\n]+)\]\((\/(?:[a-z0-9-]+(?:\/[a-z0-9-]+)*)?)\)/g)) {
    if (m.index > at) out.push(text.slice(at, m.index));
    out.push({ text: m[1], path: m[2] });
    at = m.index + m[0].length;
  }
  if (at < text.length) out.push(text.slice(at));
  return out;
}
