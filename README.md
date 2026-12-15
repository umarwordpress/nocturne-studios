# Nocturne Media

Marketing site (`nocturnemedia.net`) and the creator / brand / admin workspaces
(`app.nocturnemedia.net`), built with Next.js 16 (App Router), React 19 and TypeScript.

## Quick start

Needs Node 24 and Postgres (locally: `brew install postgresql@17`).

```bash
cp .env.example .env.local      # set DATABASE_URL, BETTER_AUTH_SECRET, and the three URLs to http://localhost:3000
createdb nocturne
npm install
npm run db:migrate              # apply drizzle/ migrations
npm run db:seed-demo            # optional: fictional demo accounts (local DB only)
npm run dev
```

In development, verification and password-reset emails are printed to the server
console instead of being sent. Set `SMTP_URL` to send real email (required in production).

Promote an account to admin (there is no way to sign up as admin):

```bash
npm run make-admin -- person@example.com
```

| Script               | What it does                                     |
| -------------------- | ------------------------------------------------ |
| `npm run dev`        | Dev server                                       |
| `npm run build`      | Production build                                 |
| `npm test`           | Money, measurement and campaign-rule tests       |
| `npm run db:generate`| Create a migration after editing lib/db/schema.ts |
| `npm run db:migrate` | Apply migrations                                 |

## Pages

`/`, `/how-it-works`, `/creators`, `/brands`, `/about`, `/contact`, `/terms`, `/privacy`,
plus `/sitemap.xml` and `/robots.txt`.

## Project layout

```
app/
  layout.tsx            Fonts, metadata, header/footer
  globals.css           Design tokens and primitives (.container, .btn, .eyebrow, …)
  page.tsx              Home
  <page>/page.tsx       Sub-pages (share app/subpage.module.css)
  api/contact/route.ts  Validates enquiries and forwards them to the CRM webhook
components/             Header, footer, contact form, product preview, shared sections
lib/
  site.ts               All copy, links, FAQs and feature lists
  contact-schema.ts     Validation shared by the form and the API route
```

## Workspaces

| Role    | Routes |
| ------- | ------ |
| Creator | `/creator/dashboard`, `/creator/campaigns`, `/creator/campaigns/[id]`, `/creator/videos`, `/creator/earnings`, `/creator/withdrawals`, `/creator/settings` |
| Brand   | `/brand/dashboard`, `/brand/campaigns`, `/brand/campaigns/[id]`, `/brand/campaigns/new`, `/brand/settings` |
| Admin   | `/admin`, `/admin/approvals`, `/admin/users`, `/admin/views`, `/admin/earnings`, `/admin/withdrawals`, `/admin/settings` |
| Auth    | `/register`, `/login`, `/verify-email`, `/forgot-password`, `/reset-password`, `/onboarding/brand` |

- **Auth:** Better Auth (email + password, required email verification, password reset).
  Role is chosen at sign-up (creator or brand only). `lib/session.ts` checks session and
  role on every protected layout, page and server action; `proxy.ts` only does fast redirects.
- **Data:** Postgres via Drizzle (`lib/db/schema.ts`). Reads go through `lib/data.ts`,
  writes through server actions in `app/(app)/actions.ts`.
- **Rules:** money and measurement in `lib/earnings.ts`, campaign validation and status in
  `lib/campaign-schema.ts`, shared by the browser and the server. Amounts are integer minor units.
- **Audit:** admin decisions are written to `audit_logs` in the same transaction as the change.
- **Hosts:** one deployment serves `nocturnemedia.net`, `app.` and `api.`; `proxy.ts`
  routes by host when the site and app URLs differ.

## YouTube metrics sync

- On submission the app takes a baseline view reading, so only views gained after
  submission count (`lib/video-sync.ts`, `lib/youtube.ts`).
- `GET /api/cron/sync-videos` (header `Authorization: Bearer $CRON_SECRET`) stores a fresh
  reading for every live video whose campaign hasn't ended. Run it hourly, e.g. crontab:
  `0 * * * * curl -fsS -H "Authorization: Bearer $CRON_SECRET" https://api.nocturnemedia.net/api/cron/sync-videos`
- Private or deleted videos and API errors are recorded on the video (`sync_error`) and retried next run.
- Quota: 1 unit per 50 videos per run (default 10,000 units/day).

## Platforms

Campaigns choose any of YouTube, TikTok, Instagram and Facebook (one rate for all). YouTube views
sync automatically. The others don't expose views to third parties, so creators send their views
with an insights screenshot (`view_reports`), and an admin verifies them at `/admin/views`; an
approved report becomes a metric snapshot. The first report is the baseline. To move a platform to
automatic sync later, add its OAuth flow and drop it from `isManual` in `lib/platforms.ts`.

## Payouts (manual)

Creators save one payout account (bank transfer, JazzCash or Easypaisa) and request any approved
balance above the minimum. Each request stores a copy of the account, so a later edit can't
redirect it. An admin approves it at `/admin/withdrawals`, sends the money from the bank or wallet
app, then marks it Paid with the transfer ID (or rejects it with a reason, which returns the
balance). Every step is written to `audit_logs`.

Earnings: while a campaign runs a video's earning is Estimated; once it ends it is Pending until an admin
reviews it at `/admin/earnings` (Approve at the calculated amount, Adjust to another amount, or Reject).
The approved amount is frozen in `approved_minor`, can't take a campaign past its budget, and only then
counts toward the withdrawable balance.

Email notifications (`notify` in `lib/email.ts`) go out after the response for: campaign approved or
rejected (brand), withdrawal approved/paid/rejected, view report rejected, and earning approved/adjusted/rejected
(creator). A failed email is logged and never undoes the change.

Platform rules (minimum withdrawal per currency, shortest and longest campaign) are edited at `/admin/settings`
and stored in `platform_settings`; until an admin saves them, the defaults in `lib/data.ts` apply.

Brands start as Pending and are verified or rejected at `/admin/users` (audit-logged, brand emailed); a rejected
brand that saves its profile goes back to Pending. The same page lists every creator.

Not built yet: payment-provider payouts, screenshot storage outside Postgres, and suspending accounts.

## Deploying on Coolify

One application (Nixpacks, Node 24 from `engines`) plus a Postgres database resource.

- **Domains:** `nocturnemedia.net`, `app.nocturnemedia.net`, `api.nocturnemedia.net` on the same app.
- **Environment:** everything in `.env.example`. Tick **Build Variable** on the three `NEXT_PUBLIC_*`
  ones: Next.js bakes them in at build time. Never set `DEMO_MODE`.
- **Pre-deployment command:** `npm run db:migrate` (applies new `drizzle/` migrations before the new version starts).
- **Scheduled task** (hourly, `0 * * * *`), in the app container:
  `curl -fsS -H "Authorization: Bearer $CRON_SECRET" http://localhost:3000/api/cron/sync-videos`
- **First deploy:** run `npm run make-admin -- you@example.com` from the app's terminal after signing up.

## Contact form → CRM webhook

`POST /api/contact` validates the enquiry, then POSTs JSON to `CRM_WEBHOOK_URL`:

```json
{
  "name": "…", "email": "…", "role": "Creator | Brand | Agency | Other",
  "company": "…", "message": "…",
  "source": "nocturnemedia.net/contact", "submittedAt": "ISO-8601"
}
```

- If `CRM_WEBHOOK_SECRET` is set it is sent as `Authorization: Bearer <secret>`.
- If the webhook fails or returns non-2xx, the visitor sees an error, so leads are never silently dropped.
- In production, a missing `CRM_WEBHOOK_URL` is treated as a failure. In development the lead is logged to the console.
- A hidden honeypot field (`website`) drops bot submissions before they reach the CRM.

## Environment

| Variable               | Purpose                                          |
| ---------------------- | ------------------------------------------------ |
| `NEXT_PUBLIC_SITE_URL` | Canonical/OG URLs and sitemap                    |
| `NEXT_PUBLIC_APP_URL`  | Target of Log in / Get started buttons           |
| `CRM_WEBHOOK_URL`      | Where contact leads are sent (server-side only)  |
| `CRM_WEBHOOK_SECRET`   | Optional bearer token for the webhook            |
| `YOUTUBE_API_KEY`      | YouTube Data API v3 key for view sync            |
| `CRON_SECRET`          | Bearer token for `/api/cron/sync-videos`         |

## Content rules

Per the product spec: no invented logos, testimonials, user counts or earnings claims.
The product preview uses a fictional brand and is labelled **Demo data**. The Terms and
Privacy pages are drafts and need legal review before launch.
