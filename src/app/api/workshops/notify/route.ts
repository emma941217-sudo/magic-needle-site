import { workshopNotifySchema } from '@/lib/schemas';
import { mockMode, notImplemented, ok, readJson } from '@/lib/api';

/** POST /api/workshops/notify. Notify list until sessions exist (see WORKSHOP_SESSIONS in src/config/site.ts). Real ticketing replaces this. */
export async function POST(req: Request) {
  const body = await readJson(req, workshopNotifySchema);
  if ('error' in body) return body.error;
  if (!mockMode()) return notImplemented('POST /api/workshops/notify');
  return ok({}, 201);
}
