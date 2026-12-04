import { checkoutSchema } from '@/lib/schemas';
import { fail, mockMode, notImplemented, ok, readJson, reference } from '@/lib/api';
import { getShop } from '@/content';
import { subtotalCents } from '@/lib/pricing';

/**
 * POST /api/checkout. Prices are recomputed on the server from the catalog; never trust prices from the browser.
 * Real implementation: create a Stripe Checkout Session (mode "payment", or "subscription" for subscription lines; Stripe Tax on; US shipping addresses only) and return its URL.
 * Subscription lines need the auto-renewal consent recorded (California auto-renewal law).
 */
export async function POST(req: Request) {
  const body = await readJson(req, checkoutSchema);
  if ('error' in body) return body.error;
  if (!mockMode()) return notImplemented('POST /api/checkout');
  const shop = await getShop();
  const price = new Map(shop.products.map((p) => [p.sku, p.price]));
  if (body.data.lines.some((l) => !price.has(l.sku))) return fail('unknown_product', 'A product in the cart is not sold online.', 422);
  if (body.data.lines.some((l) => l.sub > 0) && !body.data.subscriptionConsent) return fail('consent_required', 'Please agree to the subscription renewal terms.', 422);
  return ok({ orderNumber: reference('MN-O'), subtotalCents: subtotalCents(body.data.lines, (sku) => price.get(sku)!) }, 201);
}
