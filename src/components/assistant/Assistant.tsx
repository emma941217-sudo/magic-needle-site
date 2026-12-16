'use client';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useRef, useState, type FormEvent } from 'react';
import type { Lang } from '@/i18n/config';
import { SITE } from '@/config/site';
import { parseLinks } from '@/lib/assistant/links';
import { href } from '@/lib/format';
import { Icon } from '@/components/ui/Icon';

export interface AssistantLabels {
  open: string; close: string; title: string; hello: string; notice: string; demoNote: string; input: string; send: string; thinking: string; restart: string;
  you: string; me: string; asks: string[]; err: { slow_down: string; daily_limit: string; other: string };
}
interface Msg { role: 'user' | 'assistant'; text: string }

/** Pages where people enter health, insurance or patient details: no chat there (docs/ARCHITECTURE.md, AI assistant). */
const HIDDEN_ON = ['/staff', '/book', '/insurance'];

/** Chat bubble in the bottom right corner; opens into a small window. The conversation lives in this component only and is gone after a reload. */
export function Assistant({ lang, labels: l, maxChars, maxTurns }: { lang: Lang; labels: AssistantLabels; maxChars: number; maxTurns: number }) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const [msgs, setMsgs] = useState<Msg[]>([]);
  const [text, setText] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [demo, setDemo] = useState(false);
  const request = useRef<AbortController | null>(null);
  const log = useRef<HTMLDivElement>(null);
  const input = useRef<HTMLTextAreaElement>(null);
  const bubble = useRef<HTMLButtonElement>(null);

  useEffect(() => () => request.current?.abort(), []);
  useEffect(() => { if (open) input.current?.focus(); }, [open]);
  useEffect(() => { log.current?.scrollTo({ top: log.current.scrollHeight }); }, [msgs, busy, error, open]);

  if (HIDDEN_ON.some((p) => pathname === href(lang, p))) return null;

  const shut = () => { setOpen(false); requestAnimationFrame(() => bubble.current?.focus()); };
  const restart = () => { request.current?.abort(); request.current = null; setMsgs([]); setError(''); setBusy(false); input.current?.focus(); };

  async function ask(question: string) {
    const q = question.trim();
    if (!q || busy) return;
    const ctrl = new AbortController();
    request.current = ctrl;
    const before = msgs;
    const history: Msg[] = [...before, { role: 'user', text: q }];
    setMsgs(history); setText(''); setError(''); setBusy(true);
    const failWith = (code: string) => {
      // Give the question back so nothing has to be typed again.
      setMsgs(before); setText(q);
      setError((code === 'slow_down' || code === 'daily_limit' ? l.err[code] : l.err.other).replace('{phone}', SITE.phone));
    };
    try {
      const res = await fetch('/api/assistant', {
        method: 'POST', headers: { 'Content-Type': 'application/json' }, signal: ctrl.signal,
        body: JSON.stringify({ lang, messages: history.slice(-maxTurns) }),
      });
      if (!res.ok || !res.body) {
        const code = (await res.json().catch(() => ({}))).error ?? 'other';
        if (!ctrl.signal.aborted) failWith(code);
        return;
      }
      setDemo(res.headers.get('X-Assistant') === 'demo');
      const reader = res.body.getReader();
      const decoder = new TextDecoder();
      let reply = '';
      for (;;) {
        const { done, value } = await reader.read();
        if (ctrl.signal.aborted) return;
        if (done) break;
        reply += decoder.decode(value, { stream: true });
        setMsgs([...history, { role: 'assistant', text: reply }]);
      }
    } catch {
      if (!ctrl.signal.aborted) failWith('other');
    } finally {
      if (request.current === ctrl) { request.current = null; setBusy(false); }
    }
  }
  const onSubmit = (e: FormEvent) => { e.preventDefault(); void ask(text); };

  if (!open) {
    return (
      <button ref={bubble} type="button" className="as-bubble" aria-label={l.open} title={l.open} aria-expanded="false" onClick={() => setOpen(true)}>
        <Icon name="chat" />
      </button>
    );
  }
  return (
    <section className="as-panel" role="dialog" aria-labelledby="as-title" onKeyDown={(e) => { if (e.key === 'Escape' && !e.nativeEvent.isComposing) shut(); }}>
      <header className="as-head">
        <h2 id="as-title">{l.title}</h2>
        {msgs.length > 0 && <button type="button" className="as-restart" onClick={restart}>{l.restart}</button>}
        <button type="button" className="as-close" aria-label={l.close} title={l.close} onClick={shut}><Icon name="close" /></button>
      </header>
      <div className="as-log" ref={log} role="log" aria-live="polite" aria-busy={busy} tabIndex={0} aria-labelledby="as-title">
        <p className="as-msg">{l.hello}</p>
        {msgs.length === 0 && <div className="as-asks">{l.asks.map((q) => <button key={q} type="button" onClick={() => ask(q)}>{q}</button>)}</div>}
        {msgs.map((m, i) => (
          <p key={i} className={`as-msg${m.role === 'user' ? ' mine' : ''}`}>
            <span className="sr-only">{m.role === 'user' ? l.you : l.me}: </span>
            {m.role === 'user' ? m.text : parseLinks(m.text).map((part, k) => (typeof part === 'string' ? part : <Link key={k} href={href(lang, part.path)}>{part.text}</Link>))}
          </p>
        ))}
        {busy && msgs.at(-1)?.role === 'user' && <p className="as-msg as-wait">{l.thinking}</p>}
        {error && <p className="status err" role="alert">{error}</p>}
      </div>
      <form className="as-form" onSubmit={onSubmit}>
        {demo && <p className="as-note"><strong>{l.demoNote}</strong></p>}
        <div className="as-row">
          <label className="sr-only" htmlFor="as-input">{l.input}</label>
          <textarea id="as-input" ref={input} rows={1} maxLength={maxChars} placeholder={l.input} value={text} onChange={(e) => setText(e.target.value)}
            onKeyDown={(e) => { if (e.key === 'Enter' && !e.shiftKey && !e.nativeEvent.isComposing) { e.preventDefault(); void ask(text); } }} />
          <button type="submit" className="btn btn-primary btn-sm" disabled={busy || !text.trim()}>{l.send}</button>
        </div>
        <p className="as-note">{l.notice}</p>
      </form>
    </section>
  );
}
