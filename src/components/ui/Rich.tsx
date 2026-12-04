import { Fragment } from 'react';

/** Renders content strings that contain <nb>…</nb> (keep this phrase together on one line). No raw HTML is ever injected. */
export function Rich({ text }: { text: string }) {
  const parts = text.split(/(<nb>.*?<\/nb>)/g);
  return (
    <>
      {parts.map((p, i) =>
        p.startsWith('<nb>') ? <span key={i} className="nb">{p.slice(4, -5)}</span> : <Fragment key={i}>{p}</Fragment>,
      )}
    </>
  );
}

/** Plain text version of the same string (for <title> and aria-label). */
export const plain = (text: string) => text.replace(/<\/?nb>/g, '');
