/** Stand-in used until an API key is set: picks a prepared answer by keyword. It does not understand questions. */
export type DemoTopic = 'urgent' | 'insurance' | 'learn' | 'events' | 'shop' | 'doctors' | 'price' | 'book' | 'visit' | 'unknown';

const TOPICS: [DemoTopic, RegExp][] = [
  ['urgent', /chest pain|can.?t breathe|suicid|stroke|emergency|胸痛|呼吸困[难難]|自[杀殺]|中[风風]|急救|dolor de pecho|no puedo respirar|emergencia/i],
  ['insurance', /insur|superbill|\bhsa\b|\bfsa\b|保[险險]|理[赔賠]|seguro|reembolso/i],
  ['events', /camp|workshop|\btour|retreat|七日[营營]|工作坊|旅程|旅行|活[动動]|campamento|taller|viaje/i],
  ['learn', /course|lesson|video|learn|[课課]|[视視][频頻]|影片|curso|lecci|aprender/i],
  ['shop', /shop|product|\btea|\bship|商城|商品|茶|[产產]品|[购購][买買]|寄送|tienda|producto|envío/i],
  ['doctors', /doctor|practitioner|acupuncturist|eason|maggie|[医醫][师師生]|profesional|acupuntor/i],
  ['price', /price|cost|how much|\bfee|多少[钱錢]|[价價][格钱錢]|[费費]用|收[费費]|precio|cu[aá]nto|costo/i],
  ['book', /book|appointment|cancel|schedule|[预預][约約]|[挂掛][号號]|看[诊診]|\bcita|reserv/i],
  ['visit', /where|address|hour|open|phone|park|地址|哪[里裡]|[营營][业業]|[时時][间間]|[电電][话話]|d[oó]nde|direcci|horario|tel[eé]fono/i],
];
export const demoTopic = (q: string): DemoTopic => TOPICS.find(([, re]) => re.test(q))?.[0] ?? 'unknown';
