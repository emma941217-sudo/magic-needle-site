/** Request bodies for the API routes. The same schemas are used by the client forms and by the route handlers. */
import { z } from 'zod';

const name = z.string().trim().min(2).max(120);
const email = z.email().max(200);
const phone = z.string().trim().min(7).max(40);

export const lang = z.enum(['en', 'zh', 'es']);

export const appointmentSchema = z.object({
  doctor: z.enum(['eason', 'maggie', 'any']),
  serviceId: z.string().min(1),
  addons: z.record(z.string(), z.number().int().min(1).max(4)).default({}),
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  startMinute: z.number().int().min(0).max(24 * 60),
  durationMinutes: z.number().int().min(15).max(240),
  customer: z.object({ name, phone, email, concern: z.string().max(2000).default(''), lang, sms: z.boolean().default(false) }),
  /** card = card on file; zelle = deposit; insurance = benefit review + superbill (patient is not billed to a plan); ppo = bill a contracted plan (only while a contract is effective). */
  payment: z.enum(['card', 'zelle', 'insurance', 'ppo']),
  cancellationPolicyAccepted: z.literal(true),
});
export type AppointmentInput = z.infer<typeof appointmentSchema>;

export const availabilityQuery = z.object({
  from: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  to: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  doctors: z.string().default('eason,maggie'),
});

export const insuranceSchema = z.object({
  firstName: name, lastName: name, dateOfBirth: z.string().min(8), phone, email,
  carrier: z.string().min(1), memberId: z.string().min(2).max(60), groupNumber: z.string().max(60).optional(),
  primarySubscriber: z.enum(['yes', 'no']), consent: z.literal(true),
  /** Card photos are uploaded separately (multipart or a signed-URL upload). Not part of this JSON body. */
  cardFrontUploadId: z.string().optional(), cardBackUploadId: z.string().optional(),
  /** Confirmation code of the booking this review belongs to (set when the patient comes from the booking page). */
  appointmentRef: z.string().regex(/^MN-[A-Z0-9]{6}$/).optional(),
});

export const contactSchema = z.object({ name, email, phone: z.string().max(40).optional(), lang, message: z.string().trim().min(2).max(4000) });
export const newsletterSchema = z.object({ email, lang });
export const campApplicationSchema = z.object({
  variant: z.enum(['culture', 'wellness', 'either']), name, email, phone, seats: z.number().int().min(1).max(2),
  movementNotes: z.string().max(2000).optional(), dietNotes: z.string().max(2000).optional(),
  emergencyContactName: name, emergencyContactPhone: phone, consent: z.literal(true), lang,
});
export const workshopNotifySchema = z.object({ name, email, workshop: z.string(), seats: z.number().int().min(1).max(4), lang });
export const tourApplicationSchema = z.object({ name, email, phone, tour: z.enum(['taiwan', 'china']), travelers: z.number().int().min(1).max(4), season: z.string().max(200).optional(), consent: z.literal(true), lang });

export const checkoutSchema = z.object({
  email,
  shipping: z.object({ name, line1: z.string().min(3).max(200), line2: z.string().max(200).optional(), city: z.string().min(2).max(100), state: z.string().length(2), zip: z.string().regex(/^\d{5}(-\d{4})?$/), phone: z.string().max(40).optional() }),
  lines: z.array(z.object({ sku: z.number().int(), size: z.string().max(10), qty: z.number().int().min(1).max(20), sub: z.number().int().min(0).max(8) })).min(1),
  termsAccepted: z.literal(true),
  subscriptionConsent: z.boolean().default(false),
  lang,
});
export const purchaseSchema = z.object({ item: z.string().min(1), renewalConsent: z.boolean().default(false), lang });
/** A Stripe Checkout Session id, as added to the return address. */
export const purchaseConfirmSchema = z.object({ session: z.string().regex(/^cs_[A-Za-z0-9_]{10,250}$/) });

/* Scribe desk (staff only, PHI) */
const long = z.string().max(6000);
export const visitNoteSchema = z.object({
  complaint: long, subjective: long, tongue: z.string().max(500), pulse: z.string().max(500), objective: long,
  assessment: long, icd10: z.string().max(200), treatment: long, cpt: z.string().max(200), plan: long,
  followUpDays: z.number().int().min(1).max(365).nullable(),
});
export type VisitNote = z.infer<typeof visitNoteSchema>;
export const dictationSchema = z.object({ transcript: z.string().trim().min(2).max(6000) });
const version = z.number().int().min(1);
const remark = z.string().trim().min(2).max(2000);
export const visitActionSchema = z.discriminatedUnion('action', [
  z.object({ action: z.literal('start'), version, scribeConsent: z.boolean() }),
  z.object({ action: z.literal('save'), version, note: visitNoteSchema }),
  z.object({ action: z.literal('submit'), version, note: visitNoteSchema }),
  z.object({ action: z.literal('return'), version, text: remark }),
  /** The practitioner attests that the scribed note is accurate. */
  z.object({ action: z.literal('sign'), version, note: visitNoteSchema, attested: z.literal(true) }),
  z.object({ action: z.literal('addendum'), version, text: remark }),
]);
export type VisitAction = z.infer<typeof visitActionSchema>;
export const staffSessionSchema = z.object({ staffId: z.enum(['scribe', 'eason', 'maggie']) });

/* Protected video */
export const videoSessionSchema = z.discriminatedUnion('kind', [
  z.object({ kind: z.literal('video'), id: z.string().max(40) }),
  z.object({ kind: z.literal('lesson'), courseId: z.number().int(), index: z.number().int().min(0).max(200) }),
]);
export type VideoSource = z.infer<typeof videoSessionSchema>;

/* Website assistant */
export const ASSISTANT_MAX_CHARS = 1000;
export const ASSISTANT_MAX_TURNS = 21;
export const assistantSchema = z.object({
  lang,
  /** Oldest first, starting and ending with the visitor. */
  messages: z.array(z.object({ role: z.enum(['user', 'assistant']), text: z.string().trim().min(1).max(20_000) })).min(1).max(ASSISTANT_MAX_TURNS),
}).refine((v) => v.messages[0].role === 'user' && v.messages.at(-1)!.role === 'user', 'must start and end with a user message')
  .refine((v) => v.messages.every((m) => m.role === 'assistant' || m.text.length <= ASSISTANT_MAX_CHARS), 'message too long');
