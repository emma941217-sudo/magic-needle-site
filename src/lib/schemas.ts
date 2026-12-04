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
  payment: z.enum(['card', 'zelle', 'ppo']),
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

/** Website AI assistant (POST /api/assistant). The server keeps only the last few messages and never stores them. */
export const assistantSchema = z.object({
  lang,
  messages: z.array(z.object({ role: z.enum(['user', 'assistant']), content: z.string().trim().min(1).max(4000) })).min(1).max(40),
}).refine((m) => m.messages[m.messages.length - 1].role === 'user', { message: 'The last message must come from the visitor.', path: ['messages'] });
