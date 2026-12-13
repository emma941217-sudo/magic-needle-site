import { GoogleGenAI } from '@google/genai';
import { ASSISTANT } from '@/config/assistant';
import { fail, mockMode, readJson } from '@/lib/api';
import { assistantSchema } from '@/lib/schemas';
import { buildSystem } from '@/lib/assistant/prompt';
import { mockReply } from '@/lib/assistant/mock';
import { hit } from '@/lib/assistant/rate-limit';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

const HEADERS = {
  'Content-Type': 'text/plain; charset=utf-8',
  'Cache-Control': 'no-store',
  'X-Content-Type-Options': 'nosniff',
} as const;

const num = (v: string | undefined, d: number) => {
  const n = Number(v);
  return Number.isFinite(n) && n > 0 ? n : d;
};

/**
 * POST /api/assistant: streams the assistant's answer as plain text using Gemini.
 */
export async function POST(req: Request) {
  if (process.env.ASSISTANT_ENABLED === 'false') {
    return fail('assistant_disabled', 'The assistant is turned off.', 503);
  }

  const origin = req.headers.get('origin');
  const host = req.headers.get('x-forwarded-host') ?? req.headers.get('host');
  if (origin && host) {
    try {
      if (new URL(origin).host !== host) {
        return fail('forbidden', 'Not allowed.', 403);
      }
    } catch {
      return fail('forbidden', 'Not allowed.', 403);
    }
  }

  const body = await readJson(req, assistantSchema);
  if ('error' in body) return body.error;
  const { lang, messages } = body.data;

  const visitor =
    (req.headers.get('x-forwarded-for') ?? '').split(',')[0].trim() ||
    req.headers.get('x-real-ip') ||
    'unknown';
  const limit = hit(visitor, {
    windowMs: 10 * 60_000,
    max: num(process.env.ASSISTANT_PER_VISITOR, 20),
    dailyCap: num(process.env.ASSISTANT_DAILY_CAP, 2000),
  });
  if (!limit.ok) {
    return Response.json(
      {
        ok: false,
        error: 'rate_limited',
        message:
          'Too many questions for now. Please try again in a few minutes, or call the clinic.',
        retryAfterSeconds: limit.retryAfterSeconds,
      },
      { status: 429, headers: { 'Retry-After': String(limit.retryAfterSeconds) } }
    );
  }

  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey) {
    if (!mockMode()) {
      return fail('assistant_unavailable', 'The assistant is not configured.', 503);
    }
    return new Response(mockReply(lang), {
      headers: { ...HEADERS, 'X-Assistant-Mock': '1' },
    });
  }

  let recent = messages.slice(-ASSISTANT.maxMessages).map((m) => ({
    role: m.role,
    content:
      m.role === 'user'
        ? m.content.slice(0, ASSISTANT.maxChars)
        : m.content.slice(0, 4000),
  }));
  while (recent.length && recent[0].role !== 'user') recent = recent.slice(1);
  if (!recent.length) {
    return fail('validation_failed', 'Nothing to answer.', 422);
  }

  const contents = recent.map((m) => ({
    role: m.role === 'assistant' ? 'model' : 'user',
    parts: [{ text: m.content }],
  }));

  const isVertexKey = apiKey.startsWith('AQ.');
  const ai = isVertexKey
    ? new GoogleGenAI({ vertexai: true, apiKey })
    : new GoogleGenAI({ apiKey });

  const candidates = [
    process.env.ASSISTANT_MODEL,
    'gemini-2.5-flash',
    'gemini-2.0-flash',
  ].filter((m): m is string => Boolean(m));

  try {
    const systemInstruction = await buildSystem(lang);
    let streamResponse: Awaited<ReturnType<typeof ai.models.generateContentStream>> | null = null;
    let lastErr: unknown;

    for (const model of candidates) {
      try {
        streamResponse = await ai.models.generateContentStream({
          model,
          contents,
          config: {
            systemInstruction,
            temperature: 0.3,
            maxOutputTokens: 600,
          },
        });
        break;
      } catch (err) {
        lastErr = err;
        console.error(`[assistant model failed: ${model}]`, err);
      }
    }

    if (!streamResponse) {
      throw lastErr;
    }

    const encoder = new TextEncoder();
    const readable = new ReadableStream({
      async start(controller) {
        try {
          for await (const chunk of streamResponse) {
            if (req.signal.aborted) break;
            if (chunk.text) {
              controller.enqueue(encoder.encode(chunk.text));
            }
          }
          controller.close();
        } catch (err) {
          console.error('[assistant stream error]', err);
          controller.error(err);
        }
      },
    });

    return new Response(readable, { headers: HEADERS });
  } catch (err) {
    console.error('[assistant error]', err);
    return fail('assistant_error', 'The assistant could not answer right now.', 502);
  }
}
