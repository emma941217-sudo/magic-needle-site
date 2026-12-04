import { campApplicationSchema } from '@/lib/schemas';
import { mockMode, notImplemented, ok, readJson, reference } from '@/lib/api';

/**
 * POST /api/camp/applications
 * Registration states: applied, approved, deposit paid, paid in full (see docs/BACKEND_CONTRACT.md). Movement notes are sensitive: store them with the registration, not in logs.
 * Once CAMP.depositUsd is set, the approval email carries a Stripe payment link.
 */
export async function POST(req: Request) {
  const body = await readJson(req, campApplicationSchema);
  if ('error' in body) return body.error;
  if (!mockMode()) return notImplemented('POST /api/camp/applications');
  return ok({ reference: reference('CP') }, 201);
}
