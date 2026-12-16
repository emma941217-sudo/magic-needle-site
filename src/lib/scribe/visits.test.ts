import { describe, expect, it } from 'vitest';
import type { VisitAction } from '@/lib/schemas';
import { applyAction, canEdit, EMPTY_NOTE, visibleTo, type Staff, type Visit } from './visits';

const scribe: Staff = { id: 'scribe', name: 'S', role: 'scribe' };
const eason: Staff = { id: 'eason', name: 'E', role: 'practitioner', doctor: 'eason' };
const maggie: Staff = { id: 'maggie', name: 'M', role: 'practitioner', doctor: 'maggie' };
const fresh: Visit = { id: 'v', doctor: 'eason', patient: 'P', concern: 'neck', serviceId: 'initial', startMinute: 540, durationMinutes: 60, status: 'waiting', scribeConsent: null, note: EMPTY_NOTE, returnReason: '', addenda: [], audit: [], version: 1 };
const full = { ...EMPTY_NOTE, complaint: 'a', subjective: 'b', objective: 'c', assessment: 'd', treatment: 'e', plan: 'f' };

type Step = VisitAction extends infer A ? (A extends VisitAction ? Omit<A, 'version'> : never) : never;
const run = (v: Visit, s: Staff, step: Step) => applyAction(v, s, { ...step, version: v.version } as VisitAction, 5);
const must = (v: Visit, s: Staff, step: Step) => { const r = run(v, s, step); if (!r.ok) throw new Error(r.error); return r.visit; };
const error = (v: Visit, s: Staff, step: Step) => { const r = run(v, s, step); return r.ok ? null : r.error; };

describe('scribe workflow', () => {
  const started = must(fresh, scribe, { action: 'start', scribeConsent: true });
  const review = must(started, scribe, { action: 'submit', note: full });

  it('goes from waiting to signed and keeps a history', () => {
    expect(started.note.complaint).toBe('neck');
    const signed = must(review, eason, { action: 'sign', note: full, attested: true });
    expect(signed.status).toBe('signed');
    expect(signed.audit.map((a) => a.action)).toEqual(['start', 'submit', 'sign']);
    expect(error(signed, eason, { action: 'save', note: full })).toBe('bad_state');
    expect(must(signed, eason, { action: 'addendum', text: 'late result' }).note).toEqual(full);
  });
  it('lets only the treating practitioner sign or send back', () => {
    for (const s of [scribe, maggie]) {
      expect(error(review, s, { action: 'sign', note: full, attested: true })).toBe('forbidden');
      expect(error(review, s, { action: 'return', text: 'fix' })).toBe('forbidden');
    }
    expect(error(review, scribe, { action: 'save', note: full })).toBe('forbidden');
    const back = must(review, eason, { action: 'return', text: 'add pulse' });
    expect(back.returnReason).toBe('add pulse');
    expect(canEdit(scribe, back)).toBe(true);
  });
  it('needs consent for a scribe, and hides the record when the patient declines', () => {
    expect(error(fresh, scribe, { action: 'start', scribeConsent: false })).toBe('consent_required');
    const alone = must(must(fresh, eason, { action: 'start', scribeConsent: false }), eason, { action: 'save', note: full });
    expect(error(alone, scribe, { action: 'save', note: full })).toBe('forbidden');
    expect(visibleTo(scribe, alone)).toMatchObject({ concern: '', note: EMPTY_NOTE });
    expect(visibleTo(maggie, alone)).toBeNull();
  });
  it('refuses stale edits and incomplete notes', () => {
    expect(applyAction(started, eason, { action: 'save', version: 1, note: full })).toEqual({ ok: false, error: 'version_conflict' });
    expect(error(started, scribe, { action: 'submit', note: { ...full, plan: ' ' } })).toBe('incomplete');
  });
});
