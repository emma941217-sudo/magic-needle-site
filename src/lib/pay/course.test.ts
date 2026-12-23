import { describe, expect, it } from 'vitest';
import { checkCourseSession } from './course';

const paid = { payment_status: 'paid', client_reference_id: 'me', metadata: { kind: 'course', item: 'course-2' } };
describe('checkCourseSession', () => {
  it('opens a paid course or bundle for the browser that bought it', () => {
    expect(checkCourseSession(paid, 'me')).toEqual({ ok: true, item: 'course-2' });
    expect(checkCourseSession({ ...paid, metadata: { kind: 'course', item: 'bundle' } }, 'me')).toEqual({ ok: true, item: 'bundle' });
  });
  it('refuses unpaid, shared and unrelated sessions', () => {
    expect(checkCourseSession({ ...paid, payment_status: 'unpaid' }, 'me')).toEqual({ ok: false, reason: 'not_paid' });
    for (const sid of ['someone-else', '', null]) expect(checkCourseSession(paid, sid)).toEqual({ ok: false, reason: 'other_browser' });
    expect(checkCourseSession({ ...paid, client_reference_id: null }, null)).toEqual({ ok: false, reason: 'other_browser' });
    // A paid shop order, or an item that is not a course, must not open a course.
    const others: (Record<string, string> | null)[] = [null, {}, { orderNumber: 'MN-O-ABC123' }, { kind: 'course', item: 'p5' }];
    for (const metadata of others) expect(checkCourseSession({ ...paid, metadata }, 'me')).toEqual({ ok: false, reason: 'not_course' });
  });
});
