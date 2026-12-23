import Stripe from 'stripe';
import { SITE } from '@/config/site';
import { purchaseSchema } from '@/lib/schemas';
import { fail, mockMode, notImplemented, ok, readJson } from '@/lib/api';
import { getCourses, getPurchasables } from '@/content';
import { ensureViewer, grantCourse, owns } from '@/lib/video/viewer';

export const runtime = 'nodejs';

/**
 * POST /api/purchases: packages, remote plans, courses and the course bundle.
 *
 * Courses and the bundle, with STRIPE_SECRET_KEY set: returns the URL of a Stripe Checkout page and unlocks nothing.
 * Stripe sends the customer back to the course with ?paid=<session id>, and /api/purchases/confirm asks Stripe before unlocking.
 * Without the key: the labelled mock, which unlocks at once. Packages and plans are still a mock either way.
 */
export async function POST(req: Request) {
  const body = await readJson(req, purchaseSchema);
  if ('error' in body) return body.error;
  const { item: key, lang } = body.data;
  const item = (await getPurchasables())[key];
  if (!item) return fail('unknown_item', 'Unknown item.', 404);
  const course = item.kind === 'course' || item.kind === 'bundle';
  const stripeKey = process.env.STRIPE_SECRET_KEY;

  if (course && stripeKey) {
    const viewer = await ensureViewer();
    if (!viewer) return fail('unavailable', 'Purchases are not configured.', 503);
    // Never charge twice for something this browser already has.
    if (key === 'bundle' ? viewer.owned.includes('all') : owns(viewer, Number(key.replace('course-', '')))) return ok({ item: key, entitlementGranted: true });
    const slug = (await getCourses()).find((c) => key === `course-${c.id}`)?.slug;
    const back = `${SITE.url}/${lang}/courses${slug ? `/${slug}` : ''}`;
    try {
      const session = await new Stripe(stripeKey).checkout.sessions.create({
        mode: 'payment',
        // Cards (with Apple Pay and Google Pay) settle at once, so the course can open right away. Bank debits take days.
        allowed_payment_method_types: ['card'],
        locale: lang,
        line_items: [{ quantity: 1, price_data: { currency: 'usd', unit_amount: Math.round(item.price * 100), product_data: { name: item.name[lang] ?? item.name.en } } }],
        client_reference_id: viewer.sid,
        metadata: { kind: 'course', item: key, lang },
        success_url: `${back}?paid={CHECKOUT_SESSION_ID}`,
        cancel_url: back,
      });
      if (!session.url) return fail('stripe_error', 'Could not start the payment page.', 502);
      return ok({ item: key, entitlementGranted: false, url: session.url }, 201);
    } catch (err) {
      console.error('[purchases] Stripe error', err instanceof Error ? err.message : err);
      return fail('stripe_error', 'The payment service is not available right now. Please try again.', 502);
    }
  }

  if (!mockMode()) return notImplemented('POST /api/purchases');
  if (item.kind === 'plan' && !body.data.renewalConsent) return fail('consent_required', 'Please agree to the renewal terms.', 422);
  // Mock only: signed, server-checked access for this browser. The player asks the server, so editing localStorage unlocks nothing.
  if (course) await grantCourse(key);
  return ok({ item: key, entitlementGranted: course });
}
