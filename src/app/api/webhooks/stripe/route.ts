import { notImplemented } from '@/lib/api';

/**
 * POST /api/webhooks/stripe. Verify the signature with STRIPE_WEBHOOK_SECRET, then:
 *   checkout.session.completed      -> mark order paid, grant course access, confirm event seats, send email
 *   invoice.paid / payment_failed   -> keep subscription entitlements in step
 *   customer.subscription.deleted   -> end plan access
 * Make handlers idempotent: Stripe retries.
 */
export async function POST() {
  return notImplemented('POST /api/webhooks/stripe');
}
