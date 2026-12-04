# Content model

Content is data, not code. Everything a marketer or practitioner would edit is in `src/content/data/*.json` and `src/i18n/messages/**`.

## Files

| File | Holds | Type (`src/content/types.ts`) |
| --- | --- | --- |
| `services.json` | main services, short sessions, add-ons with price and minutes | `ServicesData` |
| `purchasables.json` | packages, remote plans, courses, course bundle (for the purchase dialog) | `Purchasable` |
| `payers.json` | carriers for the verification form and payer contract status | `PayersData` |
| `shop.json` | categories, goals, 14 public products | `ShopData` |
| `blog.json` | columns, articles (Chinese body, trilingual title and summary), planned topics | `BlogData` |
| `videos.json` | six explainers | `Video` |
| `courses.json` | six courses, 45 lessons | `Course` |
| `workshops.json`, `tours.json` | workshops and tours with itineraries | `Workshop`, `Tour` |
| `us-states.json` | shipping states | |

Localized fields are `{ "en": …, "zh": …, "es": … }` (`Loc<T>` in `src/i18n/translate.ts`). Read them with `loc(field, lang)`.

Open business decisions are **not** in these files; they live in `src/config/site.ts` (`SHOP`, `CAMP`, `COURSES_CFG`, `TOURS_CFG`, `WORKSHOP_SESSIONS`, `BOOKING`). Leave a value `null` and the page shows "To be announced".

## Access layer

`src/content/index.ts` exports async getters (`getShop()`, `getCourse(slug)`, …). Pages only call these. To move to a CMS (Sanity, Payload, Strapi), reimplement the getters; the types stay the same.

## Adding things

- **A product:** add an object to `shop.json` (`sku`, `slug`, category, `price` in whole dollars, `tags` from the goal list, `art` illustration key or replace with photos, trilingual name/short/spec). It appears on the shop, category page, sitemap and in static generation on the next build. `ext: true` marks external-use products ("For external use only").
- **A course lesson:** append to the course's `eps` with a trilingual title and optional `min`. Lesson 1 of every course is the free one (`CoursePlayer` rule).
- **A blog article:** add to `articles` with `body` blocks: `["p", text]`, `["h", heading]`, `["ol" | "ul", [items]]`. The body is rendered with `lang="zh-Hans"`. When an English or Spanish version exists, change `body` to a per-language shape and update `articles/[slug]/page.tsx`.
- **A workshop session:** add to `WORKSHOP_SESSIONS` in `src/config/site.ts`. The page switches from "notify list" to a dated list with reserve buttons.

## Content rules (from the blueprint and the legal review list)

- **Wording about benefits.** Ingestible products use structure/function wording and the DSHEA disclaimer (shown automatically for category 1). External products (SKU 301, 302) are written as aromatic or cosmetic, not as treatments. No "cure", "treat", "reverse", "detox", "no dependency", pest-control or disease claims anywhere. The prototype already softened several lines; see `HANDOFF_CHECKLIST.md`.
- **Cultural practices** (BaZi, talismans, feng shui, face and palm reading) are described as cultural study with no health claims, on the camp pages and elsewhere.
- **Back-office data stays out.** Cost, supplier and sourcing type never go in these files.
- **Prices:** one source of truth per item. The booking page, services page and home page all read `services.json`.
- **Never claim a contracted insurance network** unless `payers.json` says `effective`.
- **Clinic-exclusive** items (SKU 501 acupoint patches, SKU 502 concentrated granules) have no entries here on purpose.

## Translation status

Every UI string, product, course lesson, video, workshop and tour exists in English, Chinese and Spanish. Gaps:

- The seven qigong articles have Chinese bodies only; the other languages show title and summary plus a "Chinese only" notice. Their text still needs translation.
- Lesson titles, product copy and itineraries were translated for this build and need a **native-speaker review**, especially Spanish medical and legal wording.
- Course handouts and video captions (English narration with Chinese and Spanish captions) are not produced yet.
