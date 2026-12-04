import 'server-only';
/**
 * MOCK availability provider. Replace with the real one (Google Calendar busy/free + the appointments table in the PHI service).
 * It returns a deterministic pretend schedule so the booking UI has something to show, and remembers visits booked while the server runs.
 */
import { BOOKING } from '@/config/site';
import { addDays, diffDays, type Busy, type BusyMap, type DoctorKey } from './slots';

function hash(str: string): number { let h = 2166136261; for (let i = 0; i < str.length; i++) { h ^= str.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; }
function rng(seed: number) {
  let a = seed;
  return () => { a |= 0; a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}

const cache = new Map<string, Busy[]>();
function generated(doc: DoctorKey, ymd: string): Busy[] {
  const key = doc + ymd;
  const hit = cache.get(key);
  if (hit) return hit;
  const r = rng(hash(key));
  const out: Busy[] = [];
  const durs = [30, 45, 45, 60, 60, 75], gaps = [0, 0, 15, 30, 45, 60, 90, 120];
  let t = BOOKING.open + Math.floor(r() * 4) * 15;
  while (t < BOOKING.close - 30) {
    t += gaps[Math.floor(r() * gaps.length)];
    const d = durs[Math.floor(r() * durs.length)];
    if (t >= BOOKING.breakStart && t < BOOKING.breakEnd) t = BOOKING.breakEnd;
    if (t < BOOKING.breakStart && t + d > BOOKING.breakStart) { t = BOOKING.breakEnd; continue; }
    if (t + d > BOOKING.close) break;
    if (r() < 0.5) out.push({ s: t, e: t + d });
    t += d;
  }
  cache.set(key, out);
  return out;
}

const booked: { doc: DoctorKey; ymd: string; s: number; e: number }[] = [];

export function busyBetween(from: string, to: string, doctors: DoctorKey[]): BusyMap {
  const map: BusyMap = {};
  const days = Math.min(diffDays(from, to), 120);
  for (const doc of doctors) {
    map[doc] = {};
    for (let i = 0; i <= days; i++) {
      const ymd = addDays(from, i);
      map[doc]![ymd] = [...generated(doc, ymd), ...booked.filter((b) => b.doc === doc && b.ymd === ymd)].map(({ s, e }) => ({ s, e }));
    }
  }
  return map;
}

export function recordBooking(doc: DoctorKey, ymd: string, s: number, e: number): void { booked.push({ doc, ymd, s, e }); }
