import 'server-only';
import { randomUUID } from 'node:crypto';
import { cookies } from 'next/headers';
import { signingSecret } from '@/lib/secret';
import { signToken, verifyToken } from '@/lib/signing';

/** One browser. `owned` lists course ids, 'all' = the bundle. PLACEHOLDER: with accounts, look entitlements up in the database by user id instead. */
export interface Viewer { sid: string; owned: (number | 'all')[] }
const COOKIE = 'mn-viewer', DAYS = 180;

export async function readViewer(): Promise<Viewer | null> {
  const secret = signingSecret();
  return secret ? verifyToken<Viewer>((await cookies()).get(COOKIE)?.value, 'viewer', secret) : null;
}

async function save(v: Viewer): Promise<Viewer | null> {
  const secret = signingSecret();
  if (!secret) return null;
  (await cookies()).set(COOKIE, signToken(v, 'viewer', secret, DAYS * 86400), {
    httpOnly: true, sameSite: 'lax', secure: process.env.NODE_ENV === 'production', path: '/api', maxAge: DAYS * 86400,
  });
  return v;
}

export async function ensureViewer(): Promise<Viewer | null> { return (await readViewer()) ?? save({ sid: randomUUID(), owned: [] }); }

/** Called once a purchase is accepted. `item` is a key of purchasables.json: 'bundle' or 'course-<id>'. */
export async function grantCourse(item: string): Promise<void> {
  const v = (await readViewer()) ?? { sid: randomUUID(), owned: [] };
  const id: number | 'all' = item === 'bundle' ? 'all' : Number(item.replace('course-', ''));
  await save({ ...v, owned: [...new Set([...v.owned, id])] });
}

export const owns = (v: Viewer, courseId: number) => v.owned.includes('all') || v.owned.includes(courseId);
/** Short code shown in the watermark. Replace with the account id once accounts exist, so a leak can be traced to a person. */
export const viewerCode = (v: Viewer) => v.sid.slice(0, 8).toUpperCase();
