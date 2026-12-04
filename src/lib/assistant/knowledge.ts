import 'server-only';
import { BOOKING, CAMP, SHOP, SITE, TOURS_CFG, WORKSHOP_SESSIONS } from '@/config/site';
import { getCourses, getPurchasables, getServices, getShop, getTours, getWorkshops } from '@/content';
import homeEn from '@/i18n/messages/en/home.json';
import docsEn from '@/i18n/messages/en/docsPage.json';
import { fmtTime, money } from '@/lib/format';
import type { Lang } from '@/i18n/config';

/**
 * The only facts the assistant may state. Built from the same files that render the site, so prices, hours and
 * policies cannot drift from the pages. Back-office fields (cost, supplier) are never read here, and the
 * clinic-exclusive category (SKU 501, 502) is left out on purpose: those items are not sold or priced online.
 * Written in English; the model answers in the visitor's language.
 */
const cache = new Map<Lang, Promise<string>>();

export function getKnowledge(lang: Lang): Promise<string> {
  let p = cache.get(lang);
  if (!p) { p = build(lang); cache.set(lang, p); }
  return p;
}

async function build(lang: Lang): Promise<string> {
  const L = `/${lang}`;
  const [services, purchasables, shop, courses, workshops, tours] = await Promise.all([getServices(), getPurchasables(), getShop(), getCourses(), getWorkshops(), getTours()]);
  const out: string[] = [];
  const add = (...lines: string[]) => out.push(...lines);

  add('# CLINIC',
    `Name: ${SITE.name} (Chinese name 神针堂). Address: ${SITE.street}, ${SITE.cityLine}. Phone: ${SITE.phone}.`,
    `Hours: Monday to Sunday ${fmtTime(BOOKING.open, 'en')} to ${fmtTime(BOOKING.close, 'en')}, by appointment only. The clinic is closed for appointments ${fmtTime(BOOKING.breakStart, 'en')} to ${fmtTime(BOOKING.breakEnd, 'en')}.`,
    `Email: ${SITE.email ?? 'not published yet. Use the contact form instead'}. Contact page: ${L}/contact`,
    'Approach: classical Chinese medicine (Wang Ju-Yi Applied Channel Theory, chronotherapy / Zi-Wu Liu-Zhu, Tung\'s Acupuncture) combined with myofascial biomechanics, AI robotic moxibustion and herbal hydrotherapy.',
    '');

  add('# PRACTITIONERS (both California-licensed acupuncturists, L.Ac.)',
    `- ${docsEn.eason.name}, ${docsEn.eason.role}. Focus: ${docsEn.eason.focus}. Areas: ${docsEn.eason.spec.join('; ')}. Profile: ${L}/doctors/eason-wan`,
    `- ${docsEn.maggie.name}, ${docsEn.maggie.role}. Focus: ${docsEn.maggie.focus}. Areas: ${docsEn.maggie.spec.join('; ')}. Profile: ${L}/doctors/maggie-koo`,
    `All practitioners: ${L}/doctors`,
    '');

  add('# SERVICES AND PRICES (USD, per visit)', `Full list: ${L}/services. Book online: ${L}/book (query ?service=<id>&doctor=eason|maggie is supported).`);
  for (const s of [...services.main, ...services.standalone]) add(`- ${s.name.en} [id ${s.id}]: ${money(s.price)}, ${s.min} min. ${s.desc.en}`);
  add('Add-ons (booked with a visit):');
  for (const a of services.addons) add(`- ${a.name.en}: ${money(a.price)}${a.min ? `, +${a.min} min` : ''}${('perArea' in a && a.perArea) ? ' per area' : ''}`);
  add('Packages (prepaid visits):');
  for (const key of ['p5', 'p10']) { const p = purchasables[key]; if (p) add(`- ${p.name.en}: ${money(p.price)}. ${p.note?.en ?? ''}`); }
  add('Remote plans (not visits):');
  for (const key of ['fm30', 'fm180', 'mv30', 'mv180']) { const p = purchasables[key]; if (p) add(`- ${p.name.en}: ${money(p.price)}`); }
  add('Availability of remote plans by state or country is confirmed at checkout. Do not promise it.', '');

  add('# BOOKING AND POLICIES',
    `Booking is online at ${L}/book: choose a service and practitioner (or "first available"), pick a time, enter contact details, accept the cancellation policy. The assistant CANNOT book, cancel, reschedule or check open times.`,
    `Rules: times are every ${BOOKING.granularity} minutes, earliest start is ${BOOKING.leadMinutes / 60} hours from now, bookable up to ${BOOKING.horizonDays} days ahead. Clinic time zone is Pacific (America/Los_Angeles).`,
    `Cancellation: ${homeEn.faq.items.find((i) => i.q.includes('cancellation'))?.a ?? 'at least 24 hours notice'}`,
    'Payment on booking: card on file, or a Zelle deposit (a Zelle hold is released automatically after 24 hours if not received).',
    '');

  add('# FIRST VISIT AND COMMON QUESTIONS (approved website answers)');
  for (const i of homeEn.faq.items) add(`Q: ${i.q}`, `A: ${i.a}`);
  add('');

  add('# INSURANCE',
    'No insurance company is shown as contracted with the clinic. Never say the clinic is in-network, accepts or is covered by any named insurer, or that a plan or Medicare will pay.',
    `What is true: after every visit the clinic provides an itemized superbill the patient can submit to their insurer for possible reimbursement; HSA/FSA receipts are available; coverage varies by plan. Visitors can ask the billing team to review their benefits (answer within 24 business hours) at ${L}/insurance. Do not collect insurance details in chat.`,
    '');

  add('# SHOP (ships within the U.S.)', `Store: ${L}/shop. Categories: Herbal nutrition ${L}/shop/herbal-nutrition, Meridian therapy tools ${L}/shop/meridian-tools, Botanical living ${L}/shop/botanical-living, Cultural living ${L}/shop/cultural-living.`);
  const slug = new Map(shop.categories.map((c) => [c.id, c.slug]));
  for (const p of shop.products) {
    if ((p.cat as number) === 5) continue; // defensive: clinic-exclusive items must never be listed
    add(`- ${p.name.en}: ${money(p.price)} (${L}/shop/p/${p.slug}, category ${slug.get(p.cat)})`);
  }
  add(`Shipping: ${SHOP.shippingUsd === null ? 'calculated at payment (not fixed yet)' : money(SHOP.shippingUsd)}. Subscriptions save ${SHOP.subscriptionDiscountPct}% and renew automatically; they can be cancelled in the account.`,
    `The "Clinic exclusive" category (${L}/shop/clinic-exclusive) is prepared by the practitioner after a visit. It is not sold online and has no online prices or ingredient lists. Do not describe its contents.`,
    'Herbal and food products are not intended to diagnose, treat, cure or prevent any disease. Do not suggest a product for a health condition.',
    '');

  add('# LEARN', `Blog ${L}/blog, videos ${L}/videos, courses ${L}/courses. The first lesson of every course is free.`);
  for (const c of courses) add(`- Course: ${c.title.en}: launch price ${money(c.launch)} (${L}/courses/${c.slug})`);
  const bundle = purchasables.bundle; if (bundle) add(`- ${bundle.name.en} bundle: launch price ${money(bundle.price)}`);
  add('Course prices are "launch prices"; do not state an end date or a later price.', '');

  add('# EXPERIENCES');
  add(`Workshops ${L}/workshops: ` + workshops.map((w) => `${w.name.en} (${money(w.price)}, ${w.min} min)`).join('; ') + '.',
    WORKSHOP_SESSIONS.length ? `Upcoming sessions are listed on the workshops page.` : 'No dated sessions are scheduled yet. Visitors can join the notify list on the workshops page.');
  add(`7-day TCM and Daoist culture immersion camp ${L}/camp: first cohort in the Los Angeles area, limited to 10 to 12 guests, all-inclusive (lodging, meals, materials). ${CAMP.dates ? `Dates: ${CAMP.dates}.` : 'Dates are not announced yet.'} ${CAMP.priceUsd ? `Price: ${money(CAMP.priceUsd)}.` : 'Price is not announced yet.'} Visitors can join the presale list. It is a cultural experience, not a medical service.`);
  add(`Tours ${L}/tours: ` + tours.map((t) => `${t.name.en} (${t.days} days / ${t.nights} nights)`).join('; ') + `. Application only; ${TOURS_CFG.taiwan.priceUsd || TOURS_CFG.china.priceUsd ? '' : 'prices and dates are not set yet. '}Do not quote tour prices or dates.`, '');

  add('# SITE PAGES THE ASSISTANT MAY LINK TO',
    `${L}  ${L}/clinic  ${L}/doctors  ${L}/services  ${L}/book  ${L}/insurance  ${L}/shop  ${L}/blog  ${L}/videos  ${L}/courses  ${L}/workshops  ${L}/camp  ${L}/tours  ${L}/contact  ${L}/privacy  ${L}/npp  ${L}/refund`);
  return out.join('\n');
}
