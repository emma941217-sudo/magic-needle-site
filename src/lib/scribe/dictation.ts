/**
 * Dictation -> draft note. Pure, so the API, the screen and the tests share it.
 * A draft is only ever a proposal: a person picks the fields, and the practitioner still reviews and signs.
 */
import type { VisitNote } from '@/lib/schemas';

export type NoteKey = keyof VisitNote;
export type TextKey = Exclude<NoteKey, 'followUpDays'>;
export const TEXT_KEYS = ['complaint', 'subjective', 'tongue', 'pulse', 'objective', 'assessment', 'icd10', 'cpt', 'treatment', 'plan'] as const satisfies readonly TextKey[];
export const MAX: Partial<Record<TextKey, number>> = { tongue: 500, pulse: 500, icd10: 200, cpt: 200 };
const ONE_LINE: readonly TextKey[] = ['complaint', 'tongue', 'pulse', 'icd10', 'cpt'];
export const MAX_TRANSCRIPT = 6000;

/** Spoken field names. `any` is distinctive enough to count mid-sentence; `start` words also occur in normal speech, so they only count after a pause. */
const LABELS: Record<NoteKey, { any?: string; start?: string }> = {
  complaint: { any: '主诉|主訴|chief complaint|motivo de consulta' },
  subjective: { any: '主观|主觀', start: '病史|自述|subjective|history|subjetivo|historia' },
  // 十项, 迈向 and the like are how speech recognition often hears 舌象 and 脉象.
  tongue: { any: '舌象|舌诊|舌診|舌像|蛇象|十项|十項|石像', start: 'tongue|lengua' },
  pulse: { any: '脉象|脈象|脉诊|脈診|脉相|脈相|迈向|邁向|卖相|賣相|麦象|麥象', start: 'pulse|pulso' },
  objective: { any: '客观|客觀', start: '检查所见|檢查所見|检查|檢查|objective|exam|objetivo|examen' },
  assessment: { any: '辨证|辨證', start: '评估|評估|诊断|診斷|assessment|diagnosis|evaluación|diagnóstico' },
  icd10: { any: '诊断码|診斷碼|icd[ -]?10|icd' },
  cpt: { any: '处置码|處置碼|cpt' },
  treatment: { start: '处置|處置|治疗|治療|treatment|tratamiento' },
  plan: { any: '医嘱|醫囑', start: '计划|計劃|計畫|plan' },
  followUpDays: { any: '建议回诊|建議回診|回诊|回診|follow[ -]?up|próxima visita|proxima visita', start: '复诊|複診|seguimiento' },
};
/** In Chinese a space marks a pause. In English and Spanish it does not: there it takes punctuation or a new line. */
const PAUSE = '(?<=^|[\\s,.;:!?，。；：、！？])', PAUSE_LATIN = '(?<=^\\s*|[\\n,.;:!?]\\s*)';
const WORD_END = '(?![a-záéíóúñü])';
const alternatives = (Object.keys(LABELS) as NoteKey[]).flatMap((key) => [
  ...(LABELS[key].any?.split('|') ?? []).map((w) => ({ key, w, src: /^[a-z]/.test(w) ? `(?<![a-záéíóúñü])${w}${WORD_END}` : w })),
  ...(LABELS[key].start?.split('|') ?? []).map((w) => ({ key, w, src: /^[a-z]/.test(w) ? `${PAUSE_LATIN}${w}${WORD_END}` : `${PAUSE}${w}` })),
]).sort((a, b) => b.w.length - a.w.length); // longest first, so "诊断码" is not read as "诊断"
const pattern = (src: (a: (typeof alternatives)[number]) => string) => new RegExp(alternatives.map((a) => `(${src(a)})`).join('|'), 'giu');
const LABEL = pattern((a) => a.src);
/** For Chinese speech that arrives as one unbroken line: there are no pauses to go by, so every name counts. */
const LABEL_ANYWHERE = pattern((a) => (/^[a-z]/.test(a.w) ? a.src : a.w));

/** Finds field names. The looser reading is used only when there are no pauses at all and at least three different names turn up. */
function findLabels(s: string) {
  const find = (re: RegExp) => [...s.matchAll(re)].map((m) => ({ key: alternatives[m.slice(1).findIndex((g) => g !== undefined)].key, from: m.index, to: m.index + m[0].length }));
  if (!/[\s,.;:!?，。；：、！？]/.test(s.trim())) { const loose = find(LABEL_ANYWHERE); if (new Set(loose.map((h) => h.key)).size >= 3) return loose; }
  return find(LABEL);
}

/** Homophones that make no sense in the field they were heard in. Kept short on purpose: anything that could be meant literally is left for a person to fix. */
const FIXES: [RegExp, string, (readonly TextKey[])?][] = [
  [/(?:9|九)[座坐]|久座/g, '久坐'], [/留[真珍贞貞]/g, '留针'], [/[弹彈蛋但]红/g, '淡红', ['tongue']], [/[弹彈蛋但]紅/g, '淡紅', ['tongue']],
  [/[胎台抬][伯博柏搏薄]/g, '苔薄', ['tongue']], [/[胎抬](?=[白黄黃腻膩厚少])/g, '苔', ['tongue']], [/[旋玄悬懸]/g, '弦', ['pulse']], [/[尘塵陈陳](?=[细細弱迟遲])/g, '沉', ['pulse']],
];
export const fixTerms = (key: TextKey, s: string) => FIXES.reduce((v, [re, to, only]) => (!only || only.includes(key) ? v.replace(re, to) : v), s);

/** Adds a spoken phrase to a field, with a comma where the speaker paused. */
export function addPhrase(key: TextKey, current: string, phrase: string): string {
  const add = fixTerms(key, phrase.trim());
  if (!add) return current;
  const cur = current.trimEnd();
  const joint = !cur || /[\n，。；：、！？]$/.test(current) ? '' : /[,.;:!?]$/.test(cur) ? ' ' : /[\u3400-\u9fff]$/.test(cur) ? '，' : ', ';
  return `${joint || !cur ? cur : current}${joint}${add}`.slice(0, MAX[key] ?? 6000);
}

const tidy = (s: string) => s.replace(/^(?:[\s,.;:，。；：、]|是|为|為|is\b|es\b)+/iu, '').replace(/[\s,;:，；：、]+$/u, '').replace(/\s*\n\s*/g, ' ').trim();

const DIGIT: Record<string, number> = { 一: 1, 二: 2, 两: 2, 兩: 2, 三: 3, 四: 4, 五: 5, 六: 6, 七: 7, 八: 8, 九: 9, one: 1, two: 2, three: 3, four: 4, six: 6, ten: 10, una: 1, un: 1, dos: 2, tres: 3, cuatro: 4, a: 1 };
function toNumber(s: string): number {
  if (/^\d+$/.test(s)) return Number(s);
  if (s.includes('十')) { const [a, b] = s.split('十'); return (a ? DIGIT[a] ?? NaN : 1) * 10 + (b ? DIGIT[b] ?? NaN : 0); }
  return DIGIT[s.toLowerCase()] ?? NaN;
}
/** "两周后", "10 days", "tres semanas" -> days, or null when unclear. */
export function toDays(s: string): number | null {
  const m = s.match(/(\d+|[一二两兩三四五六七八九十]+|\b(?:one|two|three|four|six|ten|una|un|dos|tres|cuatro|a)\b)\s*(?:个|個)?\s*(天|日|周|週|星期|礼拜|禮拜|月|days?|weeks?|months?|d[ií]as?|semanas?|mes(?:es)?)/iu);
  if (!m) return null;
  const unit = /^(周|週|星期|礼拜|禮拜|w|s)/iu.test(m[2]) ? 7 : /^m|月/iu.test(m[2]) ? 28 : 1;
  const days = toNumber(m[1]) * unit;
  return Number.isInteger(days) && days >= 1 && days <= 365 ? days : null;
}

export type Draft = Partial<VisitNote>;

/** Works without AI: splits on the field names the scribe says. Anything before the first name goes to the history. */
export function byFieldNames(transcript: string): Draft {
  const hits = findLabels(transcript);
  const parts: { key: NoteKey; text: string }[] = [{ key: 'subjective', text: transcript.slice(0, hits[0]?.from ?? undefined) }];
  hits.forEach((h, i) => parts.push({ key: h.key, text: transcript.slice(h.to, hits[i + 1]?.from ?? undefined) }));
  const draft: Draft = {};
  for (const { key, text } of parts) {
    const clean = tidy(text);
    if (!clean) continue;
    if (key === 'followUpDays') { const d = toDays(clean); if (d) draft.followUpDays = d; }
    else draft[key] = fixTerms(key, draft[key] ? `${draft[key]} ${clean}` : clean);
  }
  return cleanDraft(draft, transcript);
}

const bare = (s: string) => s.toUpperCase().replace(/[^A-Z0-9]/g, '');
/** Billing and diagnosis codes must have been said. A code that is not in the dictation is dropped, whoever suggested it. */
export function spokenCodes(value: string, transcript: string): string {
  const said = bare(transcript);
  return value.replace(/([A-Z])\s+(?=\d)/gi, '$1').split(/[\s,，、;；]+/).filter((c) => bare(c).length >= 3 && /\d/.test(c) && said.includes(bare(c))).join(', ');
}

/** Drops empty fields, unsaid codes and impossible values. */
export function cleanDraft(d: Draft, transcript: string): Draft {
  const out: Draft = {};
  for (const k of TEXT_KEYS) {
    let v = (d[k] ?? '').trim();
    if (k === 'icd10' || k === 'cpt') v = spokenCodes(v, transcript);
    if (v) out[k] = v.slice(0, MAX[k] ?? 6000);
  }
  const f = d.followUpDays;
  if (typeof f === 'number' && Number.isInteger(f) && f >= 1 && f <= 365) out.followUpDays = f;
  return out;
}

/** What a text field would hold after applying. Existing text is kept; new text goes after it. */
export function mergeText(key: TextKey, current: string, add: string): string {
  const cur = current.trim();
  if (!cur || add.includes(cur)) return add;
  if (cur.includes(add)) return current;
  return `${cur}${ONE_LINE.includes(key) ? '; ' : '\n'}${add}`.slice(0, MAX[key] ?? 6000);
}

/** Only the fields that would change something. */
export function changes(note: VisitNote, draft: Draft): Draft {
  const out: Draft = {};
  for (const k of TEXT_KEYS) { const add = draft[k]; if (add) { const next = mergeText(k, note[k], add); if (next !== note[k]) out[k] = next; } }
  if (draft.followUpDays && draft.followUpDays !== note.followUpDays) out.followUpDays = draft.followUpDays;
  return out;
}
