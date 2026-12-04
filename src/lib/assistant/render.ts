/**
 * Turns the assistant's plain text into a tiny, safe structure for the chat bubble.
 * Allowed: paragraphs, "- " bullet lists and [label](/lang/path) links to pages of THIS site.
 * Everything else (HTML, other URLs, images, bold markers) is shown as plain text or dropped, so a model mistake
 * or a prompt-injection attempt cannot put an external link or markup on the page.
 */
export type Inline = { t: 'text'; v: string } | { t: 'link'; label: string; to: string };
export type Block = { t: 'p'; inline: Inline[] } | { t: 'ul'; items: Inline[][] };

const INTERNAL = /^\/(en|zh|es)(\/[A-Za-z0-9_\-\/]*)?(\?[A-Za-z0-9_\-=&]*)?(#[A-Za-z0-9_\-]*)?$/;

export function isInternalPath(path: string): boolean {
  return INTERNAL.test(path) && !path.includes('//') && !path.includes('..');
}

export function parseInline(raw: string): Inline[] {
  const text = raw.replace(/\*\*|__/g, '');
  const out: Inline[] = [];
  const re = /\[([^\]\n]{1,80})\]\(([^)\s]{1,200})\)/g;
  let last = 0;
  for (let m = re.exec(text); m; m = re.exec(text)) {
    if (m.index > last) out.push({ t: 'text', v: text.slice(last, m.index) });
    if (isInternalPath(m[2])) out.push({ t: 'link', label: m[1], to: m[2] });
    else out.push({ t: 'text', v: m[1] });
    last = m.index + m[0].length;
  }
  if (last < text.length) out.push({ t: 'text', v: text.slice(last) });
  return out;
}

export function parseBlocks(raw: string): Block[] {
  const blocks: Block[] = [];
  let list: Inline[][] | null = null;
  let para: string[] = [];
  const flushPara = () => { if (para.length) { blocks.push({ t: 'p', inline: parseInline(para.join(' ')) }); para = []; } };
  const flushList = () => { if (list) { blocks.push({ t: 'ul', items: list }); list = null; } };
  for (const line of raw.replace(/\r/g, '').split('\n')) {
    const bullet = /^\s*[-•]\s+(.*)$/.exec(line);
    if (bullet) { flushPara(); (list ??= []).push(parseInline(bullet[1])); continue; }
    if (!line.trim()) { flushPara(); flushList(); continue; }
    flushList(); para.push(line.trim());
  }
  flushPara(); flushList();
  return blocks;
}
