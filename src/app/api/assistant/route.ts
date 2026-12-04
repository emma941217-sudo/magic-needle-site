import { ASSISTANT } from '@/config/assistant';
import { fail, mockMode, readJson } from '@/lib/api';
import { assistantSchema } from '@/lib/schemas';
import { buildSystem } from '@/lib/assistant/prompt';
import { mockReply } from '@/lib/assistant/mock';
import { hit } from '@/lib/assistant/rate-limit';
import { sseToTextStream } from '@/lib/assistant/stream';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

const apiUrl = () => `${(process.env.ANTHROPIC_BASE_URL || 'https://api.anthropic.com').replace(/\/$/, '')}/v1/messages`;
const HEADERS = { 'Content-Type': 'text/plain; charset=utf-8', 'Cache-Control': 'no-store', 'X-Content-Type-Options': 'nosniff' } as const;

const num = (v: string | undefined, d: number) => { const n = Number(v); return Number.isFinite(n) && n > 0 ? n : d; };

/**
 * POST /api/assistant: streams the assistant's answer as plain text.
 *
 * Privacy: this route is NOT part of the PHI boundary and is not shown on booking, insurance or checkout pages.
 * Never log request bodies or answers, and keep analytics off this route. Conversations are not stored.
 * Env: ANTHROPIC_API_KEY, ANTHROPIC_BASE_URL (optional), ASSISTANT_MODEL, ASSISTANT_ENABLED, ASSISTANT_DAILY_CAP, ASSISTANT_PER_VISITOR (see .env.example).
 */
export async function POST(req: Request) {
  if (process.env.ASSISTANT_ENABLED === 'false') return fail('assistant_disabled', 'The assistant is turned off.', 503);

  // Same-origin only: the widget calls this route from our own pages.
  const origin = req.headers.get('origin');
  const host = req.headers.get('x-forwarded-host') ?? req.headers.get('host');
  if (origin && host) { try { if (new URL(origin).host !== host) return fail('forbidden', 'Not allowed.', 403); } catch { return fail('forbidden', 'Not allowed.', 403); } }

  const body = await readJson(req, assistantSchema);
  if ('error' in body) return body.error;
  const { lang, messages } = body.data;

  const visitor = (req.headers.get('x-forwarded-for') ?? '').split(',')[0].trim() || req.headers.get('x-real-ip') || 'unknown';
  const limit = hit(visitor, { windowMs: 10 * 60_000, max: num(process.env.ASSISTANT_PER_VISITOR, 20), dailyCap: num(process.env.ASSISTANT_DAILY_CAP, 2000) });
  if (!limit.ok) return Response.json({ ok: false, error: 'rate_limited', message: 'Too many questions for now. Please try again in a few minutes, or call the clinic.', retryAfterSeconds: limit.retryAfterSeconds }, { status: 429, headers: { 'Retry-After': String(limit.retryAfterSeconds) } });

  const key = process.env.ANTHROPIC_API_KEY;
  if (!key) {
    if (!mockMode()) return fail('assistant_unavailable', 'The assistant is not configured.', 503);
    return new Response(mockReply(lang), { headers: { ...HEADERS, 'X-Assistant-Mock': '1' } });
  }

  // Keep the latest turns, trim long messages, and make sure the list starts with the visitor (API requirement).
  let recent = messages.slice(-ASSISTANT.maxMessages).map((m) => ({ role: m.role, content: m.role === 'user' ? m.content.slice(0, ASSISTANT.maxChars) : m.content.slice(0, 4000) }));
  while (recent.length && recent[0].role !== 'user') recent = recent.slice(1);
  if (!recent.length) return fail('validation_failed', 'Nothing to answer.', 422);

  let upstream: Response;
  try {
    upstream = await fetch(apiUrl(), {
      method: 'POST',
      headers: { 'x-api-key': key, 'anthropic-version': '2023-06-01', 'content-type': 'application/json' },
      body: JSON.stringify({
        model: process.env.ASSISTANT_MODEL || 'claude-haiku-5-5',
        max_tokens: 600,
        temperature: 0.3,
        stream: true,
        system: [{ type: 'text', text: await buildSystem(lang), cache_control: { type: 'ephemeral' } }],
        messages: recent,
      }),
      signal: req.signal,
    });
  } catch {
    return fail('assistant_unreachable', 'The assistant could not be reached.', 502);
  }
  if (!upstream.ok || !upstream.body) return fail('assistant_error', 'The assistant could not answer right now.', 502);

  return new Response(sseToTextStream(upstream.body), { headers: HEADERS });
}
