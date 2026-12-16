import Anthropic from '@anthropic-ai/sdk';
import { assistantSchema } from '@/lib/schemas';
import { fail, mockMode, readJson } from '@/lib/api';
import { createLimiter } from '@/lib/assistant/limits';
import { demoTopic } from '@/lib/assistant/demo';
import { systemPrompt } from '@/lib/assistant/prompt';
import { SITE } from '@/config/site';
import { getServices } from '@/content';
import { getT } from '@/i18n/server';
import { fmt } from '@/i18n/translate';

const MODEL = 'claude-opus-5-5';
const allow = createLimiter({ perVisitor: 8, windowMs: 60_000, perDay: Number(process.env.ASSISTANT_DAILY_LIMIT) || 300 });
/** Live with an API key, or with ASSISTANT_LIVE=true when the SDK finds another sign-in (for example `ant auth login` on this computer). */
const live = () => !!process.env.ANTHROPIC_API_KEY || process.env.ASSISTANT_LIVE === 'true';

/**
 * POST /api/assistant: streams the reply as plain text. The X-Assistant header says "live" or "demo".
 * Conversations are not stored or logged here; visitors may type health details despite the notice. In live mode they are sent to the Claude API.
 */
export async function POST(req: Request) {
  const site = req.headers.get('sec-fetch-site');
  if (site && site !== 'same-origin') return fail('forbidden', 'Use the assistant on the website.', 403);
  const body = await readJson(req, assistantSchema);
  if ('error' in body) return body.error;
  const { lang, messages } = body.data;

  // Put a trusted proxy in front that sets this header; the daily cap holds even if it is faked.
  const verdict = allow(req.headers.get('x-forwarded-for')?.split(',')[0].trim() || 'local');
  if (verdict !== 'ok') return fail(verdict, 'Too many messages.', 429);

  const { t } = await getT(lang, ['assist']);
  const headers = { 'Content-Type': 'text/plain; charset=utf-8', 'Cache-Control': 'no-store', 'X-Content-Type-Options': 'nosniff' };

  if (!live()) {
    if (!mockMode()) return fail('unavailable', 'The assistant is not configured.', 503);
    const { main } = await getServices();
    const cost = (id: string) => main.find((s) => s.id === id)?.price ?? '';
    const reply = fmt(t(`assist.demo.${demoTopic(messages.at(-1)!.text)}`), { phone: SITE.phone, address: `${SITE.street}, ${SITE.cityLine}`, initial: cost('initial'), followup: cost('followup') });
    return new Response(reply, { headers: { ...headers, 'X-Assistant': 'demo' } });
  }

  const abort = new AbortController();
  try {
    const stream = await new Anthropic({ timeout: 60_000 }).beta.messages.create({
      model: MODEL,
      max_tokens: 4000,
      stream: true,
      output_config: { effort: 'low' },
      system: [{ type: 'text', text: await systemPrompt(), cache_control: { type: 'ephemeral' } }],
      messages: messages.map((m) => ({ role: m.role, content: m.text })),
      // If a safety filter declines a harmless question, another model answers in the same call.
      betas: ['server-side-fallback-2026-07-01'],
      fallbacks: 'default',
    }, { signal: abort.signal });
    const enc = new TextEncoder();
    const out = new ReadableStream<Uint8Array>({
      async start(ctrl) {
        try {
          let wrote = false;
          for await (const e of stream) {
            if (e.type === 'content_block_delta' && e.delta.type === 'text_delta') { wrote = true; ctrl.enqueue(enc.encode(e.delta.text)); }
            if (e.type === 'message_delta' && e.delta.stop_reason === 'refusal') {
              ctrl.enqueue(enc.encode(`${wrote ? '\n\n' : ''}${fmt(t('assist.declined'), { phone: SITE.phone })}`));
              wrote = true;
            }
          }
          if (!wrote) throw new Error('empty reply');
          ctrl.close();
        } catch (err) {
          if (abort.signal.aborted) return; // the visitor left
          console.error('assistant stream failed:', err instanceof Error ? err.name : 'unknown');
          ctrl.error(err);
        }
      },
      cancel() { abort.abort(); },
    });
    return new Response(out, { headers: { ...headers, 'X-Assistant': 'live' } });
  } catch (err) {
    // Name and status only: error details could repeat what the visitor typed.
    console.error('assistant request failed:', err instanceof Anthropic.APIError ? `${err.name} ${err.status ?? ''}` : 'no usable credentials or network');
    if (err instanceof Anthropic.RateLimitError) return fail('slow_down', 'The assistant is busy.', 429);
    return fail('unavailable', 'The assistant is not available right now.', 503);
  }
}
