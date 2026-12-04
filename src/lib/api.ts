import 'server-only';
import type { ZodType } from 'zod';

/** While MOCK_BACKEND is not "false", routes answer with a labelled mock. When it is "false" a route that has no real implementation answers 501. */
export const mockMode = () => process.env.MOCK_BACKEND !== 'false';

export function ok(body: Record<string, unknown> = {}, status = 200): Response {
  return Response.json({ ok: true, mock: mockMode(), ...body }, { status });
}
export function fail(error: string, message: string, status: number, extra: Record<string, unknown> = {}): Response {
  return Response.json({ ok: false, error, message, ...extra }, { status });
}
export function notImplemented(route: string): Response {
  return fail('not_implemented', `${route} has no real implementation yet. See docs/BACKEND_CONTRACT.md.`, 501);
}

export async function readJson<T>(req: Request, schema: ZodType<T>): Promise<{ data: T } | { error: Response }> {
  let raw: unknown;
  try { raw = await req.json(); } catch { return { error: fail('bad_json', 'Request body must be JSON.', 400) }; }
  const parsed = schema.safeParse(raw);
  if (!parsed.success) return { error: fail('validation_failed', 'Some fields are missing or invalid.', 422, { issues: parsed.error.issues.map((i) => ({ path: i.path.join('.'), message: i.message })) }) };
  return { data: parsed.data };
}

export function reference(prefix: string): string {
  return `${prefix}-${Math.random().toString(36).slice(2, 8).toUpperCase()}`;
}
