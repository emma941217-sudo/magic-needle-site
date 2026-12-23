import { describe, expect, it } from 'vitest';
import { EMPTY_NOTE } from './visits';
import { addPhrase, byFieldNames, changes, cleanDraft, fixTerms, mergeText, spokenCodes, toDays } from './dictation';

describe('byFieldNames', () => {
  it('fills the note from Chinese dictation, with or without punctuation', () => {
    const d = byFieldNames('主诉是肩颈僵硬两周。病史 久坐后加重，睡眠差\n舌象淡红苔薄白脉象弦\n检查 斜方肌压痛\n评估 颈痛，气滞血瘀\n诊断码 M54.2 处置码 97810\n处置 风池、肩井，留针20分钟\n计划 每日热敷\n回诊一周后');
    expect(d).toEqual({ complaint: '肩颈僵硬两周。', subjective: '久坐后加重，睡眠差', tongue: '淡红苔薄白', pulse: '弦', objective: '斜方肌压痛', assessment: '颈痛，气滞血瘀', icd10: 'M54.2', cpt: '97810', treatment: '风池、肩井，留针20分钟', plan: '每日热敷', followUpDays: 7 });
  });
  it('understands Traditional Chinese, English and Spanish field names', () => {
    expect(byFieldNames('主訴 腰痛 脈象 沉細 回診 兩週後')).toEqual({ complaint: '腰痛', pulse: '沉細', followUpDays: 14 });
    expect(byFieldNames('Chief complaint is neck pain. Tongue pale. Pulse wiry. Plan daily heat. Follow up in 10 days')).toEqual({ complaint: 'neck pain.', tongue: 'pale.', pulse: 'wiry.', plan: 'daily heat.', followUpDays: 10 });
    expect(byFieldNames('Motivo de consulta: dolor de cuello. Lengua pálida. Tratamiento ventosas. Seguimiento en dos semanas')).toEqual({ complaint: 'dolor de cuello.', tongue: 'pálida.', treatment: 'ventosas.', followUpDays: 14 });
  });
  it('copes with a real unbroken recording full of homophones', () => {
    expect(byFieldNames('定時9座後加重十項彈紅胎伯白邁向旋檢查雙側斜方肌壓痛處置風池肩頸留真20分鐘計畫每日熱敷回診一週後')).toEqual({
      subjective: '定時久坐後加重', tongue: '淡紅苔薄白', pulse: '弦', objective: '雙側斜方肌壓痛', treatment: '風池肩頸留针20分鐘', plan: '每日熱敷', followUpDays: 7,
    });
    // One or two such words in an unbroken sentence are just speech.
    expect(byFieldNames('病人说医院检查正常治疗后好转')).toEqual({ subjective: '病人说医院检查正常治疗后好转' });
  });
  it('does not split on ordinary words, and keeps unlabelled speech as history', () => {
    expect(byFieldNames('病人说上次治疗后好转，医院检查正常')).toEqual({ subjective: '病人说上次治疗后好转，医院检查正常' });
    expect(byFieldNames('She has no plan to travel')).toEqual({ subjective: 'She has no plan to travel' });
    expect(byFieldNames('  ')).toEqual({});
  });
});

describe('speaking into one field', () => {
  it('joins phrases and fixes homophones only where they make no sense', () => {
    expect(addPhrase('tongue', addPhrase('tongue', '', '弹红'), '胎薄白')).toBe('淡红，苔薄白');
    expect(addPhrase('plan', 'Daily heat.', 'avoid sitting')).toBe('Daily heat. avoid sitting');
    expect(addPhrase('plan', 'heat', 'rest')).toBe('heat, rest');
    expect(addPhrase('plan', '热敷\n', '避免久坐')).toBe('热敷\n避免久坐');
    expect(fixTerms('pulse', '旋细')).toBe('弦细');
    expect(fixTerms('objective', '肩关节内旋受限')).toBe('肩关节内旋受限');
    expect(fixTerms('treatment', '肩颈推拿')).toBe('肩颈推拿');
  });
});

describe('safety', () => {
  it('keeps only codes that were said', () => {
    expect(spokenCodes('M54.2, M54.50', '诊断码 m 54.2')).toBe('M54.2');
    expect(spokenCodes('97810', '针灸二十分钟')).toBe('');
    expect(cleanDraft({ icd10: 'M54.2', cpt: '97810', followUpDays: 900, tongue: ' ' }, '颈痛')).toEqual({});
  });
  it('never drops what is already in the note', () => {
    expect(mergeText('tongue', '淡红', '苔薄白')).toBe('淡红; 苔薄白');
    expect(mergeText('plan', '热敷', '避免久坐')).toBe('热敷\n避免久坐');
    expect(mergeText('plan', '热敷，避免久坐', '热敷')).toBe('热敷，避免久坐');
    expect(changes({ ...EMPTY_NOTE, plan: '热敷', followUpDays: 7 }, { plan: '热敷', followUpDays: 7 })).toEqual({});
  });
  it('reads intervals and rejects unclear ones', () => {
    expect([toDays('两周后'), toDays('十天'), toDays('二十一天'), toDays('一个月'), toDays('3 weeks'), toDays('再看'), toDays('0天')]).toEqual([14, 10, 21, 28, 21, null, null]);
  });
});
