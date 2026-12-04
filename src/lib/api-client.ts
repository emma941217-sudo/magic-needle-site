export type ApiResult<T> = { ok: true; data: T } | { ok: false; status: number; error: string; message: string };

/** Browser helper used by the forms. Every route answers { ok, mock, ... } (see docs/BACKEND_CONTRACT.md). */
export async function postJson<T = Record<string, unknown>>(url: string, body: unknown): Promise<ApiResult<T>> {
  try {
    const res = await fetch(url, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
    const json = await res.json().catch(() => ({}));
    if (res.ok && json.ok) return { ok: true, data: json as T };
    return { ok: false, status: res.status, error: json.error ?? 'error', message: json.message ?? 'Something went wrong.' };
  } catch {
    return { ok: false, status: 0, error: 'network', message: 'Network error.' };
  }
}
