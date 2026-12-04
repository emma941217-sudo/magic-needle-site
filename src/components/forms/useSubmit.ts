'use client';
import { useState } from 'react';
import { postJson, type ApiResult } from '@/lib/api-client';

/** Small helper shared by the forms: posts JSON and tracks sending / error / result. */
export function useSubmit<T = { reference?: string }>(url: string) {
  const [sending, setSending] = useState(false);
  const [error, setError] = useState('');
  const [result, setResult] = useState<(T & { reference?: string }) | null>(null);
  async function submit(body: unknown): Promise<ApiResult<T>> {
    setSending(true); setError('');
    const res = await postJson<T>(url, body);
    setSending(false);
    if (res.ok) setResult(res.data as T & { reference?: string }); else setError(res.message);
    return res;
  }
  return { submit, sending, error, result, reset: () => setResult(null) };
}
