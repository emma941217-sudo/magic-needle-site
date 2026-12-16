import 'server-only';
/**
 * MOCK visit store: fictional patients, in memory, reset every clinic day and on restart.
 * Real bookings are deliberately NOT shown here: demo sign-in has no password. Replace with the BAA-covered PHI service (docs/BACKEND_CONTRACT.md).
 */
import { laNow } from '@/lib/scheduling/slots';
import { EMPTY_NOTE, type Visit } from './visits';

const g = globalThis as { __mnVisits?: { ymd: string; visits: Map<string, Visit> } };

function seed(): Visit[] {
  const base = { note: EMPTY_NOTE, returnReason: '', addenda: [], audit: [], version: 1, scribeConsent: null, status: 'waiting' as const };
  return [
    { ...base, id: 'v1', doctor: 'eason', patient: 'Demo Patient A', concern: '肩颈僵硬两周，久坐后加重', serviceId: 'initial', startMinute: 540, durationMinutes: 60 },
    { ...base, id: 'v2', doctor: 'maggie', patient: 'Demo Patient B', concern: 'Trouble falling asleep, wakes around 3 AM', serviceId: 'followup', startMinute: 570, durationMinutes: 45 },
    {
      ...base, id: 'v3', doctor: 'eason', patient: 'Demo Patient C', concern: '腰部酸痛复诊', serviceId: 'followup', startMinute: 630, durationMinutes: 45,
      status: 'review', scribeConsent: true, version: 3,
      note: { ...EMPTY_NOTE, complaint: '腰部酸痛复诊', subjective: '上次治疗后疼痛由 6/10 降至 3/10，晨起仍僵硬。', tongue: '淡红，苔薄白', pulse: '沉细', objective: '腰椎前屈轻度受限，双侧腰方肌压痛。', assessment: '腰痛，较前改善', icd10: 'M54.50', treatment: '肾俞、大肠俞、委中，留针 25 分钟', cpt: '97810', plan: '每日热敷 15 分钟，避免久坐。', followUpDays: 7 },
      audit: [{ at: Date.now() - 1800_000, by: 'Demo Scribe', action: 'start' }, { at: Date.now() - 300_000, by: 'Demo Scribe', action: 'submit' }],
    },
    { ...base, id: 'v4', doctor: 'maggie', patient: 'Demo Patient D', concern: 'Digestión lenta y cansancio después de comer', serviceId: 'metabolic', startMinute: 780, durationMinutes: 75 },
    { ...base, id: 'v5', doctor: 'eason', patient: 'Demo Patient E', concern: 'Right knee ache when climbing stairs', serviceId: 'followup', startMinute: 870, durationMinutes: 45 },
  ];
}

function today() {
  const { ymd } = laNow();
  if (g.__mnVisits?.ymd !== ymd) g.__mnVisits = { ymd, visits: new Map(seed().map((v) => [v.id, v])) };
  return g.__mnVisits;
}

export const listVisits = () => { const t = today(); return { date: t.ymd, visits: [...t.visits.values()] }; };
export const getVisit = (id: string) => today().visits.get(id);
export const putVisit = (v: Visit) => { today().visits.set(v.id, v); };
