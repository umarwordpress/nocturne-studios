# Nocturne Studios

Marketing site for Nocturne Studios, a gaming marketing agency — built with Next.js 16 (App Router), React 19, and TypeScript.

## Quick start

```bash
npm install
npm run dev
```

Open http://localhost:3000.

## Scripts

| Script          | What it does                              |
| --------------- | ----------------------------------------- |
| `npm run dev`   | Dev server with Turbopack + Fast Refresh  |
| `npm run build` | Production build                          |
| `npm start`     | Serve the production build                |
| `npm run lint`  | ESLint (`eslint-config-next`)             |

## Project layout

```
app/
  layout.tsx            Fonts, metadata, skip link
  page.tsx              Composes the sections
  globals.css           Design tokens, primitives, motion prefs
  api/contact/route.ts  POST endpoint for the enquiry form
components/             One component + CSS Module per section
lib/
  site-data.ts          All copy and content, typed
  contact-schema.ts     Validation shared by client and server
  use-media-query.ts    useSyncExternalStore media-query hook
```

Content lives in `lib/site-data.ts` — services, partners, testimonials, process
steps, stats, nav and footer links. Edit there rather than in the components.

## Styling

Global design tokens are defined in `app/globals.css` (`:root`). Each component
owns a CSS Module; nothing but tokens and a handful of primitives
(`.btn-primary`, `.section-tag`, `.reveal`) is global.

Fonts are self-hosted through `next/font/google` (Bebas Neue, Syne, Space Mono)
and exposed as `--font-bebas`, `--font-syne`, `--font-mono`.

## The contact form

`components/ContactForm.tsx` validates on blur and on submit, marks fields with
`aria-invalid`, announces the result through an `aria-live` region, and posts to
`/api/contact`. The route re-runs the same validator server-side, so the two can
never disagree.

**The endpoint does not deliver anything yet** — it validates, logs to the
server console, and returns success. Wire it to an email provider, CRM, or
database in `app/api/contact/route.ts` before going live.

## Accessibility and motion

- Visible focus ring on every interactive element
- Skip link to `#main`
- Custom cursor only mounts for fine pointers, so touch devices keep theirs
- `prefers-reduced-motion` stops the marquees, reveals, count-ups, and cursor
- Duplicated marquee content is `aria-hidden`

## Environment

```bash
NEXT_PUBLIC_SITE_URL=https://your-domain.com   # used for OG/canonical metadata
```

## Deploy

Any Node host works (`npm run build && npm start`). On Vercel, import the repo
and set `NEXT_PUBLIC_SITE_URL`.
