import { fail, mockMode, notImplemented, ok } from '@/lib/api';
import { currentStaff } from '@/lib/scribe/session';
import { listVisits } from '@/lib/scribe/mock-store';
import { visibleTo } from '@/lib/scribe/visits';

/** GET /api/phi/visits (PHI): today's visits, limited to what this person may see. Do not log responses. */
export async function GET() {
  if (!mockMode()) return notImplemented('GET /api/phi/visits');
  const staff = await currentStaff();
  if (!staff) return fail('signed_out', 'Please sign in.', 401);
  const { date, visits } = listVisits();
  return ok({ date, visits: visits.map((v) => visibleTo(staff, v)).filter((v) => v !== null) });
}
