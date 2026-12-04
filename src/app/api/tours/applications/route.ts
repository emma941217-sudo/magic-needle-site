import { tourApplicationSchema } from '@/lib/schemas';
import { mockMode, notImplemented, ok, readJson, reference } from '@/lib/api';

/** POST /api/tours/applications. Flow: apply, free 15-minute consultation, agreement, deposit, e-waiver, balance 60 days before departure. */
export async function POST(req: Request) {
  const body = await readJson(req, tourApplicationSchema);
  if ('error' in body) return body.error;
  if (!mockMode()) return notImplemented('POST /api/tours/applications');
  return ok({ reference: reference('TR') }, 201);
}
