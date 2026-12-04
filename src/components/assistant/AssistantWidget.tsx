'use client';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useCallback, useEffect, useRef, useState } from 'react';
import type { Lang } from '@/i18n/config';
import type { Dict } from '@/i18n/translate';
import { useT } from '@/i18n/use-t';
import { ASSISTANT } from '@/config/assistant';
import { parseBlocks, type Inline } from '@/lib/assistant/render';
import { Icon } from '@/components/ui/Icon';

interface Msg { id: number; role: 'user' | 'assistant'; text: string }

/**
 * Floating AI assistant. Conversations live in this component's memory only: nothing is written to localStorage,
 * cookies or the server, and a reload starts fresh. It is not rendered on pages that handle health information.
 */
export function AssistantWidget({ lang, dict, fallback }: { lang: Lang; dict: Dict; fallback: Dict }) {
  const t = useT(lang, dict, fallback);
  const pathname = usePathname();
  const bare = pathname.replace(/^\/(en|zh|es)(?=\/|$)/, '') || '/';
  const hidden = ASSISTANT.hiddenPaths.some((p) => bare === p || bare.startsWith(p + '/'));

  const [open, setOpen] = useState(false);
  const [msgs, setMsgs] = useState<Msg[]>([]);
  const [text, setText] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const nextId = useRef(1);
  const abortRef = useRef<AbortController | null>(null);
  const logRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);
  const launchRef = useRef<HTMLButtonElement>(null);

  const stop = useCallback(() => { abortRef.current?.abort(); abortRef.current = null; setBusy(false); }, []);
  useEffect(() => () => abortRef.current?.abort(), []);
  useEffect(() => { if (hidden) { stop(); setOpen(false); } }, [hidden, stop]);
  useEffect(() => { if (open) inputRef.current?.focus(); }, [open]);
  // Escape closes the panel from anywhere (focus can sit on a button that just disappeared), unless a modal dialog is open.
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape' && !document.querySelector('dialog[open]')) { setOpen(false); launchRef.current?.focus(); } };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [open]);
  useEffect(() => { const el = logRef.current; if (el) el.scrollTop = el.scrollHeight; }, [msgs, busy, error, open]);

  function close() { setOpen(false); launchRef.current?.focus(); }
  function reset() { stop(); setMsgs([]); setError(''); setText(''); inputRef.current?.focus(); }

  async function send(raw: string) {
    const content = raw.trim().slice(0, ASSISTANT.maxChars);
    if (!content || busy) return;
    setError(''); setText('');
    const userMsg: Msg = { id: nextId.current++, role: 'user', text: content };
    const botMsg: Msg = { id: nextId.current++, role: 'assistant', text: '' };
    const history = [...msgs, userMsg].map((m) => ({ role: m.role, content: m.text })).slice(-ASSISTANT.maxMessages);
    setMsgs((m) => [...m, userMsg, botMsg]);
    setBusy(true);
    inputRef.current?.focus();
    const ctl = new AbortController();
    abortRef.current = ctl;
    try {
      const res = await fetch('/api/assistant', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ lang, messages: history }), signal: ctl.signal });
      if (!res.ok || !res.body) {
        setMsgs((m) => m.filter((x) => x.id !== botMsg.id));
        setError(res.status === 429 ? t('assistant.errRate') : res.status === 503 ? t('assistant.errOff') : t('assistant.errGeneric'));
        return;
      }
      const reader = res.body.getReader();
      const dec = new TextDecoder();
      let acc = '';
      for (;;) {
        const { done, value } = await reader.read();
        if (done) break;
        acc += dec.decode(value, { stream: true });
        const snapshot = acc;
        setMsgs((m) => m.map((x) => (x.id === botMsg.id ? { ...x, text: snapshot } : x)));
      }
      if (!acc.trim()) { setMsgs((m) => m.filter((x) => x.id !== botMsg.id)); setError(t('assistant.errGeneric')); }
    } catch (e) {
      if ((e as Error).name !== 'AbortError') {
        setMsgs((m) => m.filter((x) => x.id !== botMsg.id || x.text));
        setError(t('assistant.errGeneric'));
      }
    } finally {
      if (abortRef.current === ctl) { abortRef.current = null; setBusy(false); }
    }
  }

  if (hidden) return null;
  const chips = t<string[]>('assistant.chips');
  const left = ASSISTANT.maxChars - text.length;

  return (
    <div className="asst" data-open={open ? 'true' : 'false'}>
      <button ref={launchRef} type="button" className="asst-launch" aria-label={t('assistant.launchAria')} aria-expanded={open} aria-controls="asst-panel" onClick={() => (open ? close() : setOpen(true))}>
        <Icon name="chat" /><span>{t('assistant.launch')}</span>
      </button>
      {open && (
        <section id="asst-panel" className="asst-panel" role="dialog" aria-modal="false" aria-labelledby="asst-title">
          <header className="asst-head">
            <div><h2 id="asst-title">{t('assistant.title')}</h2><p>{t('assistant.sub')}</p></div>
            <div className="asst-head-actions">
              {msgs.length > 0 && <button type="button" className="asst-link" onClick={reset}>{t('assistant.newChat')}</button>}
              <button type="button" className="icon-btn" aria-label={t('assistant.close')} onClick={close}><Icon name="close" /></button>
            </div>
          </header>
          <p className="asst-notice"><Icon name="shield" /><span>{t('assistant.notice')} <strong>{t('assistant.emergency')}</strong></span></p>
          <div ref={logRef} className="asst-log" role="log" aria-live="polite" aria-busy={busy} tabIndex={0}>
            <div className="asst-msg bot"><span className="sr-only">{t('assistant.bot')}: </span><div className="asst-bubble"><p>{t('assistant.welcome')}</p></div></div>
            {msgs.length === 0 && (
              <ul className="asst-chips">{chips.map((c) => <li key={c}><button type="button" onClick={() => send(c)}>{c}</button></li>)}</ul>
            )}
            {msgs.map((m) => (
              <div key={m.id} className={`asst-msg ${m.role === 'user' ? 'me' : 'bot'}`}>
                <span className="sr-only">{m.role === 'user' ? t('assistant.you') : t('assistant.bot')}: </span>
                <div className="asst-bubble">
                  {m.role === 'assistant' && !m.text ? <p className="asst-typing" role="status"><span className="sr-only">{t('assistant.thinking')}</span><i /><i /><i /></p> : <Rich text={m.text} onNavigate={() => { if (window.matchMedia('(max-width: 640px)').matches) setOpen(false); }} />}
                </div>
              </div>
            ))}
            {error && <p className="asst-error" role="alert">{error}</p>}
          </div>
          <form className="asst-form" onSubmit={(e) => { e.preventDefault(); send(text); }}>
            <label htmlFor="asst-input" className="sr-only">{t('assistant.placeholder')}</label>
            <textarea id="asst-input" ref={inputRef} rows={1} value={text} maxLength={ASSISTANT.maxChars} placeholder={t('assistant.placeholder')} autoComplete="off"
              onChange={(e) => { setText(e.target.value); e.target.style.height = 'auto'; e.target.style.height = Math.min(e.target.scrollHeight, 120) + 'px'; }}
              onKeyDown={(e) => { if (e.key === 'Enter' && !e.shiftKey && !e.nativeEvent.isComposing) { e.preventDefault(); send(text); } }} />
            {busy
              ? <button type="button" className="asst-send" onClick={stop}>{t('assistant.stop')}</button>
              : <button type="submit" className="asst-send" disabled={!text.trim()} aria-label={t('assistant.send')}><Icon name="send" /></button>}
            {left <= 100 && <p className="asst-count" aria-live="polite">{left} {t('assistant.left')}</p>}
          </form>
        </section>
      )}
    </div>
  );
}

function Rich({ text, onNavigate }: { text: string; onNavigate: () => void }) {
  const inline = (parts: Inline[]) => parts.map((p, i) => (p.t === 'link'
    ? <Link key={i} href={p.to} onClick={onNavigate}>{p.label}</Link>
    : <span key={i}>{p.v}</span>));
  return <>{parseBlocks(text).map((b, i) => (b.t === 'p'
    ? <p key={i}>{inline(b.inline)}</p>
    : <ul key={i}>{b.items.map((it, j) => <li key={j}>{inline(it)}</li>)}</ul>))}</>;
}
