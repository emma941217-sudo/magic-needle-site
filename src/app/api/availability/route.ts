import { availabilityQuery } from '@/lib/schemas';
import { fail, mockMode, notImplemented, ok } from '@/lib/api';
import { busyBetween } from '@/lib/scheduling/mock-provider';
import type { DoctorKey } from '@/lib/scheduling/slots';

/**
 * GET /api/availability?from=YYYY-MM-DD&to=YYYY-MM-DD&doctors=eason,maggie
 * Returns each practitioner's busy blocks per day: { busy: { eason: { "2026-10-05": [{ s: 540, e: 600 }] } } }.
 * Only times, never patient details. Real source: Google Calendar free/busy plus confirmed appointments.
 */
export async function GET(req: Request) {
  const q = availabilityQuery.safeParse(Object.fromEntries(new URL(req.url).searchParams));
  if (!q.success) return fail('validation_failed', 'from and to must be YYYY-MM-DD.', 422);
  if (!mockMode()) return notImplemented('GET /api/availability');
  const doctors = q.data.doctors.split(',').filter((d): d is DoctorKey => d === 'eason' || d === 'maggie');
  return ok({ busy: busyBetween(q.data.from, q.data.to, doctors) });
}
