import 'server-only';
import { cookies } from 'next/headers';
import { mockMode } from '@/lib/api';
import { signingSecret } from '@/lib/secret';
import { signToken, verifyToken } from '@/lib/signing';
import type { Staff } from './visits';

/** PLACEHOLDER people. Real staff accounts (password + second factor, one per person) replace this and /api/staff/session. */
const DEMO_STAFF: Record<string, Staff> = {
  scribe: { id: 'scribe', name: 'Demo Scribe', role: 'scribe' },
  eason: { id: 'eason', name: 'Eason Wan', role: 'practitioner', doctor: 'eason' },
  maggie: { id: 'maggie', name: 'Maggie Koo', role: 'practitioner', doctor: 'maggie' },
};
const COOKIE = 'mn-staff', HOURS = 8;

/** Who is signed in. The role always comes from this signed cookie, never from the request body. Demo sessions only count in mock mode. */
export async function currentStaff(): Promise<Staff | null> {
  const secret = signingSecret();
  if (!secret || !mockMode()) return null;
  const s = verifyToken<{ id: string }>((await cookies()).get(COOKIE)?.value, 'staff', secret);
  return s ? DEMO_STAFF[s.id] ?? null : null;
}

export async function startDemoSession(id: string): Promise<Staff | null> {
  const secret = signingSecret();
  if (!secret || !mockMode() || !DEMO_STAFF[id]) return null;
  (await cookies()).set(COOKIE, signToken({ id }, 'staff', secret, HOURS * 3600), {
    httpOnly: true, sameSite: 'strict', secure: process.env.NODE_ENV === 'production', path: '/api', maxAge: HOURS * 3600,
  });
  return DEMO_STAFF[id];
}

export async function endSession() { (await cookies()).delete({ name: COOKIE, path: '/api' }); }
