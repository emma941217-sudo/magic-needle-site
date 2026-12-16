import { staffSessionSchema } from '@/lib/schemas';
import { fail, mockMode, notImplemented, ok, readJson } from '@/lib/api';
import { currentStaff, endSession, startDemoSession } from '@/lib/scribe/session';

/** GET: who is signed in. POST: demo sign-in, mock mode only (fictional patients, so no password). DELETE: sign out. */
export async function GET() { return ok({ staff: await currentStaff() }); }

export async function POST(req: Request) {
  if (!mockMode()) return notImplemented('POST /api/staff/session');
  const body = await readJson(req, staffSessionSchema);
  if ('error' in body) return body.error;
  const staff = await startDemoSession(body.data.staffId);
  return staff ? ok({ staff }) : fail('unavailable', 'Sign-in is not available.', 503);
}

export async function DELETE() { await endSession(); return ok(); }
