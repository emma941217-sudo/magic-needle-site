import Stripe from 'stripe';
import { purchaseConfirmSchema } from '@/lib/schemas';
import { fail, notImplemented, ok, readJson } from '@/lib/api';
import { checkCourseSession } from '@/lib/pay/course';
import { grantCourse, readViewer } from '@/lib/video/viewer';

export const runtime = 'nodejs';

const MESSAGES = {
  not_course: 'This payment is not for a course.',
  other_browser: 'This payment was started in another browser.',
  not_paid: 'This payment has not been completed.',
};

/**
 * POST /api/purchases/confirm: called when Stripe sends the customer back. Asks Stripe whether the session is paid, then unlocks the course.
 * Safe to repeat. With accounts, also grant from the webhook so access does not depend on the customer coming back to this page.
 */
export async function POST(req: Request) {
  const body = await readJson(req, purchaseConfirmSchema);
  if ('error' in body) return body.error;
  const stripeKey = process.env.STRIPE_SECRET_KEY;
  if (!stripeKey) return notImplemented('POST /api/purchases/confirm');
  let session: Stripe.Checkout.Session;
  try {
    session = await new Stripe(stripeKey).checkout.sessions.retrieve(body.data.session);
  } catch (err) {
    if (err instanceof Stripe.errors.StripeInvalidRequestError) return fail('unknown_payment', 'This payment was not found.', 404);
    console.error('[purchases] Stripe error', err instanceof Error ? err.message : err);
    return fail('stripe_error', 'The payment service is not available right now. Please try again.', 502);
  }
  const check = checkCourseSession(session, (await readViewer())?.sid ?? null);
  if (!check.ok) return fail(check.reason, MESSAGES[check.reason], check.reason === 'not_paid' ? 402 : 403);
  await grantCourse(check.item);
  return ok({ item: check.item });
}
