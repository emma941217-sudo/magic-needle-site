import Stripe from 'stripe';
import { checkoutSchema } from '@/lib/schemas';
import { fail, mockMode, notImplemented, ok, readJson, reference } from '@/lib/api';
import { getShop } from '@/content';
import { subtotalCents, unitCents } from '@/lib/pricing';
import { SHOP, SITE } from '@/config/site';

export const runtime = 'nodejs';

/**
 * POST /api/checkout. Prices are recomputed on the server from the catalog; never trust prices from the browser.
 *
 * With STRIPE_SECRET_KEY set: creates a Stripe Checkout Session (mode "payment", or "subscription" when the cart has subscription lines)
 * and returns its URL. The browser then redirects to Stripe's hosted payment page. Use a test key (sk_test_...) for demos.
 * Without the key: falls back to the labelled mock below (MOCK_BACKEND=true) so the rest of the site keeps working.
 *
 * Paying is confirmed by the webhook (/api/webhooks/stripe), not by this response.
 * Subscription lines need the auto-renewal consent recorded (California auto-renewal law).
 */
export async function POST(req: Request) {
  const body = await readJson(req, checkoutSchema);
  if ('error' in body) return body.error;

  const stripeKey = process.env.STRIPE_SECRET_KEY;
  if (!stripeKey && !mockMode()) return notImplemented('POST /api/checkout');

  const shop = await getShop();
  const products = new Map(shop.products.map((p) => [p.sku, p]));
  if (body.data.lines.some((l) => !products.has(l.sku))) return fail('unknown_product', 'A product in the cart is not sold online.', 422);
  if (body.data.lines.some((l) => l.sub > 0) && !body.data.subscriptionConsent) return fail('consent_required', 'Please agree to the subscription renewal terms.', 422);

  const orderNumber = reference('MN-O');

  // Mock mode (no Stripe key): same behaviour as before.
  if (!stripeKey) {
    const price = new Map(shop.products.map((p) => [p.sku, p.price]));
    return ok({ orderNumber, subtotalCents: subtotalCents(body.data.lines, (sku) => price.get(sku)!) }, 201);
  }

  const stripe = new Stripe(stripeKey);
  const hasSubscription = body.data.lines.some((l) => l.sub > 0);
  const { lang, email, shipping } = body.data;

  try {
    const session = await stripe.checkout.sessions.create({
      mode: hasSubscription ? 'subscription' : 'payment',
      customer_email: email,
      line_items: body.data.lines.map((l) => {
        const p = products.get(l.sku)!;
        return {
          quantity: l.qty,
          price_data: {
            currency: 'usd',
            // Always the server-side price, never one sent by the browser.
            unit_amount: unitCents(p.price, l.sub),
            product_data: { name: `${p.name.en}${l.size ? ` (${l.size})` : ''}${l.sub > 0 ? ` - every ${l.sub} weeks` : ''}` },
            ...(l.sub > 0 ? { recurring: { interval: 'week' as const, interval_count: l.sub } } : {}),
          },
        };
      }),
      ...(SHOP.shippingUsd !== null && !hasSubscription
        ? { shipping_options: [{ shipping_rate_data: { type: 'fixed_amount' as const, display_name: 'Shipping', fixed_amount: { amount: SHOP.shippingUsd * 100, currency: 'usd' } } }] }
        : {}),
      // The shipping form is already filled in on our page, so keep it with the order instead of asking again.
      metadata: { orderNumber, lang, shipping: JSON.stringify(shipping) },
      success_url: `${SITE.url}/${lang}/checkout?paid=${orderNumber}`,
      cancel_url: `${SITE.url}/${lang}/checkout`,
    });
    if (!session.url) return fail('stripe_error', 'Could not start the payment page.', 502);
    return ok({ orderNumber, url: session.url }, 201);
  } catch (err) {
    console.error('[checkout] Stripe error', err instanceof Error ? err.message : err);
    return fail('stripe_error', 'The payment service is not available right now. Please try again.', 502);
  }
}
