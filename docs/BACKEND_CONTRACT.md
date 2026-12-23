# Backend contract

What the browser expects from the server, and what still has to be built. Request bodies are defined once in `src/lib/schemas.ts` (zod) and used by both the forms and the route handlers, so the contract cannot drift.

## Conventions

- JSON in, JSON out. Success: `{ "ok": true, "mock": boolean, ... }`. Failure: `{ "ok": false, "error": "snake_case_code", "message": "human text", ... }`.
- Validation failure: `422` with `error: "validation_failed"` and `issues: [{ path, message }]`.
- Until a route is really implemented it answers with `mock: true` while `MOCK_BACKEND` is not `false`; with `MOCK_BACKEND=false` an unimplemented route answers `501 not_implemented`. **Flip the variable only when every route you depend on is real.**
- Helpers: `src/lib/api.ts` (`ok`, `fail`, `readJson`, `reference`). Browser helper: `src/lib/api-client.ts`.
- All times are clinic local time (`America/Los_Angeles`). Dates are `YYYY-MM-DD`; times are minutes since midnight in availability and booking payloads.

## Endpoints

| Method and path | Purpose | Notes |
| --- | --- | --- |
| `GET /api/availability?from&to&doctors` | Busy blocks per practitioner per day | Returns `{ busy: { eason: { "2026-10-05": [{ s, e }] } } }`. Times only, **no patient details**. Real source: Google Calendar free/busy plus confirmed appointments. Cache it; the booking page asks for the whole 60-day horizon at once |
| `POST /api/phi/appointments` | Create an appointment | **PHI.** Re-check availability on the server (reuse `isFree` / `assignDoctor`). `409 slot_taken` if the time is gone. Returns `{ reference, doctor, holdUntil }`; `holdUntil` is set for Zelle deposits |
| `POST /api/phi/insurance-verifications` | Request a benefit check | **PHI.** Write to encrypted storage and the billing review queue. Card photos arrive as upload ids, not in this body |
| `POST /api/contact` | Contact form | Not PHI (the form tells people not to share health details). Route to a business mailbox |
| `POST /api/newsletter` | Subscribe | Store consent with timestamp; unsubscribe link in every email |
| `POST /api/camp/applications` | 7-day camp application | Returns `{ reference }`. Movement and health notes are sensitive: keep out of logs |
| `POST /api/workshops/notify` | Workshop notify list | Replaced by real ticketing when sessions exist |
| `POST /api/tours/applications` | Tour application | Starts the consultation flow |
| `POST /api/checkout` | Shop checkout | Recompute prices from the catalog. Real implementation returns a Stripe Checkout Session URL |
| `POST /api/purchases` | Packages, remote plans, courses, bundle | Courses and bundle with `STRIPE_SECRET_KEY`: returns a Stripe Checkout `url`, unlocks nothing. Packages and plans are still a mock |
| `POST /api/purchases/confirm` | Customer is back from Stripe `{ session }` | Asks Stripe if the session is paid and was started by this browser, then unlocks. `402 not_paid`, `403 other_browser`. With accounts, grant from the webhook too |
| `GET / POST / DELETE /api/staff/session` | Who is signed in, sign in, sign out | **Mock:** no password. Replace with real staff accounts and a second factor |
| `GET /api/phi/visits` | Today's visits for the scribe desk | **PHI.** Filtered by role. `401 signed_out` |
| `PATCH /api/phi/visits/:id` | One step: `start`, `save`, `submit`, `return`, `sign`, `addendum` | **PHI.** Send `version`; `409 version_conflict` if someone else changed the note. Reuse `applyAction`; write every step to `AuditLog` |
| `POST /api/phi/visits/:id/dictation` | Sort dictated text into a draft note `{ draft, source }` | **PHI.** Saves nothing. `source: ai` sends the text to the Claude API, `names` splits on spoken field names. ICD-10 and CPT codes that were not said are dropped |
| `POST /api/assistant` | AI assistant | Streams plain text; header `X-Assistant: live` or `demo`. `429 slow_down` / `daily_limit`. Do not log bodies |
| `POST /api/video/session` | Check access, return a signed video link and watermark | `403 locked`, `404 not_published`. Works without mocks once `SIGNING_SECRET` is set; replace the cookie entitlements with the database |
| `GET /api/video/access` | Courses this browser may watch `{ owned }` | Keeps the page in step with the server. With accounts, read the database |
| `GET /api/video/stream/:id?t=` | Stream a protected video | Supports ranges. `403` outside the player it was issued to |
| `POST /api/webhooks/stripe` | Stripe events | Verify signature, idempotent handlers |

To add: card-photo upload (signed URLs), auth endpoints, reschedule and cancel by link, account data (orders, entitlements, bookings), admin back office.

### Appointment payload (summary)

```jsonc
{
  "doctor": "eason | maggie | any",
  "serviceId": "followup",                 // key in services.json (main or standalone)
  "addons": { "moxa": 1, "plaster": 2 },   // id -> quantity (plaster is per area)
  "date": "2026-10-05",
  "startMinute": 600,                      // 10:00 AM
  "durationMinutes": 60,                   // service time plus time-bearing add-ons
  "customer": { "name", "phone", "email", "concern", "lang", "sms" },
  "payment": "card | zelle | ppo",         // "ppo" is hidden until a payer contract is effective
  "cancellationPolicyAccepted": true
}
```

The server must compute the duration itself from `serviceId` and `addons` and ignore a client value that disagrees.

### Checkout payload (summary)

`lines: [{ sku, size, qty, sub }]` where `sub` is `0` for one-time or the number of weeks between deliveries. Subscription lines require `subscriptionConsent: true` (California auto-renewal law: clear disclosure, recorded consent, one-click cancel in the account, reminder before renewal). US shipping addresses only.

## Jobs and webhooks to build

- **Zelle hold release:** a booking paid by Zelle holds the time for 24 hours; if reception has not marked the deposit received, release the time automatically. Same rule for camp and tour deposits.
- **Reminders:** booking confirmation, reminder 24 hours before (email, and SMS only with recorded consent), cancellation and reschedule, insurance result, order confirmation, shipping, course unlocked, event QR ticket, pre-trip information, application result. Templates in all three languages; language follows the user's current language.
- **Stripe webhook:** `checkout.session.completed` marks the order paid, grants course access, confirms event seats, sends mail. `invoice.paid` and `invoice.payment_failed` keep subscriptions in step. `customer.subscription.deleted` ends plan access.
- **Cancellation fees:** a card kept on file (SetupIntent, **not** a long pre-authorization) is charged for late cancellations (under 24 hours) or missed visits per policy.
- **Google Calendar sync:** one calendar per practitioner, two-way, busy/free only. Add patient names only if the Google Workspace account has a signed BAA.

## Data model (from blueprint §10.3)

Business database (PostgreSQL): `User` (email, name, language, role, `stripe_customer_id`), `Product` / `Variant`, `Order` / `Subscription`, `Course` / `Episode` / `Enrollment` (progress, certificate number), `Experience` / `Session` / `Registration` (workshop, camp, tour), `Post` / `Video`, `PackageBalance` (total, remaining, expiry, family sharing for the 5-visit package).

PHI service: `Patient`, `Appointment`, `InsuranceCase`, `Encounter` (SOAP chart), `Diagnosis` (ICD-10), `Charge` (CPT), `Claim`, `Payment`, `Superbill`, `ConsentForm`, `PayerEnrollment` (contract status: none, applied, effective), `AuditLog`.

Roles in the back office: owner, practitioner (sees own calendar and patients only), front desk (bookings, orders, payments log), billing (billing data only), content editor (no patient access).

## Phasing agreed in the blueprint

- **Launch (phase 1):** patient records, e-consents, simple SOAP charts with ICD-10 and CPT fields, invoices and receipts, superbills, self-pay collection and reconciliation (Stripe automatic, Zelle manual), payer configuration and contract tracking, manual insurance verification queue.
- **Phase 2:** CMS-1500 claims and electronic submission through a clearinghouse, ERA/EOB posting, denials and resubmission, prior authorization records, aging reports. Starts when the first insurance contract is effective.
