/**
 * Things the business owner still has to decide live here, in one place.
 * Anything left `null` renders as "To be announced" (see docs/HANDOFF_CHECKLIST.md).
 */

export const SITE = {
  name: 'Magic Needle Acupuncture & Integrative Wellness',
  shortName: 'Magic Needle',
  phone: '+1 (909) 380-2793',
  phoneHref: 'tel:+19093802793',
  /** Intentionally empty until the domain mailbox exists (blueprint §12). Contact page shows the form instead. */
  email: null as string | null,
  street: '12351 Twin Gables Dr',
  cityLine: 'Chino, CA 91710',
  mapsHref: 'https://www.google.com/maps/search/?api=1&query=12351+Twin+Gables+Dr%2C+Chino%2C+CA+91710',
  url: process.env.NEXT_PUBLIC_SITE_URL ?? 'http://localhost:3000',
  timeZone: 'America/Los_Angeles',
} as const;

/** Booking rules (blueprint §5.3). Minutes since midnight, clinic local time. */
export const BOOKING = {
  open: 9 * 60,
  close: 18 * 60,
  breakStart: 12 * 60,
  breakEnd: 13 * 60,
  granularity: 15,
  /** Earliest start is this many minutes from now. */
  leadMinutes: 120,
  /** How many days ahead can be booked. */
  horizonDays: 60,
  /** Added between visits. 0 = back to back (decided). Per-service overrides can be added in the admin. */
  bufferMinutes: 0,
  practitioners: ['eason', 'maggie'] as const,
} as const;

export const SHOP = {
  /** Percent off for subscriptions. Blueprint range is 10 to 15. */
  subscriptionDiscountPct: 10,
  subscriptionIntervalsWeeks: [2, 4, 6, 8] as const,
  /** Flat shipping in USD. `null` shows "Calculated at payment" until rates are decided. */
  shippingUsd: null as number | null,
};

export const CAMP = {
  /** e.g. '2027-03-14 to 2027-03-20'. null = to be announced. */
  dates: null as string | null,
  priceUsd: null as number | null,
  depositUsd: null as number | null,
  /** true switches the page to the waitlist wording. */
  full: false,
};

export const COURSES_CFG = {
  /** ISO date, e.g. '2026-12-01'. While null the pages say "launch price" without a date. California requires the regular price to genuinely return. */
  launchEnd: null as string | null,
  bundleLaunchUsd: 599,
  /** Regular bundle price. Must be below the six regular prices combined ($1,034). */
  bundleRegularUsd: null as number | null,
};

export interface WorkshopSession {
  id: string;
  workshop: 'culinary' | 'aroma' | 'qigong';
  /** YYYY-MM-DD */
  date: string;
  time: string;
  venue: string;
  address: string;
  seats: number;
  left: number;
}
/** Empty = the page shows the notify list only. */
export const WORKSHOP_SESSIONS: WorkshopSession[] = [];

export const TOURS_CFG: Record<'taiwan' | 'china', { priceUsd: number | null; depositUsd: number | null; dates: string | null }> = {
  taiwan: { priceUsd: null, depositUsd: null, dates: null },
  china: { priceUsd: null, depositUsd: null, dates: null },
};

/** Payer contracts. Only `effective` payers are ever shown as contracted on the site (blueprint §5.4, §11). */
export type ContractStatus = 'none' | 'applied' | 'effective';
