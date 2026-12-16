# Handoff checklist

Start here when planning. Three lists: decisions the owner still has to make, engineering work, and compliance notes. A last section lists what the prototype changed from the original materials and the limits of the current code.

## 1. Decisions still open (owner)

Edit the value in the file shown; pages update with no other change. Anything left `null` renders as "To be announced".

| Decision | Where | Today |
| --- | --- | --- |
| Camp: dates, price, deposit | `CAMP` in `src/config/site.ts` | not set (page says "To be announced"; setting a deposit adds a "Pay the deposit" button after applying) |
| Camp: minimum group size and refund rule | camp FAQ and "how it works" text in `messages/*/camp.json` | text says "full refund if the minimum is not reached", no number |
| Camp: venue and lodging | `camp.facts.whereV` in messages | "Los Angeles area, venue announced with the dates" |
| Camp: which version `/camp` shows first | `src/app/[lang]/camp/page.tsx` | culture (A). The wellness version (B) is at `/camp/wellness` |
| Camp: the day-by-day schedule | `camp.days` in messages | **A draft:** the source gave morning, afternoon and evening themes but not which day each belongs to. Please confirm or reorder |
| Courses: launch price end date, regular price of the bundle | `COURSES_CFG` | no end date; bundle launch $599, regular price not set (must be below $1,034) |
| Shop: shipping fees and fulfillment method | `SHOP.shippingUsd`, checkout text | not set ("Calculated at payment") |
| Shop: subscription discount | `SHOP.subscriptionDiscountPct` | 10 (blueprint range 10 to 15) |
| Workshops: first dates, venue, capacity | `WORKSHOP_SESSIONS` | none (notify list only) |
| Tours: price, deposit, dates, operator | `TOURS_CFG` | not set. The draft numbers in the blueprint (about $4,300 and $6,000) are **not** on the site |
| Zelle: deposit amount and where to send | booking copy, back office | amount not shown; instructions come by email after booking |
| Remote plans: renewal period and price | `buy.renewLine` + `purchasables.json` | shows "same period, same price"; **not confirmed** |
| Remote plans: where they can be sold (states, countries) | checkout rule, copy `svc.plans.avail` | text says availability is confirmed at checkout; no restriction built |
| Front-desk phone and email | `SITE` in `src/config/site.ts` | clinic phone shown; email empty (blueprint: the Gmail address is personal; use a domain mailbox) |
| Practitioner license numbers | doctor profile pages | not shown; ask the Acupuncture Board / counsel what must be displayed |
| Article dates and authors | `blog.json` | no dates shown; author fixed to Eason Wan for the seven notes |

### Things that do not exist yet

Logo (a placeholder mark is used), domain and business email, product photography, practitioner portraits (illustrated monograms are used), video content, Stripe account, NPI numbers, Google Business Profile.

## 2. Engineering work

Roughly in dependency order. Everything marked **Mock** works today with fake data.

1. **Project setup:** repository, hosting, CI (typecheck, tests, build), environments, secrets, domain and HTTPS.
2. **Accounts:** sign-in by email code, Google and Apple; one user for patient, shopper, learner and event guest. **Mock** (dialog only).
3. **PHI service and BAA:** stand up the separate protected service; replace `src/app/api/phi/*`; encrypted storage; audit log; signed-URL upload for card photos. **Mock**.
4. **Availability and booking:** Google Calendar free/busy sync, appointments table, double-booking check (rules already in `src/lib/scheduling/slots.ts`), Zelle 24-hour hold release job, booking emails and SMS reminders. **Mock** (fake schedule, in-memory bookings).
5. **Stripe:** Checkout for shop and courses, Billing for subscriptions, SetupIntent for cards on file, Tax, webhook with idempotent handlers, entitlements for courses and plans. Replace `localStorage` ownership in `src/stores/learn.ts`. **Mock**.
6. **Shop operations:** inventory, shipping rates and labels (Shippo or EasyPost), orders, refunds, subscription management in the account (pause, cancel, skip). Subscription disclosures at checkout are already in place.
7. **Events:** one registration system for workshops, the camp and tours: sessions, seats, waitlist, applications and approval, deposits and balance, e-waiver, health and diet questionnaire, QR tickets, pre-trip emails. **Mock** (forms only).
8. **Video and learning:** signed, watermarked streaming is built (`docs/ARCHITECTURE.md`, Video); still needed: a streaming host (with DRM if wanted), caption tracks (English narration, Chinese and Spanish captions), lesson handouts (PDF, three languages), server-side progress, certificate PDF with a number and verification link. Video files themselves are missing.
9. **Back office:** modules listed in blueprint §9.3 (calendar, charts and billing, insurance queue with payer configuration, orders and inventory, content, events, users, reports).
10. **Scribe desk:** workflow and screens are built at `/[lang]/staff`. Needs real staff accounts, the PHI service for storage, and links to real appointments. **Mock**. Have counsel confirm scribe consent wording and note-signing rules.
11. **Chart and billing system (phase 1):** see `BACKEND_CONTRACT.md` for the agreed scope and the phase 2 list.
12. **Hardening:** rate limiting and CAPTCHA on public POST routes, CSP, error monitoring, backups, dependency audit.
13. **Quality:** self-host fonts (`next/font`), real images with `next/image`, Lighthouse and WCAG 2.1 AA audit (keyboard, screen reader, contrast), Playwright smoke tests, ESLint and Prettier to your conventions (not configured in this repo).
14. **SEO:** structured data (`MedicalBusiness`/`LocalBusiness`, `Product`, `Course`, `Event`, `Article`, `FAQPage`), Google Business Profile kept identical to the site's name, address, phone; local keywords.

## 3. Compliance notes

Not legal advice. Have a California attorney who knows healthcare and e-commerce review these before launch.

| Area | What the site does now | Still needed |
| --- | --- | --- |
| HIPAA and California CMIA | PHI routes isolated under `/api/phi/*`; no pixels on those pages | BAA-covered services, encryption, audit log, staff training, risk assessment |
| Insurance network claims | **No payer is shown as contracted.** Home, FAQ and insurance page say "superbill for possible reimbursement". The "Medicare covers chronic low-back acupuncture" sentence from the source was removed pending billing review | Show a payer only when its contract is `effective` in `payers.json` |
| Medical advertising and titles | Outcome promises removed (for example "completely reverse"). "DAOM Candidate" title kept as supplied | Confirm rules on titles, license number display and testimonials with the Acupuncture Board |
| FDA / FTC product wording | Ingestibles: structure/function wording and DSHEA disclaimer. SKU 301 and 302 reworded as aromatic/cosmetic. Device and foot-soak claims softened | Label and copy review per SKU; may need OTC drug or device treatment if claims return |
| SKU 501 / 502 | Not sold online, not listed with prices or ingredients. Shop page explains they are prepared after a visit | Compliance decision on 501 (contains herbs of concern); dispensing rules for 502 |
| Prop 65, heavy metals | Nothing yet | Certificates of analysis and heavy-metal tests from each manufacturer; applicability check |
| "Original price" strikethroughs | None used. Courses say "launch price, then regular price" | The regular price must really return on the stated date |
| Auto-renewal | Disclosure and consent checkbox on plans and subscription items | Server-side consent record, one-click cancel, renewal reminders |
| Selling travel | Tours are applications only; no payment | Whether California Seller of Travel registration is required, or use a licensed travel partner; deposits in trust; travel insurance advice |
| Events and the camp | Waiver and health questionnaire planned; camp page states it is not medical care | E-waiver text, liability insurance, venue approval |
| Remote services across states | Availability line on plans | Legal check per state and country; a purchase switch by region |
| Privacy law | Footer links and placeholders | Privacy policy, notice of privacy practices, cookie consent, SMS consent and opt-out, email unsubscribe |

### Wording changed from the source materials

- Doctor philosophy (Chinese): "彻底逆转…" became "帮助改善…". English and Spanish "pain-free movement" became "easier, more comfortable movement".
- SKU 102: removed "无依赖" and "好眠至天明". SKU 201, 204: removed warming-the-uterus, vasodilation and cold-dispelling lines. SKU 301: no "relief" wording, name changed to "Meridian Flow Botanical Rollerball". SKU 302: no antibacterial/repair/insect-bite wording, name changed to "Lithospermum Skin Balm". SKU 303: removed insect repelling. SKU 101: English name no longer says "Four" (the blend has six ingredients). SKU 103: one Chinese name.
- Blog: seven qigong notes cleaned (stray braces, emoji, indentation), pelvic-floor and incontinence claims removed, "joint pain is caused by organ displacement" turned into "a traditional view", medical-attention advice added, practice-note label on the chakra and kundalini pieces. Four planned titles with outcome claims were reworded.
- Courses: episode titles about migraine, dysmenorrhea and high blood sugar were softened; Yi Jin Jing now has all twelve postures (the source was missing 出爪亮翅势); the five-tone order typo was fixed.

## 4. Limits of the current code

- Availability and bookings are mock and in memory; bookings vanish on restart.
- Course access is a signed cookie, so it is per browser and lost if cookies are cleared. Without `SIGNING_SECRET` it also resets when the server restarts. Progress is in `localStorage` and can be edited by the user.
- The certificate is an on-screen preview; there is no PDF.
- Video frames and portraits are placeholders. Blog search is client-side over titles and summaries only.
- The sitemap lists every page in every language but does not carry dates.
- No ESLint config, no end-to-end tests in the repo (the prototype was verified in a headless browser; port those checks to Playwright).
- No rate limiting, CAPTCHA or CSP yet.

## 5. QA before launch

- Every page in `/en`, `/zh`, `/es` at 360, 768, 1024 and 1280 px wide.
- Keyboard only: skip link, menus, dialogs, calendar, forms. Screen reader pass on booking and checkout.
- Reduced motion on; zoom 200 percent.
- Booking: two people try the same slot; cancellation inside 24 hours; Zelle hold expiry.
- Checkout: one-time, subscription, mixed cart, US states, tax.
- Search engines: hreflang and canonical per language; booking, checkout and legal placeholders noindex.
