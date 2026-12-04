/**
 * Inner SVG markup for the illustrations. All strings are static constants, no user input is ever interpolated.
 * Swap any of these for real photography when it exists (see docs/HANDOFF_CHECKLIST.md).
 */
type LeafSpec = [number, number, number, number, string];
const leaves = (list: LeafSpec[]) => list.map((l) => `<use href="#lf" transform="translate(${l[0]} ${l[1]}) rotate(${l[2]}) scale(${l[3]})" fill="${l[4]}"/>`).join('');

export const SPRITE = '<defs><path id="lf" d="M0 0C12-14 14-44 0-70C-14-44-12-14 0 0Z"/></defs>';

const MER = 'M-10 520C70 440 130 560 230 478S370 340 540 392';
const plantA: LeafSpec[] = [[66,610,-62,1.15,'#4F7A5E'],[68,598,58,1.1,'#6E9A7B'],[70,560,-52,1.2,'#5B8868'],[74,548,60,1.15,'#86AD8F'],[82,508,-44,1.1,'#4F7A5E'],[88,496,52,1.05,'#6E9A7B'],[98,462,-30,0.95,'#5B8868'],[104,450,40,0.9,'#86AD8F'],[112,422,4,0.85,'#4F7A5E']];
const plantB: LeafSpec[] = [[456,612,-58,1.1,'#5B8868'],[455,600,60,1.05,'#4F7A5E'],[452,566,-54,1.15,'#86AD8F'],[448,552,58,1.1,'#6E9A7B'],[436,516,-46,1,'#4F7A5E'],[430,503,50,1,'#5B8868'],[418,484,-30,0.9,'#86AD8F'],[410,474,36,0.85,'#6E9A7B'],[402,468,-6,0.8,'#4F7A5E']];

export const heroInner =
  `<defs><clipPath id="ha-clip"><path d="M30 640V270a230 230 0 0 1 460 0V640Z"/></clipPath>
<linearGradient id="ha-sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#F6DFC6"/><stop offset=".55" stop-color="#FBEEDD"/><stop offset="1" stop-color="#EAF0E6"/></linearGradient>
<radialGradient id="ha-halo"><stop offset="0" stop-color="#FFE7C2" stop-opacity=".95"/><stop offset="1" stop-color="#FFE7C2" stop-opacity="0"/></radialGradient>
<mask id="ha-mask" maskUnits="userSpaceOnUse" x="0" y="0" width="520" height="640"><path class="draw" pathLength="1" stroke-dasharray="1" stroke-dashoffset="0" d="${MER}" fill="none" stroke="#fff" stroke-width="16" stroke-linecap="round"/></mask></defs>
<path d="M14 640V270a246 246 0 0 1 492 0V640" fill="none" stroke="#8FB398" stroke-width="2" opacity=".75"/>
<g clip-path="url(#ha-clip)"><rect width="520" height="640" fill="url(#ha-sky)"/>
<g class="sun"><circle cx="332" cy="252" r="150" fill="url(#ha-halo)"/><circle cx="332" cy="252" r="52" fill="#F7D3A6"/></g>
<path d="M0 430C90 392 190 428 290 398C380 372 450 396 520 380V640H0Z" fill="#DCE8D6"/>
<path d="M0 480C110 438 220 492 330 452C410 424 470 444 520 432V640H0Z" fill="#C6D9C0"/>
<path d="M0 540C120 500 230 548 340 514C420 490 480 506 520 498V640H0Z" fill="#AECAAC"/>
<path d="${MER}" fill="none" stroke="#3C6049" stroke-width="3" stroke-linecap="round" stroke-dasharray="1 9" mask="url(#ha-mask)"/>
<g class="nodes" fill="#F2B27A" stroke="#FAF9F6" stroke-width="2.5"><circle cx="102" cy="500" r="7"/><circle cx="230" cy="478" r="7"/><circle cx="359" cy="385" r="7"/><circle cx="472" cy="376" r="7"/></g>
<g fill="none" stroke="#3F6650" stroke-width="3" stroke-linecap="round"><path d="M70 650C62 570 80 500 112 420"/><path d="M452 650C458 588 432 530 402 468"/></g>
${leaves(plantA)}${leaves(plantB)}
<g fill="#fff" opacity=".8"><circle cx="150" cy="170" r="3"/><circle cx="210" cy="118" r="2"/><circle cx="410" cy="150" r="2.5"/><circle cx="120" cy="262" r="2"/><circle cx="392" cy="306" r="2"/></g></g>`;

function flower(x: number, y: number, s: number, petal: string) {
  let p = '';
  for (let a = 0; a < 360; a += 72) p += `<ellipse cx="0" cy="-12" rx="7" ry="12" transform="rotate(${a})" fill="${petal}"/>`;
  return `<g transform="translate(${x} ${y}) scale(${s})">${p}<circle r="5" fill="#F7D3A6"/></g>`;
}

export function portraitInner(kind: 'eason' | 'maggie', zh: boolean) {
  const eason = kind === 'eason';
  const top = eason ? '#E2ECDC' : '#FBEADF', bot = eason ? '#C9DCC5' : '#F1D0BA';
  const lv: LeafSpec[] = eason
    ? [[40,430,-40,1.5,'#4F7A5E'],[52,430,20,1.7,'#6E9A7B'],[66,430,-10,1.3,'#86AD8F'],[300,430,34,1.5,'#5B8868'],[286,430,-26,1.7,'#4F7A5E'],[274,430,12,1.2,'#86AD8F']]
    : [[36,430,-36,1.4,'#6E9A7B'],[50,430,24,1.6,'#4F7A5E'],[304,430,30,1.4,'#86AD8F'],[290,430,-20,1.6,'#5B8868']];
  const bloom = eason ? '' : flower(262, 96, 1.6, '#F4B9A0') + flower(86, 138, 1.1, '#F7C9B3') + flower(298, 176, 0.9, '#F4B9A0') + flower(60, 330, 1.2, '#F4B9A0');
  return `<defs><linearGradient id="pg-${kind}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${top}"/><stop offset="1" stop-color="${bot}"/></linearGradient></defs>
<rect width="340" height="425" fill="url(#pg-${kind})"/><circle cx="${eason ? 250 : 92}" cy="96" r="44" fill="#FFF3DC" opacity=".85"/>${bloom}${leaves(lv)}
<text x="170" y="262" text-anchor="middle" font-family="${zh ? "'Noto Serif SC',serif" : "'Young Serif',Georgia,serif"}" font-size="104" fill="#3C6049" opacity=".88">${eason ? 'EW' : 'MK'}</text>`;
}

export const campInner =
  `<defs><clipPath id="ca-clip"><path d="M20 520V210a190 190 0 0 1 380 0V520Z"/></clipPath>
<linearGradient id="ca-sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FFF8EF"/><stop offset="1" stop-color="#F3E7D8"/></linearGradient>
<radialGradient id="ca-halo"><stop offset="0" stop-color="#FFFDF7" stop-opacity=".95"/><stop offset="1" stop-color="#FFFDF7" stop-opacity="0"/></radialGradient></defs>
<path d="M6 520V210a204 204 0 0 1 408 0V520" fill="none" stroke="#8FB398" stroke-width="2" opacity=".75"/>
<g clip-path="url(#ca-clip)"><rect width="420" height="520" fill="url(#ca-sky)"/>
<circle cx="268" cy="150" r="92" fill="url(#ca-halo)"/><circle cx="268" cy="150" r="34" fill="#FFFDF7"/>
<path d="M0 330L90 238L160 312L240 214L330 318L420 252V520H0Z" fill="#D3E2E2"/><rect x="0" y="318" width="420" height="26" rx="13" fill="#fff" opacity=".55"/>
<path d="M0 394L70 316L150 380L226 300L316 386L420 322V520H0Z" fill="#BFD3CF"/><rect x="40" y="388" width="340" height="22" rx="11" fill="#fff" opacity=".5"/>
<path d="M0 452C90 420 180 460 280 432C340 416 390 428 420 420V520H0Z" fill="#A7C3B4"/>
<rect x="114" y="428" width="9" height="76" rx="3" fill="#6B5A47"/>
<g fill="#3C6049" stroke="#3C6049" stroke-width="7" stroke-linejoin="round"><path d="M118 292L88 360H148z"/><path d="M118 328L80 404H156z"/><path d="M118 368L70 448H166z"/></g>
<g fill="#4F7A5E" opacity=".9"><circle cx="330" cy="470" r="6"/><circle cx="352" cy="480" r="4"/><circle cx="306" cy="484" r="4"/></g></g>`;

const sprout = (x: number, y: number, s: number, c: string) => leaves([[x, y, -26, s, c], [x, y, 0, s * 1.15, c], [x, y, 26, s, c]]);
export const wellnessInner =
  `<defs><clipPath id="wa-clip"><path d="M20 520V210a190 190 0 0 1 380 0V520Z"/></clipPath>
<linearGradient id="wa-sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FBE6D8"/><stop offset="1" stop-color="#FFF8EF"/></linearGradient>
<radialGradient id="wa-halo"><stop offset="0" stop-color="#FFE7C2" stop-opacity=".95"/><stop offset="1" stop-color="#FFE7C2" stop-opacity="0"/></radialGradient></defs>
<path d="M6 520V210a204 204 0 0 1 408 0V520" fill="none" stroke="#8FB398" stroke-width="2" opacity=".75"/>
<g clip-path="url(#wa-clip)"><rect width="420" height="520" fill="url(#wa-sky)"/>
<circle cx="150" cy="170" r="100" fill="url(#wa-halo)"/><circle cx="150" cy="170" r="44" fill="#F7D3A6"/>
<path d="M0 330C100 290 200 340 300 310C360 292 400 306 420 300V520H0Z" fill="#DCE8D6"/>
<path d="M0 392C110 352 230 402 330 372C380 357 405 364 420 362V520H0Z" fill="#C6D9C0"/>
${sprout(70,410,0.55,'#6E9A7B')}${sprout(125,396,0.6,'#86AD8F')}${sprout(185,408,0.55,'#5B8868')}${sprout(270,394,0.6,'#6E9A7B')}${sprout(335,384,0.55,'#86AD8F')}${sprout(380,390,0.5,'#5B8868')}
<path d="M0 462C90 434 180 470 280 444C340 428 390 440 420 432V520H0Z" fill="#A7C3B4"/>
<g fill="none" stroke="#C3D5BF" stroke-width="5" stroke-linecap="round"><path d="M185 392C173 366 199 356 188 330"/><path d="M212 388C200 360 227 348 216 318"/><path d="M240 392C231 368 252 358 245 336"/></g>
<ellipse cx="210" cy="428" rx="86" ry="15" fill="#FAF9F6" stroke="#3C6049" stroke-width="2.5"/>
<path d="M124 428H296C296 478 258 508 210 508C162 508 124 478 124 428Z" fill="#FAF9F6" stroke="#3C6049" stroke-width="2.5"/>
<ellipse cx="210" cy="428" rx="74" ry="11" fill="#F2C48F"/><g fill="#6E9A7B"><circle cx="190" cy="428" r="3"/><circle cx="224" cy="430" r="3"/><circle cx="208" cy="425" r="2.5"/></g></g>`;

export const mapInner =
  `<rect width="500" height="400" fill="#F3EDE2"/>
<rect x="-20" y="240" width="210" height="140" rx="44" fill="#D5E4D0"/><rect x="320" y="24" width="170" height="104" rx="38" fill="#D5E4D0"/>
<g fill="#EADFCC"><rect x="132" y="146" width="100" height="84" rx="14"/><rect x="132" y="318" width="100" height="70" rx="14"/><rect x="292" y="146" width="92" height="80" rx="14"/><rect x="420" y="146" width="90" height="140" rx="14"/><rect x="292" y="318" width="92" height="70" rx="14"/></g>
<g stroke="#fff" stroke-width="16" stroke-linecap="round" fill="none"><path d="M-10 120H510"/><path d="M-10 290H510"/><path d="M110 -10V410"/><path d="M400 -10V410"/><path d="M-10 396L510 36" stroke-width="12"/></g>
<g stroke="#fff" stroke-width="7" stroke-linecap="round" fill="none"><path d="M260 -10V120"/><path d="M260 290V410"/><path d="M-10 210H110"/></g>
<circle cx="262" cy="206" r="40" fill="#F6D9B8" opacity=".75"/><path d="M262 262C262 262 292 238 292 212a30 30 0 0 0-60 0c0 26 30 50 30 50z" fill="#4F7A5E"/>
<path d="M252 218c0-13 8-19 21-19 0 13-6 21-15 21-3 0-6-1-6-2z" fill="#FAF9F6"/>`;

const ink = 'stroke="#3C6049" stroke-width="2.5" stroke-linejoin="round"';
const PRODUCT: Record<string, string> = {
  tin: `<path d="M68 114V236a52 14 0 0 0 104 0V114z" fill="#FAF9F6" ${ink}/><rect x="68" y="152" width="104" height="48" fill="#4F7A5E"/><ellipse cx="120" cy="114" rx="52" ry="14" fill="#fff" ${ink}/><path d="M90 177c9-15 20-15 30 0s21 15 30 0" stroke="#FAF9F6" stroke-width="3.5" fill="none" stroke-linecap="round"/>`,
  box: `<rect x="62" y="116" width="116" height="126" rx="12" fill="#FAF9F6" ${ink}/><rect x="62" y="116" width="116" height="28" rx="12" fill="#6E9A7B" ${ink}/><path d="M128 170a24 24 0 1 0 0 44a19 19 0 1 1 0-44z" fill="#3C6049"/><circle cx="148" cy="176" r="2.5" fill="#F2B27A"/><circle cx="156" cy="190" r="2" fill="#F2B27A"/>`,
  jar: `<rect x="72" y="98" width="96" height="24" rx="7" fill="#3C6049"/><path d="M78 122h84l8 22v78a24 24 0 0 1-24 24H94a24 24 0 0 1-24-24v-78z" fill="#C9894A" fill-opacity=".92" ${ink}/><g fill="#F6D9B8" stroke="#8A5A28" stroke-width="1.6"><circle cx="98" cy="196" r="12"/><circle cx="124" cy="206" r="12"/><circle cx="148" cy="192" r="12"/><circle cx="112" cy="172" r="12"/><circle cx="138" cy="166" r="12"/></g>`,
  pack: `<path d="M66 112h108l9 140H57z" fill="#D9C2A0" stroke="#7A6446" stroke-width="2.5" stroke-linejoin="round"/><path d="M62 122h116" stroke="#7A6446" stroke-width="2" stroke-dasharray="4 4"/><rect x="86" y="152" width="68" height="66" rx="10" fill="#FAF9F6" fill-opacity=".9"/><g fill="#F2B27A"><circle cx="106" cy="196" r="6"/><circle cx="130" cy="202" r="6"/></g><g fill="#86AD8F"><ellipse cx="116" cy="174" rx="14" ry="6" transform="rotate(-20 116 174)"/><ellipse cx="138" cy="184" rx="12" ry="5" transform="rotate(25 138 184)"/></g>`,
  device: `<rect x="58" y="124" width="124" height="108" rx="30" fill="#FAF9F6" ${ink}/><circle cx="120" cy="178" r="32" fill="#F6D9B8" ${ink}/><circle cx="120" cy="178" r="13" fill="#F2B27A"/><g fill="none" stroke="#F2B27A" stroke-width="3.5" stroke-linecap="round"><path d="M96 104c8-8 8-16 0-24"/><path d="M120 104c8-8 8-16 0-24"/><path d="M144 104c8-8 8-16 0-24"/></g>`,
  stone: `<g transform="rotate(-14 120 180)"><path d="M52 180C66 124 156 114 196 170C158 226 70 236 52 180z" fill="#4A3532" ${ink}/><ellipse cx="116" cy="154" rx="40" ry="9" fill="#7A5650" opacity=".7" transform="rotate(-8 116 154)"/><circle cx="76" cy="182" r="5" fill="#FAF9F6" opacity=".85"/></g>`,
  comb: `${[0,1,2,3,4,5,6].map((i) => `<rect x="${72 + i * 16}" y="166" width="10" height="78" rx="5" fill="#B07C52" stroke="#6B4A2F" stroke-width="2"/>`).join('')}<rect x="62" y="114" width="116" height="62" rx="26" fill="#B07C52" stroke="#6B4A2F" stroke-width="2.5"/><path d="M82 138c14-8 26 8 40 0s26 8 40 0" stroke="#8A5E38" stroke-width="3" fill="none" stroke-linecap="round"/>`,
  pouch: `<path d="M72 118h96l7 122a9 9 0 0 1-9 9H74a9 9 0 0 1-9-9z" fill="#FAF9F6" ${ink}/><rect x="72" y="118" width="96" height="16" fill="#6E9A7B" ${ink}/><use href="#lf" transform="translate(120 224) rotate(-20) scale(1.5)" fill="#4F7A5E"/><use href="#lf" transform="translate(120 224) rotate(30) scale(1.2)" fill="#86AD8F"/>`,
  roller: `<rect x="94" y="152" width="52" height="94" rx="15" fill="#C9894A" fill-opacity=".95" ${ink}/><rect x="102" y="116" width="36" height="40" rx="7" fill="#3C6049"/><circle cx="120" cy="104" r="17" fill="#E8EFE6" ${ink}/><rect x="102" y="184" width="36" height="38" rx="6" fill="#FAF9F6"/><path d="M110 204h20" stroke="#3C6049" stroke-width="2.5" stroke-linecap="round"/>`,
  balm: `<path d="M48 196v34a72 19 0 0 0 144 0v-34z" fill="#D8D3C5" ${ink}/><ellipse cx="120" cy="196" rx="72" ry="19" fill="#E6E1D4" ${ink}/><ellipse cx="120" cy="196" rx="55" ry="13" fill="#8E2F2A"/><ellipse cx="108" cy="192" rx="18" ry="4" fill="#B5504A" opacity=".7"/>`,
  sachet: `<path d="M84 122h72l16 116a9 9 0 0 1-9 10H77a9 9 0 0 1-9-10z" fill="#A5555B" ${ink}/><g fill="#F2C48F"><circle cx="100" cy="164" r="4"/><circle cx="120" cy="180" r="4"/><circle cx="140" cy="164" r="4"/><circle cx="100" cy="204" r="4"/><circle cx="140" cy="204" r="4"/><circle cx="120" cy="222" r="4"/></g><path d="M84 122c8-20 64-20 72 0" fill="none" stroke="#F2C48F" stroke-width="3.5"/><path d="M120 248v18" stroke="#F2C48F" stroke-width="3"/><rect x="114" y="262" width="12" height="16" rx="3" fill="#F2C48F"/>`,
  robe: `<path d="M76 114l44-16 44 16 32 32-24 24-14-12v90H82v-90l-14 12-24-24z" fill="#E9E0CE" stroke="#8A7C60" stroke-width="2.5" stroke-linejoin="round"/><path d="M102 100l18 26 18-26" fill="none" stroke="#8A7C60" stroke-width="2.5"/><path d="M120 126v114" stroke="#8A7C60" stroke-width="2" stroke-dasharray="3 5"/>`,
  kettle: `<path d="M80 112h80l12 122a11 11 0 0 1-11 12H79a11 11 0 0 1-11-12z" fill="#E3EEF0" fill-opacity=".9" ${ink}/><path d="M74 192h92l4 42a11 11 0 0 1-11 12H81a11 11 0 0 1-11-12z" fill="#9CC7CC" opacity=".55"/><rect x="74" y="96" width="92" height="18" rx="9" fill="#3C6049"/><path d="M172 134c36 0 36 74 0 74" fill="none" stroke="#3C6049" stroke-width="8" stroke-linecap="round"/><rect x="66" y="246" width="108" height="13" rx="6" fill="#3C6049"/>`,
  journal: `<rect x="68" y="96" width="104" height="150" rx="9" fill="#4F7A5E" ${ink}/><rect x="68" y="96" width="14" height="150" rx="5" fill="#3C6049"/><rect x="94" y="124" width="62" height="48" rx="5" fill="#FAF9F6" fill-opacity=".92"/><circle cx="125" cy="148" r="10" fill="#F2B27A"/><path d="M152 244v30l8-8 8 8v-30z" fill="#F2B27A"/>`,
};
export const productInner = (kind: string) => `<ellipse cx="120" cy="258" rx="68" ry="9" fill="#2B3A2F" opacity=".1"/>${PRODUCT[kind] ?? ''}`;
