# Magic Needle (神针堂): website

Trilingual (English, 中文, Español) site for Magic Needle Acupuncture & Integrative Wellness, Chino, California.
One Next.js app carries four paths: **visit the clinic**, **shop**, **learn**, **experiences** (workshops, a 7-day camp, tours).

This project is the engineering handoff of the clickable prototype. Pages, copy, design and flows are finished and match the approved prototype.
**The back end is not built.** Every API route answers with a clearly labelled mock until it is replaced (see `docs/BACKEND_CONTRACT.md`).

## Quick start

Requires Node 20.9 or newer (`.nvmrc` says 22).

```bash
npm install
cp .env.example .env.local
npm run dev          # http://localhost:3000  (redirects to /en)
```

| Script | What it does |
| --- | --- |
| `npm run dev` | Development server |
| `npm run build` / `npm start` | Production build and server |
| `npm run typecheck` | `tsc --noEmit` (strict) |
| `npm test` | Unit tests (scheduling rules, pricing) |

## What is real and what is a placeholder

| Real | Placeholder (replace) |
| --- | --- |
| All pages in 3 languages, navigation, design system, SEO (hreflang, sitemap, robots) | Every route in `src/app/api/**`: mock answers while `MOCK_BACKEND` is not `false` |
| Booking rules (15-minute grid, back to back, break, lead time, double-booking check) | Availability data (`src/lib/scheduling/mock-provider.ts` invents a schedule) |
| Cart, subscription pricing, checkout form, purchase and renewal consent screens | Stripe (Checkout, Billing, Tax, webhook), accounts and login |
| Course lesson list, progress and certificate screens; protected video playback (signed links, server-side locking, watermark) | Video files and accounts; entitlements are a signed cookie, progress is in the browser |
| Scribe desk workflow (`/zh/staff`) | Staff sign-in, patients and record storage (fictional, in memory) |
| Forms with validation shared between browser and server (`src/lib/schemas.ts`) | Saving, emailing and texting; file upload for insurance cards |
| Illustrations (inline SVG) | Photography, logo, product photos, videos |

## Where things live

```
src/
  app/[lang]/…         pages (server components by default)
  app/api/…            route handlers; /api/phi/* is the protected-health-information boundary
  components/          layout, ui, art, home, shop, learn, book, camp, forms
  config/site.ts       decisions still open (prices, dates, shipping, …): edit here, pages update
  config/nav.ts        navigation
  content/             typed access layer + JSON data (products, courses, articles, …)
  i18n/                messages/<lang>/<namespace>.json and the translator
  lib/                 scheduling rules, pricing, schemas, API helpers, formatting
  stores/              Zustand: cart, modals, learning progress
  styles/              the design system CSS (tokens in 00-tokens-base.css)
docs/                  read these next
scripts/               one-off migration helper from the prototype
```

## Read next

0. `docs/ASSISTANT.md`: the website AI assistant (setup, compliance decisions, QA prompts).
1. `docs/ARCHITECTURE.md`: how the pieces fit, rendering choices, the PHI boundary.
2. `docs/BACKEND_CONTRACT.md`: every endpoint, the data models, background jobs and webhooks to build.
3. `docs/CONTENT_MODEL.md` and `docs/I18N.md`: where content and translations live and how to change them.
4. `docs/HANDOFF_CHECKLIST.md`: open decisions, engineering tasks, compliance notes. Start here for planning.

## Rules that are easy to break by accident

- **The AI assistant never appears on `/book`, `/insurance` or `/checkout`** and its route never logs or stores messages (`docs/ASSISTANT.md`).
- **Light theme only.** No dark mode, no dark page backgrounds (blueprint §4). `color-scheme: light` is set.
- **Never show a payer as contracted** unless its contract is `effective` in `src/content/data/payers.json` (false advertising risk, blueprint §5.4, §11). Today nobody is.
- **Back-office fields never ship to the browser.** Product cost, supplier and sourcing type are not in the public data on purpose. Keep it that way.
- **Clinic-exclusive items (SKU 501, 502) are never sold online**: no prices, ingredient lists or add-to-cart.
- **No analytics or ad pixels** on booking, insurance, checkout-adjacent health questionnaires, or any page that handles PHI.
- **A struck-through "original price" must be a price that was really charged.** Courses use "launch price, then regular price"; the regular price has to actually return.
