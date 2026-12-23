# Architecture

## Shape of the app

One Next.js 16 App Router project. React 19, TypeScript (strict), plain CSS design system, Zustand for the few pieces of client state.

- **Server components by default.** Pages render on the server and are prerendered for all three languages and every product, article, course, video and doctor (`generateStaticParams`). Only things that need the browser are client components: header menus and language switcher, cart and other dialogs, the booking engine, forms, the course player, filters.
- **Interactive islands get their text as props.** A server page loads the namespaces it needs, then passes only the keys a client component uses (`pickKeys`, `dict`, `fallback`). This keeps translation files out of the browser bundle.
- **Query-string UI** (`/shop?goal=sleep`, `/blog?col=3`, `/book?service=moxa`) lives in small client components wrapped in `<Suspense>` so the pages themselves stay statically generated.

## Routing and language

All pages sit under `app/[lang]/…` with `lang` in `en | zh | es` (`src/i18n/config.ts`). Unknown values 404.

- `/` redirects to the language in the `mn-lang` cookie, otherwise `/en`. **The browser language is deliberately ignored** (blueprint §3). The header switcher sets the cookie and keeps the current page and query.
- Each page emits `hreflang` alternates through `generateMetadata`; `sitemap.ts` lists every page in every language with its alternates.
- Booking, checkout and the legal placeholders are `noindex`. `/[lang]/design-system` is an internal reference page (noindex, disallowed in robots).

## Data flow

```
JSON in src/content/data ──► src/content/index.ts (async getters) ──► server pages ──► props ──► client components
```

The getters are async on purpose: swap the JSON for a headless CMS or a database without touching a page. See `CONTENT_MODEL.md`.

Strings live in `src/i18n/messages/<lang>/<namespace>.json`; see `I18N.md`.

## Client state (Zustand, `src/stores`)

| Store | Holds | Persistence | Becomes |
| --- | --- | --- | --- |
| `cart` | cart lines (sku, size, qty, subscription weeks) | `localStorage` (`mn-cart`) | Synced to the server at sign-in; guests stay local |
| `ui` | which dialog is open (login, cart, purchase) | none | stays |
| `learn` | owned course ids and lesson progress | `localStorage` (`mn-learn`) | **Placeholder.** Real entitlements and progress come from the server, granted by the payment webhook |

Persisted stores use `skipHydration` and are rehydrated once in the browser (`StoreHydrator`) so server and client markup match.

## Booking

Rules live in one pure module, `src/lib/scheduling/slots.ts`, used twice:

1. in the browser to draw the calendar from availability data;
2. in `POST /api/phi/appointments` to **re-check the slot on the server** so two people cannot take the same time (returns `409 slot_taken`).

Decided rules (blueprint §5.3): clinic hours 9:00 to 18:00 every day, break 12:00 to 13:00 (not bookable), time granularity 15 minutes, visits back to back with no buffer (`BOOKING.bufferMinutes`, default 0), visits occupy their real duration (add-ons with time extend it), earliest start is 2 hours from now, 60-day horizon, times in `America/Los_Angeles`.
"First available" picks the practitioner with the lighter day, ties go to the first in the list.

Availability comes from `GET /api/availability` (busy blocks only, never patient details). The mock provider invents a schedule; the real one reads Google Calendar free/busy plus confirmed appointments.

## The PHI boundary

Appointments, insurance verifications and anything that holds a patient's name with a health detail are **protected health information** (HIPAA, California CMIA).

- Their routes are under `/api/phi/*`. In production those routes only forward to a **separate service covered by a BAA**; the marketing site never stores PHI.
- Do not log request bodies for these routes. Do not add analytics or ad pixels to booking, insurance or questionnaire pages.
- Card and insurance photos upload straight to private encrypted storage with signed URLs; the API receives upload ids only.
- Business email that touches patients must use a mailbox covered by a BAA (for example Google Workspace with a signed BAA), not a personal Gmail.
- The chart (EHR) and billing system from blueprint §5.6 is a separate system behind this boundary and is **not** part of this repository.

## Payments

Stripe, with Apple Pay and Google Pay: Checkout for shop and courses, Billing for subscriptions (remote plans and shop subscriptions), SetupIntent for saving a card on bookings, Tax for sales tax. Prices are always recomputed on the server from the catalog; the browser's totals are display only.
Zelle is kept for booking and camp/tour deposits only. It has no callback, so reception marks it received in the back office; unpaid booking holds release after 24 hours (a scheduled job). It is not used for shop, courses, workshops or subscriptions, and it only works with US bank accounts.

## Accounts

One account for patients, shoppers, learners and event guests. Planned sign-in: email code, Google, Apple. The login dialog is a visual placeholder; choose an auth library and wire `LoginDialog` in `src/components/layout/Dialogs.tsx`.

## Video

Files live in `private-videos/` (never `public/`). `SecurePlayer.tsx` calls `POST /api/video/session`, which checks access and returns a signed link valid for 2 hours; `GET /api/video/stream/:id` serves it.

- **Access is decided on the server** from a signed `httpOnly` cookie. Explainers and lesson 1 are free; other lessons need the course. Editing `localStorage` unlocks nothing.
- **A copied link does not work** in another browser, in a new tab, or embedded on another site (token tied to the viewer cookie, `Sec-Fetch-*` checks).
- **Leaving the page** (another tab or window, a snipping tool, Print Screen) pauses and blurs the picture; printing hides it.
- **Watermark:** a moving viewer code over the picture, kept in full screen. It is random per browser until accounts exist; then use the account id in `viewerCode()` so leaks can be traced.
- **Limits:** this does not stop screen recording, a phone camera, or a buyer with developer tools. iPhone's built-in full screen hides the watermark. Stopping most screen capture needs DRM (Widevine, FairPlay) from a video host; swap it in behind `/api/video/session`.
- Still to do: caption tracks per language, adaptive quality, a limit on simultaneous viewers per account.

## AI assistant

The chat bubble (`components/assistant/Assistant.tsx`) posts to `/api/assistant`, which streams plain text from the Claude API (`claude-opus-5-5`, low effort). Without a key it gives prepared answers and says it is a demo.

- **Knowledge** is built from the site's own content in `src/lib/assistant/prompt.ts`, so prices stay in step with the pages. The rules there forbid medical advice, promises and unconfirmed insurer claims.
- **Privacy:** not shown on `/staff`, `/book` or `/insurance`. Nothing is stored or logged by this app, but in live mode messages go to Anthropic. Visitors may still type health details: have counsel confirm the notice, the privacy policy and whether a BAA is needed before launch.
- **Cost:** 8 messages a minute per visitor and `ASSISTANT_DAILY_LIMIT` a day, in memory per server. Also set a spend limit in the Claude Console.
- **Links** in replies only work for paths of this site.

## Scribe desk

`/[lang]/staff` (noindex): the scribe records the visit, the treating practitioner reviews, signs and locks it. Rules are in `src/lib/scribe/visits.ts` and enforced by `/api/phi/visits`. A patient must agree to a scribe; if not, only the practitioner can open the record. Practitioners see only their own patients.
**Demo only:** sign-in has no password, patients are fictional, records are in memory, and website bookings are deliberately not shown. With `MOCK_BACKEND=false` every staff route refuses.
**Dictation** (`components/staff/Dictation.tsx`): the browser's speech recognition makes text (audio may go to the browser maker), the server sorts it into fields, a person ticks what to apply, and the practitioner still signs. No audio is stored. Before real patients: BAAs for Anthropic and the speech service (or on-premises speech recognition), and counsel's view on consent.

## Look and feel

- Natural-healing design: warm ivory and sage palette, rounded forms, a recurring arch ("moon gate"), content bands that stack like hills. **Light only.**
- Tokens are CSS variables in `src/styles/00-tokens-base.css`. Tailwind is not used; the stylesheet is the design system. If you prefer Tailwind, map these tokens into its theme rather than restyling.
- Fonts: Young Serif and Figtree (Latin), Noto Serif SC and Noto Sans SC (Chinese). The layout currently loads them from Google Fonts for the prototype. **Before launch self-host them with `next/font`** (blueprint §4) and delete the three `<link>` tags in `src/app/[lang]/layout.tsx`.
- Illustrations are inline SVG strings in `src/components/art/markup.ts`, injected by `Art.tsx`. Every string is a static constant with no user input. Replace with real photography as it arrives.
- Accessibility target: WCAG 2.1 AA. Skip link, keyboard-operable menus and dialogs (native `<dialog>`), visible focus, 44 px touch targets, `prefers-reduced-motion` respected, captions for video. California web-accessibility lawsuits are common; treat this as a hard requirement.

## Security notes

- `next.config.ts` sets basic headers. Add a Content-Security-Policy when Stripe and analytics are wired in.
- API routes validate bodies with zod and return a uniform `{ ok, ... }` shape. Add rate limiting and bot protection (CAPTCHA or similar) to public POST routes before launch.
- Webhooks must verify signatures and be idempotent.
