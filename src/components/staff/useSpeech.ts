'use client';
import { useCallback, useEffect, useRef, useState } from 'react';

/* The Web Speech API is not in TypeScript's DOM types. Chrome, Edge and Safari have it; Firefox does not. */
interface Recognition {
  lang: string; continuous: boolean; interimResults: boolean; start(): void; abort(): void;
  onresult: ((e: { resultIndex: number; results: ArrayLike<ArrayLike<{ transcript: string }> & { isFinal: boolean }> }) => void) | null;
  onspeechstart: (() => void) | null; onerror: ((e: { error: string }) => void) | null; onend: (() => void) | null;
}
type Ctor = new () => Recognition;
const recognition = () => { const w = window as { SpeechRecognition?: Ctor; webkitSpeechRecognition?: Ctor }; return w.SpeechRecognition ?? w.webkitSpeechRecognition; };

export type SpeechError = 'noMic' | 'noDevice' | 'speechFailed';
export interface Speech {
  supported: boolean;
  /** Which box is being filled, or '' when the microphone is off. Only one at a time. */
  target: string;
  /** Words heard but not final yet. */
  interim: string;
  /** Sound was picked up. Some browsers send no words until the speaker pauses, so this shows that it works. */
  hearing: boolean;
  error: SpeechError | '';
  start: (target: string, lang: string, onText: (text: string) => void) => void;
  stop: () => void;
}

/** One microphone for the whole note. `onText` gets each finished phrase. */
export function useSpeech(): Speech {
  const [supported, setSupported] = useState(true);
  const [target, setTarget] = useState('');
  const [interim, setInterim] = useState('');
  const [hearing, setHearing] = useState(false);
  const [error, setError] = useState<SpeechError | ''>('');
  const cur = useRef<{ r: Recognition; onText: (s: string) => void; pending: string } | null>(null);

  useEffect(() => { setSupported(!!recognition()); return () => { const c = cur.current; cur.current = null; c?.r.abort(); }; }, []);

  const off = useCallback((why: SpeechError | '') => { cur.current = null; setTarget(''); setInterim(''); setHearing(false); setError(why); }, []);
  const stop = useCallback(() => {
    const c = cur.current;
    if (!c) return;
    off('');
    c.r.abort();
    // Keep the last words even if the browser had not confirmed them.
    if (c.pending) c.onText(c.pending);
  }, [off]);

  const start = useCallback((to: string, lang: string, onText: (s: string) => void) => {
    stop();
    const C = recognition();
    if (!C) return;
    const me = { r: new C(), onText, pending: '' }, { r } = me;
    r.lang = lang; r.continuous = true; r.interimResults = true;
    r.onspeechstart = () => { if (cur.current === me) setHearing(true); };
    r.onresult = (e) => {
      if (cur.current !== me) return;
      let now = '';
      for (let i = e.resultIndex; i < e.results.length; i++) {
        const said = e.results[i][0].transcript.trim();
        if (!e.results[i].isFinal) now += said; else if (said) onText(said);
      }
      me.pending = now; setInterim(now); setHearing(true);
    };
    r.onerror = (e) => {
      if (cur.current !== me || e.error === 'no-speech' || e.error === 'aborted') return;
      off(e.error === 'not-allowed' || e.error === 'service-not-allowed' ? 'noMic' : e.error === 'audio-capture' ? 'noDevice' : 'speechFailed');
    };
    // Browsers stop after a silence. Keep going until the person stops it.
    r.onend = () => {
      if (cur.current !== me) return;
      if (me.pending) { onText(me.pending); me.pending = ''; setInterim(''); }
      setTimeout(() => { if (cur.current === me) try { r.start(); } catch { off('speechFailed'); } }, 250);
    };
    cur.current = me; setError(''); setHearing(false); setInterim(''); setTarget(to);
    try { r.start(); } catch { off('speechFailed'); }
  }, [off, stop]);

  return { supported, target, interim, hearing, error, start, stop };
}
