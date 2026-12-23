'use client';
import { useCallback, useEffect, useRef, useState } from 'react';
import { postJson } from '@/lib/api-client';
import { useLearn } from '@/stores/learn';

export interface PaidLabels { checking: string; done: string; notPaid: string; otherBrowser: string; failed: string; retry: string }

/** Shown when Stripe sends the customer back with ?paid=<session id>. The server asks Stripe; the address alone unlocks nothing. */
export function PaidReturn({ labels }: { labels: PaidLabels }) {
  const grant = useLearn((s) => s.grant);
  const [msg, setMsg] = useState<{ text: string; error?: boolean; retry?: boolean } | null>(null);
  const started = useRef(false);

  const check = useCallback(async () => {
    const session = new URLSearchParams(window.location.search).get('paid');
    if (!session) return;
    setMsg({ text: labels.checking });
    const res = await postJson<{ item: string }>('/api/purchases/confirm', { session });
    if (res.ok) {
      grant(res.data.item);
      setMsg({ text: labels.done });
      window.history.replaceState(window.history.state, '', window.location.pathname);
    } else if (res.error === 'not_paid') setMsg({ text: labels.notPaid, error: true, retry: true });
    else if (res.error === 'other_browser') setMsg({ text: labels.otherBrowser, error: true });
    // The address keeps the session id, so the customer can also just reload.
    else setMsg({ text: labels.failed, error: true, retry: res.status === 0 || res.status >= 500 });
  }, [grant, labels]);

  useEffect(() => {
    if (started.current) return;
    started.current = true;
    void check();
  }, [check]);

  if (!msg) return null;
  return (
    <div className="hold paid-return" role="status">
      <p>{msg.text}</p>
      {msg.retry && <button type="button" className="btn btn-quiet btn-sm" onClick={() => void check()}>{labels.retry}</button>}
    </div>
  );
}
