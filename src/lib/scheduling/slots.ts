/**
 * Pure scheduling rules, shared by the booking UI (to draw the calendar) and by the API (to refuse double bookings).
 * Days are 'YYYY-MM-DD' strings, times are minutes since midnight, both in clinic local time (America/Los_Angeles).
 */
import { BOOKING, SITE } from '@/config/site';

export type DoctorKey = 'eason' | 'maggie';
export interface Busy { s: number; e: number }
/** { eason: { '2026-10-05': [{s,e},…] }, maggie: {…} } */
export type BusyMap = Partial<Record<DoctorKey, Record<string, Busy[]>>>;

export function laNow(now: Date = new Date()): { ymd: string; min: number } {
  const parts = new Intl.DateTimeFormat('en-US', { timeZone: SITE.timeZone, hourCycle: 'h23', year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit' }).formatToParts(now);
  const g = (k: string) => parts.find((p) => p.type === k)!.value;
  return { ymd: `${g('year')}-${g('month')}-${g('day')}`, min: parseInt(g('hour'), 10) * 60 + parseInt(g('minute'), 10) };
}

const parts = (ymd: string) => ymd.split('-').map(Number) as [number, number, number];
export function fmtYmd(d: Date): string {
  return `${d.getUTCFullYear()}-${String(d.getUTCMonth() + 1).padStart(2, '0')}-${String(d.getUTCDate()).padStart(2, '0')}`;
}
export function addDays(ymd: string, n: number): string { const [y, m, d] = parts(ymd); return fmtYmd(new Date(Date.UTC(y, m - 1, d + n))); }
export function dow(ymd: string): number { const [y, m, d] = parts(ymd); return new Date(Date.UTC(y, m - 1, d)).getUTCDay(); }
export function mondayOf(ymd: string): string { const d = dow(ymd); return addDays(ymd, d === 0 ? -6 : 1 - d); }
export function diffDays(a: string, b: string): number {
  const [y1, m1, d1] = parts(a), [y2, m2, d2] = parts(b);
  return Math.round((Date.UTC(y2, m2 - 1, d2) - Date.UTC(y1, m1 - 1, d1)) / 86400000);
}
export const firstOfMonth = (ymd: string) => ymd.slice(0, 8) + '01';
export function addMonths(ymd: string, n: number): string { const [y, m] = parts(ymd); return fmtYmd(new Date(Date.UTC(y, m - 1 + n, 1))); }

/** Can a visit of `dur` minutes start at `start` on `ymd` for a practitioner whose existing visits are `busy`? */
export function isFree(busy: Busy[], ymd: string, start: number, dur: number, now: { ymd: string; min: number } = laNow()): boolean {
  const end = start + dur;
  if (start < BOOKING.open || end > BOOKING.close) return false;
  if (start < BOOKING.breakEnd && end > BOOKING.breakStart) return false;
  if (ymd < now.ymd || diffDays(now.ymd, ymd) > BOOKING.horizonDays) return false;
  if (ymd === now.ymd && start < now.min + BOOKING.leadMinutes) return false;
  // Visits run back to back: touching edges are fine, overlaps are not.
  const buf = BOOKING.bufferMinutes;
  return !busy.some((b) => start < b.e + buf && end + buf > b.s);
}

export function busyFor(map: BusyMap, doc: DoctorKey, ymd: string): Busy[] { return map[doc]?.[ymd] ?? []; }

export function freeDoctors(map: BusyMap, doctors: readonly DoctorKey[], ymd: string, start: number, dur: number, now = laNow()): DoctorKey[] {
  return doctors.filter((d) => isFree(busyFor(map, d, ymd), ymd, start, dur, now));
}

/** "First available": pick the practitioner with the lighter day, ties go to the first in the list. */
export function assignDoctor(map: BusyMap, doctors: readonly DoctorKey[], ymd: string, start: number, dur: number, now = laNow()): DoctorKey | null {
  const free = freeDoctors(map, doctors, ymd, start, dur, now);
  if (!free.length) return null;
  const load = (d: DoctorKey) => busyFor(map, d, ymd).reduce((a, b) => a + (b.e - b.s), 0);
  return [...free].sort((a, b) => load(a) - load(b))[0];
}

export function openStarts(map: BusyMap, doctors: readonly DoctorKey[], ymd: string, dur: number, now = laNow()): number[] {
  const out: number[] = [];
  for (let m = BOOKING.open; m + dur <= BOOKING.close; m += BOOKING.granularity) if (freeDoctors(map, doctors, ymd, m, dur, now).length) out.push(m);
  return out;
}

/** True when every practitioner in play is occupied during this 15-minute cell. */
export function cellBusyForAll(map: BusyMap, doctors: readonly DoctorKey[], ymd: string, m: number): boolean {
  return doctors.every((doc) => busyFor(map, doc, ymd).some((b) => m < b.e && m + BOOKING.granularity > b.s));
}
