import { appointmentSchema } from '@/lib/schemas';
import { fail, mockMode, notImplemented, ok, readJson, reference } from '@/lib/api';
import { busyBetween, recordBooking } from '@/lib/scheduling/mock-provider';
import { assignDoctor, laNow, type DoctorKey } from '@/lib/scheduling/slots';
import { getPayers } from '@/content';

/**
 * POST /api/phi/appointments  (PHI: patient name, contact details and chief complaint)
 * In production this route only forwards to the separate, BAA-covered PHI service. Do not log request bodies. No analytics pixels on pages that call it.
 * The availability check is repeated here so two people cannot take the same time.
 * 409 slot_taken = someone else booked first; the UI offers other times.
 */
export async function POST(req: Request) {
  const body = await readJson(req, appointmentSchema);
  if ('error' in body) return body.error;
  const a = body.data;
  if (!mockMode()) return notImplemented('POST /api/phi/appointments');

  // "Bill my plan" is only allowed while a payer contract is effective. The booking page hides it, but the server must refuse it too (blueprint §5.4).
  if (a.payment === 'ppo') {
    const { payers } = await getPayers();
    if (!payers.some((p) => p.contract === 'effective')) return fail('payer_not_contracted', 'Billing a plan is not available yet. Please choose another option or request a benefit review.', 422);
  }

  const doctors: DoctorKey[] = a.doctor === 'any' ? ['eason', 'maggie'] : [a.doctor];
  const busy = busyBetween(a.date, a.date, doctors);
  const doc = assignDoctor(busy, doctors, a.date, a.startMinute, a.durationMinutes, laNow());
  if (!doc) return fail('slot_taken', 'That time is no longer available.', 409);
  recordBooking(doc, a.date, a.startMinute, a.startMinute + a.durationMinutes);
  return ok({
    reference: reference('MN'),
    doctor: doc,
    // Zelle deposits hold the time for 24 hours; a job must release it if nothing arrives (see docs/BACKEND_CONTRACT.md).
    holdUntil: a.payment === 'zelle' ? Date.now() + 24 * 3600 * 1000 : null,
  }, 201);
}
