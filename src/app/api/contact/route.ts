import { contactSchema } from '@/lib/schemas';
import { mockMode, notImplemented, ok, readJson } from '@/lib/api';

/** POST /api/contact. Not PHI: the form tells people not to include health details. Send to a BAA-covered business mailbox anyway. */
export async function POST(req: Request) {
  const body = await readJson(req, contactSchema);
  if ('error' in body) return body.error;
  if (!mockMode()) return notImplemented('POST /api/contact');
  return ok({}, 201);
}
