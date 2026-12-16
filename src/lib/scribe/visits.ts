/**
 * Scribe workflow rules. Pure, so the API and the tests share them.
 *
 *   waiting --start--> in_visit --submit--> review --sign--> signed (locked; addenda only)
 *                          ^------return-------|
 *
 * The scribe records; only the treating practitioner can return, sign or add to a signed note.
 */
import type { VisitAction, VisitNote } from '@/lib/schemas';
import type { DoctorKey } from '@/lib/scheduling/slots';

export type Staff = { id: string; name: string; role: 'scribe' } | { id: string; name: string; role: 'practitioner'; doctor: DoctorKey };
export type VisitStatus = 'waiting' | 'in_visit' | 'review' | 'signed';
export type AuditAction = VisitAction['action'];

export interface Visit {
  id: string; doctor: DoctorKey; patient: string; concern: string; serviceId: string;
  startMinute: number; durationMinutes: number; status: VisitStatus;
  /** Did the patient agree to a scribe in the room? null until the visit starts. */
  scribeConsent: boolean | null;
  note: VisitNote;
  returnReason: string;
  addenda: { at: number; by: string; text: string }[];
  audit: { at: number; by: string; action: AuditAction }[];
  /** Goes up on every change, so two people editing cannot silently overwrite each other. */
  version: number;
}

export const EMPTY_NOTE: VisitNote = { complaint: '', subjective: '', tongue: '', pulse: '', objective: '', assessment: '', icd10: '', treatment: '', cpt: '', plan: '', followUpDays: null };
export const REQUIRED = ['complaint', 'subjective', 'objective', 'assessment', 'treatment', 'plan'] as const satisfies readonly (keyof VisitNote)[];
export const missingFields = (n: VisitNote) => REQUIRED.filter((k) => !n[k].trim());

const treats = (s: Staff, v: Visit) => s.role === 'practitioner' && s.doctor === v.doctor;

/** Practitioners see their own patients only. Scribes see the whole day, but not the record of a patient who declined a scribe. */
export function visibleTo(s: Staff, v: Visit): Visit | null {
  if (s.role === 'practitioner') return treats(s, v) ? v : null;
  return v.scribeConsent === false ? { ...v, concern: '', note: EMPTY_NOTE, returnReason: '', addenda: [], audit: [] } : v;
}

export function canEdit(s: Staff, v: Visit): boolean {
  if (v.status === 'in_visit') return treats(s, v) || (s.role === 'scribe' && v.scribeConsent === true);
  return v.status === 'review' && treats(s, v);
}

export type ActionError = 'forbidden' | 'version_conflict' | 'bad_state' | 'consent_required' | 'incomplete';
export type ActionResult = { ok: true; visit: Visit } | { ok: false; error: ActionError };
const no = (error: ActionError): ActionResult => ({ ok: false, error });

export function applyAction(v: Visit, s: Staff, a: VisitAction, now = Date.now()): ActionResult {
  const doctor = treats(s, v);
  if (!doctor && (s.role !== 'scribe' || v.scribeConsent === false)) return no('forbidden');
  if (a.version !== v.version) return no('version_conflict');
  const done = (change: Partial<Visit>): ActionResult => ({
    ok: true, visit: { ...v, ...change, version: v.version + 1, audit: [...v.audit, { at: now, by: s.name, action: a.action }] },
  });

  switch (a.action) {
    case 'start':
      if (v.status !== 'waiting') return no('bad_state');
      // Without consent the practitioner can still see the patient, and writes the note alone.
      if (!a.scribeConsent && !doctor) return no('consent_required');
      return done({ status: 'in_visit', scribeConsent: a.scribeConsent, note: { ...v.note, complaint: v.note.complaint || v.concern } });
    case 'save':
      if (!canEdit(s, v)) return no(v.status === 'review' ? 'forbidden' : 'bad_state');
      return done({ note: a.note });
    case 'submit':
      if (v.status !== 'in_visit') return no('bad_state');
      if (missingFields(a.note).length) return no('incomplete');
      return done({ note: a.note, status: 'review', returnReason: '' });
    case 'return':
      if (!doctor) return no('forbidden');
      if (v.status !== 'review') return no('bad_state');
      return done({ status: 'in_visit', returnReason: a.text });
    case 'sign':
      if (!doctor) return no('forbidden');
      if (v.status !== 'review') return no('bad_state');
      if (missingFields(a.note).length) return no('incomplete');
      return done({ note: a.note, status: 'signed' });
    case 'addendum':
      if (!doctor) return no('forbidden');
      if (v.status !== 'signed') return no('bad_state');
      return done({ addenda: [...v.addenda, { at: now, by: s.name, text: a.text }] });
  }
}
