import { newsletterSchema } from '@/lib/schemas';
import { mockMode, notImplemented, ok, readJson } from '@/lib/api';

/** POST /api/newsletter. Store consent with a timestamp; every email needs an unsubscribe link. */
export async function POST(req: Request) {
  const body = await readJson(req, newsletterSchema);
  if ('error' in body) return body.error;
  if (!mockMode()) return notImplemented('POST /api/newsletter');
  return ok({}, 201);
}
