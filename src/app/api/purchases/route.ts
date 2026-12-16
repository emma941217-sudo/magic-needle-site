import { purchaseSchema } from '@/lib/schemas';
import { fail, mockMode, notImplemented, ok, readJson } from '@/lib/api';
import { getPurchasables } from '@/content';
import { grantCourse } from '@/lib/video/viewer';

/**
 * POST /api/purchases: packages, remote plans, courses and the course bundle.
 * Real implementation: Stripe Checkout Session (one-time for packages, courses and the bundle; subscription for plans). Access is granted by the webhook, not by this response.
 */
export async function POST(req: Request) {
  const body = await readJson(req, purchaseSchema);
  if ('error' in body) return body.error;
  if (!mockMode()) return notImplemented('POST /api/purchases');
  const item = (await getPurchasables())[body.data.item];
  if (!item) return fail('unknown_item', 'Unknown item.', 404);
  if (item.kind === 'plan' && !body.data.renewalConsent) return fail('consent_required', 'Please agree to the renewal terms.', 422);
  const entitlementGranted = item.kind === 'course' || item.kind === 'bundle';
  // Mock only: signed, server-checked access for this browser. The player asks the server, so editing localStorage unlocks nothing.
  if (entitlementGranted) await grantCourse(body.data.item);
  return ok({ item: body.data.item, entitlementGranted });
}
