import { visitActionSchema } from '@/lib/schemas';
import { fail, mockMode, notImplemented, ok, readJson } from '@/lib/api';
import { currentStaff } from '@/lib/scribe/session';
import { getVisit, putVisit } from '@/lib/scribe/mock-store';
import { applyAction, visibleTo, type ActionError } from '@/lib/scribe/visits';

const STATUS: Record<ActionError, number> = { forbidden: 403, version_conflict: 409, bad_state: 409, consent_required: 422, incomplete: 422 };

/** PATCH /api/phi/visits/:id (PHI): one workflow step, see src/lib/scribe/visits.ts. Do not log request bodies. */
export async function PATCH(req: Request, { params }: { params: Promise<{ id: string }> }) {
  if (!mockMode()) return notImplemented('PATCH /api/phi/visits/:id');
  const staff = await currentStaff();
  if (!staff) return fail('signed_out', 'Please sign in.', 401);
  const body = await readJson(req, visitActionSchema);
  if ('error' in body) return body.error;
  const visit = getVisit((await params).id);
  // Someone else's patient looks the same as no patient.
  if (!visit || !visibleTo(staff, visit)) return fail('not_found', 'Visit not found.', 404);
  const r = applyAction(visit, staff, body.data);
  if (!r.ok) return fail(r.error, 'This step is not allowed.', STATUS[r.error]);
  putVisit(r.visit);
  return ok({ visit: visibleTo(staff, r.visit) });
}
