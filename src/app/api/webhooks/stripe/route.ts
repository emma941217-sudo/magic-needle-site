import Stripe from 'stripe';
import { notImplemented } from '@/lib/api';

export const runtime = 'nodejs';

/**
 * POST /api/webhooks/stripe. Verifies the signature with STRIPE_WEBHOOK_SECRET, then:
 *   checkout.session.completed      -> mark order paid, grant course access, confirm event seats, send email
 *   invoice.paid / payment_failed   -> keep subscription entitlements in step
 *   customer.subscription.deleted   -> end plan access
 * Handlers must be idempotent: Stripe retries.
 *
 * Local testing:  stripe listen --forward-to localhost:3000/api/webhooks/stripe   (prints the whsec_... secret)
 * There is no database yet, so for now the events are only logged. Replace the TODOs when DATABASE_URL exists.
 */
export async function POST(req: Request) {
  const key = process.env.STRIPE_SECRET_KEY;
  const secret = process.env.STRIPE_WEBHOOK_SECRET;
  if (!key || !secret) return notImplemented('POST /api/webhooks/stripe');

  const stripe = new Stripe(key);
  const signature = req.headers.get('stripe-signature');
  if (!signature) return new Response('Missing signature', { status: 400 });

  // The signature is computed over the raw text, so do not use req.json() here.
  const raw = await req.text();
  let event: Stripe.Event;
  try {
    event = stripe.webhooks.constructEvent(raw, signature, secret);
  } catch {
    return new Response('Invalid signature', { status: 400 });
  }

  switch (event.type) {
    case 'checkout.session.completed': {
      const session = event.data.object as Stripe.Checkout.Session;
      // TODO: mark order session.metadata?.orderNumber as paid (idempotent), grant access, send confirmation email.
      // Courses are unlocked by /api/purchases/confirm for now: access lives in the customer's cookie, which a webhook cannot set.
      console.log('[stripe] paid', session.metadata?.orderNumber ?? session.metadata?.item, session.amount_total);
      break;
    }
    case 'invoice.paid':
    case 'invoice.payment_failed':
    case 'customer.subscription.deleted':
      // TODO: keep subscription access in step.
      console.log('[stripe]', event.type);
      break;
    default:
      break;
  }
  return Response.json({ received: true });
}
