import { insuranceSchema } from '@/lib/schemas';
import { mockMode, notImplemented, ok, readJson, reference } from '@/lib/api';

/**
 * POST /api/phi/insurance-verifications  (PHI: date of birth, member ID, card photos)
 * Must write to encrypted storage and the billing review queue (statuses: new, checking, confirmed, needs info, not covered). Never plain email.
 * Card photos: use a signed-URL upload to private storage and send only the upload ids here.
 */
export async function POST(req: Request) {
  const body = await readJson(req, insuranceSchema);
  if ('error' in body) return body.error;
  if (!mockMode()) return notImplemented('POST /api/phi/insurance-verifications');
  return ok({ reference: reference('VR') }, 201);
}
