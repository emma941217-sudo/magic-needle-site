/** The parts of a Stripe Checkout Session that decide whether a course opens. */
export interface CourseSession { payment_status: string; client_reference_id: string | null; metadata: Record<string, string> | null }
export type CourseCheck = { ok: true; item: string } | { ok: false; reason: 'not_course' | 'other_browser' | 'not_paid' };

export const isCourseItem = (item: string) => /^(bundle|course-\d+)$/.test(item);

/**
 * Decides from what Stripe says, never from the page address. The session must be one of ours for a course, started by this
 * browser (so a shared return link opens nothing for anyone else), and paid.
 */
export function checkCourseSession(s: CourseSession, sid: string | null): CourseCheck {
  const item = s.metadata?.kind === 'course' ? s.metadata.item : undefined;
  if (!item || !isCourseItem(item)) return { ok: false, reason: 'not_course' };
  if (!sid || s.client_reference_id !== sid) return { ok: false, reason: 'other_browser' };
  if (s.payment_status !== 'paid') return { ok: false, reason: 'not_paid' };
  return { ok: true, item };
}
